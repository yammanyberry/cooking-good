import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_MOTIFS = [
  'sun',
  'moon',
  'waves',
  'mountains',
  'leaves',
  'spark',
  'compass',
  'book',
  'arch',
  'circles',
  'grid',
  'prism',
  'heart',
  'clock',
  'star',
  'bridge',
  'sound',
  'flame',
  'globe',
  'shield',
] as const;

const ALLOWED_SHAPES = ['circle', 'rect', 'triangle', 'ring', 'line', 'diamond', 'arc'] as const;

interface CachedClue {
  word: string;
  partOfSpeech: string;
  definitionEn: string;
  definitionTh: string;
  exampleSentence: string;
  exampleThai: string;
  visualScene: {
    moodTitle: string;
    palette: [string, string, string, string];
    motif: (typeof ALLOWED_MOTIFS)[number];
    captionEn: string;
    captionTh: string;
    layers: Array<{
      shape: (typeof ALLOWED_SHAPES)[number];
      x: number;
      y: number;
      size: number;
      rotation?: number;
      opacity: number;
      color: string;
    }>;
  };
}

// In-memory cache so repeated words within or across sessions load instantaneously
const clueCache = new Map<string, CachedClue>();

const WORD_CLUE_SCHEMA = {
  type: 'object',
  properties: {
    partOfSpeech: {
      type: 'string',
      description: 'Short grammatical category like Verb, Noun, Adjective, Adverb, Preposition, Pronoun, Conjunction.',
    },
    definitionEn: {
      type: 'string',
      description:
        'A clear, learner-friendly English definition of the word. CRITICAL: Do NOT include the target word itself or its obvious root/stem in the definition.',
    },
    definitionTh: {
      type: 'string',
      description:
        'A clear Thai conceptual explanation describing the meaning and usage context (คำอธิบายความหมาย ไม่ใช่คำแปลตรงตัวสั้นๆ). CRITICAL: Avoid giving only a literal one-word Thai translation.',
    },
    exampleSentence: {
      type: 'string',
      description: 'One natural, concise English example sentence using the target word.',
    },
    exampleThai: {
      type: 'string',
      description: 'Natural Thai translation of the example sentence.',
    },
    visualScene: {
      type: 'object',
      properties: {
        moodTitle: {
          type: 'string',
          description: 'A poetic 2-3 word visual theme title (without revealing the word directly if awkward, or descriptive of the image).',
        },
        palette: {
          type: 'array',
          items: { type: 'string' },
          description: 'Exactly 4 harmonious hex color codes: [bgStart, bgEnd, primaryAccent, secondaryAccent]. Avoid neon clichés.',
        },
        motif: {
          type: 'string',
          enum: [...ALLOWED_MOTIFS],
          description: 'The central icon motif that best represents the word metaphorically.',
        },
        captionEn: {
          type: 'string',
          description: 'A short visual imagery caption in English (max 10 words).',
        },
        captionTh: {
          type: 'string',
          description: 'A short visual imagery caption in Thai (max 10 words).',
        },
        layers: {
          type: 'array',
          description: 'Exactly 5 decorative geometric abstract illustration layers placed within a 400x260 canvas.',
          items: {
            type: 'object',
            properties: {
              shape: { type: 'string', enum: [...ALLOWED_SHAPES] },
              x: { type: 'number', description: 'X center between 20 and 380' },
              y: { type: 'number', description: 'Y center between 20 and 240' },
              size: { type: 'number', description: 'Radius or dimension between 18 and 110' },
              rotation: { type: 'number', description: 'Angle in degrees between 0 and 360' },
              opacity: { type: 'number', description: 'Opacity between 0.12 and 0.65' },
              color: { type: 'string', description: 'Hex color from or harmonious with palette' },
            },
            required: ['shape', 'x', 'y', 'size', 'opacity', 'color'],
          },
        },
      },
      required: ['moodTitle', 'palette', 'motif', 'captionEn', 'captionTh', 'layers'],
    },
  },
  required: ['partOfSpeech', 'definitionEn', 'definitionTh', 'exampleSentence', 'exampleThai', 'visualScene'],
};

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

function maskTargetWordLeak(text: string, word: string): string {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
  return text.replace(regex, '_____');
}

function clamp(num: unknown, min: number, max: number, fallback: number): number {
  const parsed = typeof num === 'number' && Number.isFinite(num) ? num : fallback;
  return Math.max(min, Math.min(max, parsed));
}

