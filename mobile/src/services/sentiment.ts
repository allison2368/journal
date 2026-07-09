import { valenceArousalToCell, getQuadrant } from '@/constants/moodMeter';
import { getSentimentApiUrl } from '@/config/firebase';
import type { SentimentResult } from '@/types';

type LexiconWord = { v: number; a: number; w: number };

const LEXICON: Record<string, LexiconWord> = {
  happy: { v: 0.9, a: 0.6, w: 1.2 },
  joy: { v: 0.95, a: 0.7, w: 1.3 },
  joyful: { v: 0.92, a: 0.65, w: 1.2 },
  excited: { v: 0.85, a: 0.9, w: 1.2 },
  thrilled: { v: 0.88, a: 0.92, w: 1.2 },
  love: { v: 0.95, a: 0.55, w: 1.4 },
  loved: { v: 0.9, a: 0.5, w: 1.3 },
  grateful: { v: 0.85, a: 0.35, w: 1.2 },
  thankful: { v: 0.82, a: 0.3, w: 1.1 },
  calm: { v: 0.6, a: 0.15, w: 1.1 },
  peaceful: { v: 0.7, a: 0.12, w: 1.1 },
  serene: { v: 0.75, a: 0.1, w: 1.1 },
  relaxed: { v: 0.65, a: 0.08, w: 1.0 },
  content: { v: 0.72, a: 0.25, w: 1.0 },
  hopeful: { v: 0.7, a: 0.45, w: 1.0 },
  optimistic: { v: 0.75, a: 0.5, w: 1.0 },
  proud: { v: 0.8, a: 0.55, w: 1.1 },
  confident: { v: 0.78, a: 0.5, w: 1.0 },
  amazing: { v: 0.88, a: 0.7, w: 1.1 },
  wonderful: { v: 0.9, a: 0.55, w: 1.1 },
  beautiful: { v: 0.85, a: 0.4, w: 1.0 },
  blissful: { v: 0.92, a: 0.35, w: 1.2 },
  fulfilled: { v: 0.88, a: 0.3, w: 1.1 },
  sad: { v: -0.75, a: 0.25, w: 1.2 },
  unhappy: { v: -0.7, a: 0.3, w: 1.1 },
  depressed: { v: -0.9, a: 0.1, w: 1.3 },
  miserable: { v: -0.88, a: 0.15, w: 1.2 },
  lonely: { v: -0.72, a: 0.2, w: 1.2 },
  hopeless: { v: -0.85, a: 0.12, w: 1.2 },
  tired: { v: -0.3, a: 0.05, w: 0.9 },
  exhausted: { v: -0.45, a: 0.03, w: 1.0 },
  drained: { v: -0.5, a: 0.05, w: 1.0 },
  angry: { v: -0.8, a: 0.85, w: 1.3 },
  furious: { v: -0.92, a: 0.95, w: 1.4 },
  mad: { v: -0.75, a: 0.8, w: 1.2 },
  hate: { v: -0.9, a: 0.75, w: 1.4 },
  hated: { v: -0.88, a: 0.7, w: 1.3 },
  frustrated: { v: -0.7, a: 0.75, w: 1.2 },
  annoyed: { v: -0.55, a: 0.65, w: 1.0 },
  irritated: { v: -0.6, a: 0.7, w: 1.0 },
  anxious: { v: -0.55, a: 0.8, w: 1.2 },
  worried: { v: -0.5, a: 0.65, w: 1.1 },
  nervous: { v: -0.45, a: 0.75, w: 1.1 },
  stressed: { v: -0.6, a: 0.82, w: 1.2 },
  overwhelmed: { v: -0.65, a: 0.88, w: 1.2 },
  scared: { v: -0.7, a: 0.85, w: 1.2 },
  afraid: { v: -0.68, a: 0.8, w: 1.2 },
  fear: { v: -0.75, a: 0.82, w: 1.3 },
  panic: { v: -0.8, a: 0.95, w: 1.3 },
  disappointed: { v: -0.6, a: 0.35, w: 1.1 },
  hurt: { v: -0.72, a: 0.45, w: 1.2 },
  grief: { v: -0.85, a: 0.2, w: 1.3 },
  crying: { v: -0.7, a: 0.4, w: 1.1 },
  cried: { v: -0.68, a: 0.38, w: 1.1 },
  bad: { v: -0.5, a: 0.4, w: 0.8 },
  awful: { v: -0.75, a: 0.5, w: 1.0 },
  terrible: { v: -0.8, a: 0.55, w: 1.0 },
  horrible: { v: -0.82, a: 0.5, w: 1.0 },
  not: { v: 0, a: 0, w: -0.8 },
  never: { v: 0, a: 0, w: -0.6 },
  no: { v: 0, a: 0, w: -0.4 },
};

const NEGATORS = new Set(['not', 'never', 'no', "n't", 'hardly', 'barely', 'without']);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z\s']/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function analyzeLocal(text: string): SentimentResult {
  const tokens = tokenize(text);
  if (tokens.length === 0) {
    const cell = valenceArousalToCell(0, 0.3);
    return {
      emotion: cell.emotion,
      row: cell.row,
      col: cell.col,
      valence: 0,
      arousal: 0.3,
      confidence: 0.1,
      quadrant: cell.quadrant,
      color: cell.color,
    };
  }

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

  return {
    emotion: cell.emotion,
    row: cell.row,
    col: cell.col,
    valence,
    arousal,
    confidence,
    quadrant: cell.quadrant,
    color: cell.color,
  };
}

async function analyzeRemote(text: string): Promise<SentimentResult | null> {
  const url = getSentimentApiUrl();
  if (!url) return null;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const cell = valenceArousalToCell(data.valence ?? 0, data.arousal ?? 0.3);
    return {
      emotion: data.emotion ?? cell.emotion,
      row: data.row ?? cell.row,
      col: data.col ?? cell.col,
      valence: data.valence ?? 0,
      arousal: data.arousal ?? 0.3,
      confidence: data.confidence ?? 0.8,
      quadrant: getQuadrant(cell.row, cell.col),
      color: cell.color,
    };
  } catch {
    return null;
  }
}

export async function analyzeSentiment(text: string, preferRemote = true): Promise<SentimentResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    return analyzeLocal('');
  }

  if (preferRemote) {
    const remote = await analyzeRemote(trimmed);
    if (remote) return remote;
  }

  return analyzeLocal(trimmed);
}
