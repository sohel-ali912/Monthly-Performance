import type { IncomingMessage, ServerResponse } from 'node:http';

interface RequestBody {
  prompt?: string;
  systemInstruction?: string;
  responseSchema?: Record<string, unknown>;
}

function readJsonBody(req: IncomingMessage): Promise<RequestBody> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as RequestBody) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(
  req: IncomingMessage & { body?: RequestBody },
  res: ServerResponse
) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.includes('your-gemini-api-key')) {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        code: 'MISSING_API_KEY',
        error: 'GEMINI_API_KEY is not configured on the server.',
      })
    );
    return;
  }

  try {
    const body = req.body ?? (await readJsonBody(req));
    if (!body.prompt || !body.systemInstruction) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Missing prompt or systemInstruction' }));
      return;
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: body.systemInstruction }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: body.prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: 'application/json',
          ...(body.responseSchema ? { responseSchema: body.responseSchema } : {}),
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      res.statusCode = geminiRes.status;
      res.end(JSON.stringify({ error: `Gemini API failed: ${errText}` }));
      return;
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      res.statusCode = 502;
      res.end(JSON.stringify({ error: 'Empty response from Gemini API' }));
      return;
    }

    res.statusCode = 200;
    res.end(JSON.stringify({ text }));
  } catch (err) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Unexpected server error',
      })
    );
  }
}
