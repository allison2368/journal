/**
 * Yale RULER Mood Meter expanded to an 8×8 grid.
 * Rows: energy (0 = high → 7 = low)
 * Cols: pleasantness (0 = unpleasant → 7 = pleasant)
 */
export type MoodCell = {
  row: number;
  col: number;
  emotion: string;
  quadrant: 'red' | 'yellow' | 'blue' | 'green';
  color: string;
};

export const MOOD_GRID: string[][] = [
  ['Enraged', 'Furious', 'Frustrated', 'Anxious', 'Stressed', 'Shocked', 'Surprised', 'Ecstatic'],
  ['Hostile', 'Angry', 'Irritated', 'Worried', 'Tense', 'Alert', 'Excited', 'Elated'],
  ['Annoyed', 'Agitated', 'Restless', 'Uneasy', 'Nervous', 'Eager', 'Enthusiastic', 'Thrilled'],
  ['Impatient', 'Displeased', 'Concerned', 'Apprehensive', 'Anticipating', 'Hopeful', 'Optimistic', 'Joyful'],
  ['Disappointed', 'Sad', 'Melancholy', 'Pensive', 'Reflective', 'Content', 'Pleased', 'Happy'],
  ['Discouraged', 'Gloomy', 'Lonely', 'Tired', 'Calm', 'Peaceful', 'Grateful', 'Serene'],
  ['Hopeless', 'Despairing', 'Dejected', 'Drained', 'Relaxed', 'Tranquil', 'Satisfied', 'Blissful'],
  ['Depressed', 'Miserable', 'Apathetic', 'Exhausted', 'Serene', 'At Ease', 'Comfortable', 'Fulfilled'],
];

const QUADRANT_COLORS = {
  red: '#FF6B6B',
  yellow: '#FFD93D',
  blue: '#4D96FF',
  green: '#6BCB77',
} as const;

export function getQuadrant(row: number, col: number): MoodCell['quadrant'] {
  const highEnergy = row < 4;
  const pleasant = col >= 4;
  if (highEnergy && !pleasant) return 'red';
  if (highEnergy && pleasant) return 'yellow';
  if (!highEnergy && !pleasant) return 'blue';
  return 'green';
}

export function getMoodCell(row: number, col: number): MoodCell {
  const clampedRow = Math.max(0, Math.min(7, row));
  const clampedCol = Math.max(0, Math.min(7, col));
  const quadrant = getQuadrant(clampedRow, clampedCol);
  return {
    row: clampedRow,
    col: clampedCol,
    emotion: MOOD_GRID[clampedRow][clampedCol],
    quadrant,
    color: QUADRANT_COLORS[quadrant],
  };
}

export function valenceArousalToCell(valence: number, arousal: number): MoodCell {
  // valence: -1 (unpleasant) → 1 (pleasant)
  // arousal: 0 (low energy) → 1 (high energy)
  const col = Math.round(((valence + 1) / 2) * 7);
  const row = Math.round((1 - arousal) * 7);
  return getMoodCell(row, col);
}

export const MOOD_GRID_FLAT = MOOD_GRID.flatMap((row, r) =>
  row.map((emotion, c) => ({
    row: r,
    col: c,
    emotion,
    quadrant: getQuadrant(r, c),
    color: QUADRANT_COLORS[getQuadrant(r, c)],
  })),
);
