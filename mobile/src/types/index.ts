export type JournalEntry = {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
  emotion?: string;
  moodRow?: number;
  moodCol?: number;
  sentimentEnabled?: boolean;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  mlEnabled: boolean;
  createdAt: number;
};

export type DraftData = {
  entryId: string;
  title: string;
  body: string;
  updatedAt: number;
};

export type SentimentResult = {
  emotion: string;
  row: number;
  col: number;
  valence: number;
  arousal: number;
  confidence: number;
  quadrant: 'red' | 'yellow' | 'blue' | 'green';
  color: string;
};
