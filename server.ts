import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { resume } from './src/data/resume';
import {
  AI_LIMITS,
  hasSubstantiveResumeData,
  serializeVerifiedResumeFacts,
  SlidingWindowRateLimiter,
  UNKNOWN_FACT_REPLY,
  UNSUPPORTED_JD_LABEL,
} from './src/utils/resumeHelpers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

const rateLimiter = new SlidingWindowRateLimiter(
  AI_LIMITS.rateLimitMaxRequests,
  AI_LIMITS.rateLimitWindowMs,
);

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface JdMatchRow {
  requirement: string;
  supported: boolean;
  evidence: string;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Server-side grounded Q&A assistant ("Ask about Monalisha")
  app.post('/api/ask', async (req: Request, res: Response) => {
    if (!hasSubstantiveResumeData(resume)) {
      res.status(403).json({
        error: 'Assistant is hidden while résumé placeholders are active.',
      });
      return;
    }

    const rate = rateLimiter.check(getClientIp(req));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Too many requests. Please wait ${rate.retryAfterSec}s before asking again.`,
      });
      return;
    }

    const rawQuestion = req.body?.question;
    if (typeof rawQuestion !== 'string') {
      res.status(400).json({ error: 'Please provide a valid question.' });
      return;
    }

    const question = rawQuestion.trim();
    if (!question) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }
    if (question.length > AI_LIMITS.maxQuestionLength) {
      res.status(400).json({
        error: `Questions must be ${AI_LIMITS.maxQuestionLength} characters or fewer.`,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Assistant service is not configured on this server.',
      });
      return;
    }

    const facts = serializeVerifiedResumeFacts(resume);
    const systemInstruction = [
      'You are a factual recruiting assistant answering questions about Monalisha strictly from the VERIFIED RESUME FACTS below.',
      'Rules:',
      '1. Answer ONLY using facts explicitly stated in the VERIFIED RESUME FACTS.',
      '2. Keep answers concise (1 to 3 short, direct sentences).',
      '3. NEVER invent, guess, extrapolate, or assume dates, metrics, degrees, salary, employers, or contact details.',
      `4. If the requested detail is not explicitly present in the VERIFIED RESUME FACTS, respond with EXACTLY: "${UNKNOWN_FACT_REPLY}"`,
      '',
      'VERIFIED RESUME FACTS:',
      facts,
    ].join('\n');

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: question,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = (response.text ?? '').trim() || UNKNOWN_FACT_REPLY;
      res.json({ answer });
    } catch (error) {
      console.error('Gemini /api/ask error:', error);
      res.status(502).json({
        error: 'Unable to answer right now. Please try again or contact Monalisha directly.',
      });
    }
  });

  // Server-side grounded JD requirement matcher ("Match a job description")
  app.post('/api/match-jd', async (req: Request, res: Response) => {
    if (!hasSubstantiveResumeData(resume)) {
      res.status(403).json({
        error: 'Job description matcher is hidden while résumé placeholders are active.',
      });
      return;
    }

    const rate = rateLimiter.check(getClientIp(req));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Too many requests. Please wait ${rate.retryAfterSec}s before checking another job description.`,
      });
      return;
    }

    const rawJd = req.body?.jobDescription;
    if (typeof rawJd !== 'string') {
      res.status(400).json({ error: 'Please paste a job description.' });
      return;
    }

    const jobDescription = rawJd.trim();
    if (jobDescription.length < 20) {
      res.status(400).json({
        error: 'Please paste a job description (at least 20 characters).',
      });
      return;
    }
    if (jobDescription.length > AI_LIMITS.maxJdLength) {
      res.status(400).json({
        error: `Job description must be ${AI_LIMITS.maxJdLength} characters or fewer.`,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Matcher service is not configured on this server.',
      });
      return;
    }

    const facts = serializeVerifiedResumeFacts(resume);
    const systemInstruction = [
      'You compare a pasted job description strictly against Monalisha’s VERIFIED RESUME FACTS.',
      'Rules:',
      '1. Extract up to 10 key concrete requirements from the job description.',
      '2. For each requirement, set supported=true ONLY if it is directly supported by an explicit line in VERIFIED RESUME FACTS, and copy/quote that exact supporting line in evidence.',
      `3. If a requirement is NOT explicitly supported by VERIFIED RESUME FACTS, set supported=false and set evidence to EXACTLY "${UNSUPPORTED_JD_LABEL}".`,
      '4. NEVER fabricate skills, years of experience, degrees, or metrics. NEVER output any numeric score, percentage, or rating.',
      '',
      'VERIFIED RESUME FACTS:',
      facts,
    ].join('\n');

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Job description:\n${jobDescription}`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    requirement: {
                      type: Type.STRING,
                      description: 'Short requirement extracted from the job description.',
                    },
                    supported: {
                      type: Type.BOOLEAN,
                      description: 'True only when explicitly supported by verified resume facts.',
                    },
                    evidence: {
                      type: Type.STRING,
                      description:
                        'Exact supporting line from resume facts if supported, otherwise "Not listed on résumé".',
                    },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"items":[]}').trim()) as {
        items?: JdMatchRow[];
      };
      const rows: JdMatchRow[] = Array.isArray(parsed.items)
        ? parsed.items
            .slice(0, 10)
            .filter((row) => typeof row?.requirement === 'string' && row.requirement.trim())
            .map((row) => {
              const supported = Boolean(row.supported) && Boolean(row.evidence?.trim());
              return {
                requirement: row.requirement.trim(),
                supported,
                evidence: supported
                  ? row.evidence.trim()
                  : UNSUPPORTED_JD_LABEL,
              };
            })
        : [];

      res.json({ items: rows });
    } catch (error) {
      console.error('Gemini /api/match-jd error:', error);
      res.status(502).json({
        error: 'Unable to compare the job description right now. Please try again shortly.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