async function generateWordClue(word: string, thaiTranslation: string): Promise<CachedClue> {
  const cacheKey = word.toLowerCase().trim();
  const cached = clueCache.get(cacheKey);
  if (cached) return cached;

  const prompt = `Target English word: "${word}"
Official Thai reference meaning: "${thaiTranslation}"

Create an educational clue entry and minimalist geometric editorial art specification for a Fill-in-the-Blank vocabulary game.
Rules:
1. "definitionEn": Write one crisp, clear English definition (1 sentence). NEVER include the exact word "${word}" (or hyphen-free variant) inside definitionEn.
2. "definitionTh": Write a thoughtful Thai conceptual explanation (คำอธิบายความหมายเป็นประโยคสั้นๆ ไม่ใช่แค่คำแปลตรงตัวจากคลังคำ) so the learner understands the concept before guessing. Do NOT simply repeat "${thaiTranslation}" verbatim as a bare word list.
3. "exampleSentence": One everyday English sentence containing "${word}".
4. "exampleThai": Natural Thai translation of that example sentence.
5. "visualScene": Design a tasteful editorial poster artwork representing the word using 4 harmonious hex colors (avoid garish neon), 1 best-fitting motif from the enum, concise English & Thai imagery captions, and 5 balanced geometric layers inside a 400x260 frame.`;

  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are an expert bilingual English-Thai lexicographer and editorial art director. Output strictly valid JSON matching the requested schema.',
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: WORD_CLUE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('Model returned an empty response.');
      }

      const parsed = JSON.parse(rawText) as Partial<CachedClue>;
      const rawPalette = Array.isArray(parsed.visualScene?.palette) ? parsed.visualScene.palette : [];
      const palette: [string, string, string, string] = [
        sanitizeHex(rawPalette[0], '#1E3A5F'),
        sanitizeHex(rawPalette[1], '#0F172A'),
        sanitizeHex(rawPalette[2], '#3B82F6'),
        sanitizeHex(rawPalette[3], '#E2E8F0'),
      ];

      const rawMotif = parsed.visualScene?.motif;
      const motif = ALLOWED_MOTIFS.includes(rawMotif as (typeof ALLOWED_MOTIFS)[number])
        ? (rawMotif as (typeof ALLOWED_MOTIFS)[number])
        : 'compass';

      const rawLayers = Array.isArray(parsed.visualScene?.layers) ? parsed.visualScene.layers : [];
      const layers = rawLayers.slice(0, 6).map((layer, idx) => {
        const shape = ALLOWED_SHAPES.includes(layer.shape as (typeof ALLOWED_SHAPES)[number])
          ? layer.shape
          : 'circle';
        return {
          shape,
          x: clamp(layer.x, 16, 384, 80 + idx * 55),
          y: clamp(layer.y, 16, 244, 60 + ((idx * 37) % 130)),
          size: clamp(layer.size, 14, 120, 44),
          rotation: clamp(layer.rotation, 0, 360, 0),
          opacity: clamp(layer.opacity, 0.1, 0.72, 0.25),
          color: sanitizeHex(layer.color, palette[idx % 4]),
        };
      });

      const clue: CachedClue = {
        word,
        partOfSpeech:
          typeof parsed.partOfSpeech === 'string' && parsed.partOfSpeech.trim()
            ? parsed.partOfSpeech.trim()
            : 'Vocabulary',
        definitionEn: maskTargetWordLeak(String(parsed.definitionEn ?? '').trim(), word),
        definitionTh: String(parsed.definitionTh ?? '').trim(),
        exampleSentence: String(parsed.exampleSentence ?? '').trim(),
        exampleThai: String(parsed.exampleThai ?? '').trim(),
        visualScene: {
          moodTitle: String(parsed.visualScene?.moodTitle ?? word).trim(),
          palette,
          motif,
          captionEn: String(parsed.visualScene?.captionEn ?? '').trim(),
          captionTh: String(parsed.visualScene?.captionTh ?? '').trim(),
          layers,
        },
      };

      if (!clue.definitionEn || !clue.definitionTh) {
        throw new Error('Incomplete definitions returned by Gemini.');
      }

      clueCache.set(cacheKey, clue);
      return clue;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/word-clue', async (req, res) => {
    try {
      const { word, thaiTranslation } = req.body ?? {};
      if (typeof word !== 'string' || !word.trim() || word.trim().length > 40) {
        res.status(400).json({ error: 'Invalid vocabulary word.' });
        return;
      }
      if (typeof thaiTranslation !== 'string' || !thaiTranslation.trim() || thaiTranslation.trim().length > 200) {
        res.status(400).json({ error: 'Invalid Thai translation reference.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets.',
        });
        return;
      }

      const clue = await generateWordClue(word.trim(), thaiTranslation.trim());
      res.json(clue);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate word clues.';
      console.error('[GWC] /api/word-clue error:', message);

      const lower = message.toLowerCase();
      if (lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('403')) {
        res.status(403).json({
          error: 'Please verify your Gemini API key in Settings > Secrets.',
        });
        return;
      }
      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        res.status(429).json({
          error: 'Rate limit reached. Please wait a moment and try again.',
        });
        return;
      }

      res.status(502).json({
        error: `Unable to load clues right now: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GWC server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
