import {
  HRQueryResult,
  PerformanceReview,
  TrendSummaryResult,
  UserAccount,
} from '../types';

const SESSION_KEY_STORAGE = 'crystal_people_gemini_key';

export function getSessionGeminiKey(): string {
  try {
    return sessionStorage.getItem(SESSION_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function setSessionGeminiKey(key: string): void {
  try {
    if (key.trim()) {
      sessionStorage.setItem(SESSION_KEY_STORAGE, key.trim());
    } else {
      sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  } catch {
    // Ignore storage restriction
  }
}

interface GeminiPayload {
  prompt: string;
  systemInstruction: string;
  responseSchema: Record<string, unknown>;
}

async function callGeminiDirect(
  apiKey: string,
  payload: GeminiPayload
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: payload.systemInstruction }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: payload.prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.25,
        responseMimeType: 'application/json',
        responseSchema: payload.responseSchema,
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errBody}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }
  return text;
}

async function callGemini(payload: GeminiPayload): Promise<string> {
  const sessionKey = getSessionGeminiKey();
  const envClientKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();

  // Prefer server-side proxy (/api/ai) first so production keys stay off the client
  if (!sessionKey) {
    try {
      const proxyRes = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (proxyRes.ok) {
        const json = (await proxyRes.json()) as { text: string };
        return json.text;
      }

      const errJson = (await proxyRes.json().catch(() => ({}))) as {
        code?: string;
        error?: string;
      };

      if (errJson.code !== 'MISSING_API_KEY' && proxyRes.status !== 404) {
        throw new Error(errJson.error || `AI endpoint error (${proxyRes.status})`);
      }
    } catch (err) {
      // Only fall back to client key if proxy isn't available or lacks key
      if (
        err instanceof Error &&
        !err.message.includes('Failed to fetch') &&
        !err.message.includes('404') &&
        !envClientKey
      ) {
        throw err;
      }
    }
  }

  const effectiveKey =
    sessionKey ||
    (envClientKey && !envClientKey.includes('your-gemini-api-key') ? envClientKey : '');

  if (!effectiveKey) {
    const error = new Error(
      'Gemini API key not configured. Add GEMINI_API_KEY in .env or enter a temporary key in AI Settings.'
    );
    error.name = 'MissingGeminiKeyError';
    throw error;
  }

  return callGeminiDirect(effectiveKey, payload);
}

export async function generateEmployeeTrendSummary(
  employee: UserAccount,
  reviews: PerformanceReview[]
): Promise<{ result: TrendSummaryResult; mode: 'gemini' }> {
  const recent = [...reviews]
    .sort((a, b) => a.review_month.localeCompare(b.review_month))
    .slice(-3);

  if (recent.length === 0) {
    throw new Error('At least one monthly review is required to generate an AI summary.');
  }

  const formattedHistory = recent
    .map(
      (r) =>
        `Month: ${r.review_month} | Overall: ${r.score.toFixed(
          2
        )}/5 (Output Quality: ${r.output_quality}/5, Attendance: ${
          r.attendance
        }/5, Teamwork: ${r.teamwork}/5) | Comment: "${r.comment}"`
    )
    .join('\n');

  const systemInstruction = `You are a thoughtful HR & Engineering Performance Coach at Crystal Group.
Analyze an employee's recent monthly check-ins (up to 3 months) and produce a clear, encouraging, honest, plain-English synthesis.
Rules:
- Ground every point strictly in the provided scores and manager comments. Do not invent facts.
- If any recent overall score is below 3.5 or any individual dimension is <= 2 or scores are declining, set isLowScorerAlert=true and give 3 concrete, practical 30-day improvement actions tailored to the weak dimensions.
- Even for high performers, provide 2-3 constructive growth/stretch actions.`;

  const prompt = `Employee: ${employee.name} (${employee.jobTitle}, ${employee.department})
Recent Monthly Check-Ins:
${formattedHistory}`;

  const responseSchema = {
    type: 'object',
    properties: {
      summary: {
        type: 'string',
        description:
          '2-3 sentence plain-English summary of performance trajectory over the period.',
      },
      trajectory: {
        type: 'string',
        enum: ['improving', 'steady', 'declining', 'needs-attention'],
      },
      strengths: {
        type: 'array',
        items: { type: 'string' },
      },
      focusAreas: {
        type: 'array',
        items: { type: 'string' },
      },
      improvementActions: {
        type: 'array',
        items: { type: 'string' },
        description: 'Concrete next steps for the employee and manager.',
      },
      isLowScorerAlert: {
        type: 'boolean',
      },
    },
    required: [
      'summary',
      'trajectory',
      'strengths',
      'focusAreas',
      'improvementActions',
      'isLowScorerAlert',
    ],
  };

  const rawText = await callGemini({
    systemInstruction,
    prompt,
    responseSchema,
  });

  const parsed = JSON.parse(rawText) as TrendSummaryResult;
  return { result: parsed, mode: 'gemini' };
}

export async function askHRQuestion(
  question: string,
  employees: UserAccount[],
  reviews: PerformanceReview[],
  currentMonth: string
): Promise<{ result: HRQueryResult; mode: 'gemini' }> {
  const reviewedInCurrentMonth = new Set(
    reviews
      .filter((r) => r.review_month === currentMonth)
      .map((r) => r.employee_id)
  );

  const notReviewedCurrentMonth = employees
    .filter((e) => !reviewedInCurrentMonth.has(e.id))
    .map((e) => `${e.name} (${e.department} - ${e.jobTitle})`);

  const employeeSnapshot = employees.map((emp) => {
    const empReviews = reviews
      .filter((r) => r.employee_id === emp.id)
      .sort((a, b) => a.review_month.localeCompare(b.review_month))
      .map(
        (r) =>
          `${r.review_month}: score=${r.score.toFixed(2)} [OQ:${
            r.output_quality
          }, Att:${r.attendance}, TW:${r.teamwork}] "${r.comment}"`
      );
    return `${emp.name} | ${emp.department} | ${emp.jobTitle} | Reviews: ${
      empReviews.length > 0 ? empReviews.join(' ; ') : 'None'
    }`;
  });

  const systemInstruction = `You are an HR & People Operations Analyst for Crystal Group (20-person team).
Answer the manager's natural-language question accurately using ONLY the provided employee roster and monthly check-in data.
Current active review month: ${currentMonth}.
Rules:
- Be concise, direct, and accurate. Never hallucinate employee names, scores, or months.
- When listing people (such as who has not been reviewed this month or low scorers), list exact names and relevant scores/departments.
- Populate highlights with crisp bullet-point takeaways and referencedEmployees with the exact employee names mentioned.`;

  const prompt = `Current Month: ${currentMonth}
Employees NOT YET reviewed in ${currentMonth} (${notReviewedCurrentMonth.length}): ${
    notReviewedCurrentMonth.join(', ') || 'None'
  }

Full 20-Employee Dataset:
${employeeSnapshot.join('\n')}

Manager Question: ${question}`;

  const responseSchema = {
    type: 'object',
    properties: {
      answer: {
        type: 'string',
        description: 'Clear, direct plain-English answer to the HR question.',
      },
      highlights: {
        type: 'array',
        items: { type: 'string' },
        description: 'Key bullet points or action items derived from the data.',
      },
      referencedEmployees: {
        type: 'array',
        items: { type: 'string' },
        description: 'Exact names of employees relevant to the answer.',
      },
    },
    required: ['answer', 'highlights', 'referencedEmployees'],
  };

  const rawText = await callGemini({
    systemInstruction,
    prompt,
    responseSchema,
  });

  const parsed = JSON.parse(rawText) as HRQueryResult;
  return { result: parsed, mode: 'gemini' };
}
