import { onRequest } from 'firebase-functions/v2/https';
import { MOOD_GRID } from './moodMeter';

type LexiconWord = { v: number; a: number; w: number };

const LEXICON: Record<string, LexiconWord> = {
  happy: { v: 0.9, a: 0.6, w: 1.2 },
  joy: { v: 0.95, a: 0.7, w: 1.3 },
  excited: { v: 0.85, a: 0.9, w: 1.2 },
  love: { v: 0.95, a: 0.55, w: 1.4 },
  grateful: { v: 0.85, a: 0.35, w: 1.2 },
  calm: { v: 0.6, a: 0.15, w: 1.1 },
  peaceful: { v: 0.7, a: 0.12, w: 1.1 },
  sad: { v: -0.75, a: 0.25, w: 1.2 },
  depressed: { v: -0.9, a: 0.1, w: 1.3 },
  angry: { v: -0.8, a: 0.85, w: 1.3 },
  anxious: { v: -0.55, a: 0.8, w: 1.2 },
  stressed: { v: -0.6, a: 0.82, w: 1.2 },
  frustrated: { v: -0.7, a: 0.75, w: 1.2 },
  lonely: { v: -0.72, a: 0.2, w: 1.2 },
  tired: { v: -0.3, a: 0.05, w: 0.9 },
  hopeful: { v: 0.7, a: 0.45, w: 1.0 },
  wonderful: { v: 0.9, a: 0.55, w: 1.1 },
  terrible: { v: -0.8, a: 0.55, w: 1.0 },
  not: { v: 0, a: 0, w: -0.8 },
};

const NEGATORS = new Set(['not', 'never', 'no', "n't"]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z\s']/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function valenceArousalToCell(valence: number, arousal: number) {
  const col = Math.round(((valence + 1) / 2) * 7);
  const row = Math.round((1 - arousal) * 7);
  const r = Math.max(0, Math.min(7, row));
  const c = Math.max(0, Math.min(7, col));
  return { row: r, col: c, emotion: MOOD_GRID[r][c] };
}

function analyze(text: string) {
  const tokens = tokenize(text);
  let sumV = 0;
  let sumA = 0;
  let totalW = 0;
  let negator = false;

  for (const token of tokens) {
    if (NEGATORS.has(token)) {
      negator = true;
      continue;
    }
    const entry = LEXICON[token];
    if (!entry) continue;
    let { v, a, w } = entry;
    if (negator && w > 0) {
      v = -v * 0.7;
      negator = false;
    }
    sumV += v * w;
    sumA += a * Math.abs(w);
    totalW += Math.abs(w);
  }

  const valence = totalW > 0 ? Math.max(-1, Math.min(1, sumV / totalW)) : 0;
  const arousal = totalW > 0 ? Math.max(0, Math.min(1, sumA / totalW)) : 0.3;
  const confidence = Math.min(1, totalW / Math.max(tokens.length * 0.3, 1));
  const cell = valenceArousalToCell(valence, arousal);

  return { ...cell, valence, arousal, confidence };
}

export const analyzeSentiment = onRequest({ cors: true }, (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const text = (req.body?.text as string) ?? '';
  if (!text.trim()) {
    res.status(400).json({ error: 'Text is required' });
    return;
  }

  res.json(analyze(text));
});
