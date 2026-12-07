import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getErrorStatus(err: unknown): { status: number; message: string } {
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  if (message.includes('GEMINI_API_KEY')) {
    return { status: 503, message };
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'AI quota reached. Please wait a moment or check your billing tier.' };
  }
  if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return { status: 403, message: 'Invalid or unauthorized Gemini API key. Check Settings > Secrets.' };
  }
  return { status: 500, message };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigins = new Set([
      'capacitor://localhost',
      'ionic://localhost',
      'https://localhost',
      'http://localhost',
    ]);
    if (origin && (allowedOrigins.has(origin) || origin.startsWith('http://localhost:') || origin.startsWith('https://localhost:'))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { messages, profileContext, attachment } = req.body as {
        messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
        profileContext?: Record<string, unknown>;
        attachment?: {
          name?: string;
          mimeType?: string;
          imageBase64?: string;
          textContent?: string;
        };
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = [
        'You are AetherHealth AI, a calm, clinical-grade personal and family health assistant.',
        'You help users interpret their lab results, wearable vitals, medication schedules, nutrition logs, and health insurance coverage.',
        'Be concise, structured, empathetic, and grounded strictly in the provided patient profile data and any attached document or image.',
        'Highlight abnormal values clearly, reference exact units and dates from the record, and include a brief reminder to consult a qualified physician for medical decisions.',
        'Do not use markdown code blocks or raw JSON. Use clean short paragraphs or bullet points.',
        '',
        'ACTIVE PATIENT RECORD CONTEXT:',
        JSON.stringify(profileContext ?? {}, null, 2),
      ].join('\n');

      const transcript = messages
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

      const textWithAttachment = attachment?.textContent
        ? `${transcript}\n\nATTACHED DOCUMENT (${attachment.name ?? 'file'}):\n${attachment.textContent.slice(0, 8000)}`
        : transcript;

      const contents =
        attachment?.imageBase64 && attachment?.mimeType
          ? {
              parts: [
                {
                  inlineData: {
                    mimeType: attachment.mimeType,
                    data: attachment.imageBase64,
                  },
                },
                { text: textWithAttachment },
              ],
            }
          : textWithAttachment;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from Gemini model.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const { status, message } = getErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/analyze-meal', async (req: Request, res: Response) => {
    try {
      const { description, imageBase64, mimeType } = req.body as {
        description?: string;
        imageBase64?: string;
        mimeType?: string;
      };

      if (!description && !imageBase64) {
        res.status(400).json({ error: 'Provide a meal description or photo.' });
        return;
      }

      const ai = getGeminiClient();
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({
        text: `Estimate the nutritional macros for this meal${description ? `: "${description}"` : ' shown in the image'}. Provide realistic portion-based estimates.`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: 'Concise meal title' },
              calories: { type: Type.INTEGER, description: 'Estimated calories in kcal' },
              protein: { type: Type.INTEGER, description: 'Protein in grams' },
              carbs: { type: Type.INTEGER, description: 'Carbohydrates in grams' },
              fat: { type: Type.INTEGER, description: 'Fat in grams' },
              fiber: { type: Type.INTEGER, description: 'Dietary fiber in grams' },
              notes: { type: Type.STRING, description: 'Brief 1-sentence nutrition note' },
            },
            required: ['name', 'calories', 'protein', 'carbs', 'fat', 'fiber'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = getErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/analyze-report', async (req: Request, res: Response) => {
    try {
      const { reportText, fileName, imageBase64, mimeType } = req.body as {
        reportText?: string;
        fileName?: string;
        imageBase64?: string;
        mimeType?: string;
      };

      if (!reportText && !imageBase64) {
        res.status(400).json({ error: 'Provide report text or an image file to analyze.' });
        return;
      }

      const ai = getGeminiClient();
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({
        text: `Extract structured medical record fields and key lab biomarkers from this document${fileName ? ` (${fileName})` : ''}:\n${reportText ?? ''}`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Record title, e.g., Lipid & Thyroid Panel' },
              category: {
                type: Type.STRING,
                description: 'One of: Blood reports, Prescriptions, Radiology',
              },
              provider: { type: Type.STRING, description: 'Lab or clinic name' },
              date: { type: Type.STRING, description: 'Formatted date like Dec 07, 2026' },
              summary: { type: Type.STRING, description: '2-sentence clinical summary' },
              labValues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    value: { type: Type.STRING },
                    unit: { type: Type.STRING },
                    refRange: { type: Type.STRING },
                    status: { type: Type.STRING, description: 'normal or attention' },
                  },
                  required: ['name', 'value', 'unit', 'refRange', 'status'],
                },
              },
            },
            required: ['title', 'category', 'provider', 'date', 'summary', 'labValues'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = getErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`AetherHealth server running on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
