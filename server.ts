import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

let cachedAiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedAiClient) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return cachedAiClient;
}

interface BackstoryRequestBody {
  crewMember?: {
    id?: string;
    name?: string;
    role?: string;
    background?: string;
    biography?: string;
    traits?: string[];
    specialtyTraits?: Array<{ name?: string; summary?: string }>;
    equipment?: string[];
    stats?: {
      science?: number;
      diplomacy?: number;
      engineering?: number;
      security?: number;
      medicine?: number;
    };
    level?: number;
    isDead?: boolean;
    deathCause?: string;
  };
  journeyContext?: {
    shipName?: string;
    shipType?: string;
    shipClass?: string;
    currentDay?: number;
    currentSystemName?: string;
    activeQuadrant?: string;
  };
}

function getUpstreamErrorDetails(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const statusMatch = rawMessage.match(/\b(400|401|403|404|429|500|502|503)\b/);
  const numericStatus =
    typeof (err as { status?: unknown })?.status === 'number'
      ? (err as { status: number }).status
      : statusMatch
      ? Number(statusMatch[1])
      : 500;

  if (
    numericStatus === 400 ||
    numericStatus === 401 ||
    numericStatus === 403 ||
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED')
  ) {
    return {
      status: numericStatus === 400 ? 400 : 403,
      message:
        'Gemini API authorization failed. Please verify your GEMINI_API_KEY in the Settings > Secrets panel.'
    };
  }

  if (numericStatus === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API quota limit reached. Please try again shortly or check your key in Settings > Secrets.'
    };
  }

  if (numericStatus === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found or is currently unavailable.'
    };
  }

  return {
    status: 502,
    message: 'Unable to reach Gemini narrative service right now. Please try again.'
  };
}

async function generateBackstoryWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string
): Promise<string> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW
          }
        }
      });
      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error('Empty response returned from Gemini.');
      }
      return text;
    } catch (err) {
      lastError = err;
      const details = getUpstreamErrorDetails(err);
      if (details.status === 400 || details.status === 403 || details.status === 404) {
        throw err;
      }
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 450 * attempt));
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/crew/backstory', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add your Gemini API key in the Settings > Secrets panel to enable dynamic crew backstories.'
      });
      return;
    }

    const body = (req.body || {}) as BackstoryRequestBody;
    const crew = body.crewMember;
    const journey = body.journeyContext;

    if (!crew || typeof crew.name !== 'string' || !crew.name.trim()) {
      res.status(400).json({ error: 'Valid crew member details are required.' });
      return;
    }

    const specialtyList = (crew.specialtyTraits || [])
      .map((t) => (t.name ? `${t.name}${t.summary ? ` (${t.summary})` : ''}` : ''))
      .filter(Boolean)
      .join('; ');

    const equipmentList = (crew.equipment || []).filter(Boolean).join(', ');
    const traitsList = (crew.traits || []).filter(Boolean).join(', ');
    const statsSummary = crew.stats
      ? `Science ${crew.stats.science ?? 50}, Diplomacy ${crew.stats.diplomacy ?? 50}, Engineering ${crew.stats.engineering ?? 50}, Security ${crew.stats.security ?? 50}, Medicine ${crew.stats.medicine ?? 50}`
      : 'Balanced field training';

    const systemInstruction =
      'You are the chief personnel archivist aboard a deep-space exploration vessel in the Arkuma Galaxy (a retro-1950s atomic-age sci-fi universe blending earnest starfleet exploration with rugged frontier grit). ' +
      'Write vivid, unique, characterful officer biographies in 2 to 3 crisp sentences (roughly 55 to 85 words). ' +
      'Incorporate their origins, formative turning point, personality quirk, and why they signed onto this dangerous 5-year voyage. ' +
      'Never include markdown headings, bullet lists, quotation marks wrapping the whole bio, or percentages/odds numbers. Return only the biography paragraph.';

    const prompt = [
      `Generate a fresh, distinctive personnel backstory for ${crew.name}, serving as a Level ${crew.level ?? 1} ${crew.role ?? 'Officer'} aboard the ${journey?.shipClass ?? 'Medium'} ${journey?.shipType ?? 'Exploration'} vessel ${journey?.shipName ?? 'USS Arkuma'}.`,
      crew.background ? `Official File Seed: ${crew.background}` : '',
      crew.biography ? `Previous Dossier Note (invent a completely fresh angle and distinct details, do not repeat phrasing verbatim): ${crew.biography}` : '',
      traitsList ? `Character Traits: ${traitsList}` : '',
      specialtyList ? `Specialty Disciplines: ${specialtyList}` : '',
      equipmentList ? `Signature Gear: ${equipmentList}` : '',
      `Aptitudes: ${statsSummary}`,
      journey?.currentSystemName
        ? `Current Deployment: Day ${journey.currentDay ?? 0} near ${journey.currentSystemName} in the ${journey.activeQuadrant ?? 'Alpha'} Quadrant.`
        : '',
      crew.isDead && crew.deathCause
        ? `Memorial Context: This officer later fell in the line of duty (${crew.deathCause}). Frame their biography with poignant respect for their legacy.`
        : ''
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const backstory = await generateBackstoryWithRetry(ai, prompt, systemInstruction);
      res.json({ backstory });
    } catch (err) {
      const { status, message } = getUpstreamErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Arkuma server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
