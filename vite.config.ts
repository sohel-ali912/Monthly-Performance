import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function localGeminiProxyPlugin(geminiApiKey: string): Plugin {
  return {
    name: 'local-gemini-proxy',
    configureServer(server) {
      server.middlewares.use('/api/ai', async (req, res, next) => {
        if (req.method !== 'POST') {
          if (req.method === 'GET') {
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                configured: Boolean(
                  geminiApiKey && !geminiApiKey.includes('your-gemini-api-key')
                ),
              })
            );
            return;
          }
          return next();
        }

        res.setHeader('Content-Type', 'application/json');

        if (!geminiApiKey || geminiApiKey.includes('your-gemini-api-key')) {
          res.statusCode = 503;
          res.end(
            JSON.stringify({
              code: 'MISSING_API_KEY',
              error: 'GEMINI_API_KEY is not configured in .env',
            })
          );
          return;
        }

        try {
          let raw = '';
          for await (const chunk of req) {
            raw += chunk;
          }
          const body = JSON.parse(raw) as {
            prompt?: string;
            systemInstruction?: string;
            responseSchema?: Record<string, unknown>;
          };

          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
            geminiApiKey
          )}`;

          const geminiRes = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: body.systemInstruction ?? '' }],
              },
              contents: [{ role: 'user', parts: [{ text: body.prompt ?? '' }] }],
              generationConfig: {
                temperature: 0.25,
                responseMimeType: 'application/json',
                ...(body.responseSchema
                  ? { responseSchema: body.responseSchema }
                  : {}),
              },
            }),
          });

          if (!geminiRes.ok) {
            const errText = await geminiRes.text();
            res.statusCode = geminiRes.status;
            res.end(JSON.stringify({ error: `Gemini error: ${errText}` }));
            return;
          }

          const data = (await geminiRes.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          res.statusCode = 200;
          res.end(JSON.stringify({ text }));
        } catch (err) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Proxy error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const geminiKey = env.GEMINI_API_KEY?.trim() ?? '';

  return {
    plugins: [react(), tailwindcss(), localGeminiProxyPlugin(geminiKey)],
  };
});
