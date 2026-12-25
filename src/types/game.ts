export interface VocabEntry {
  word: string;
  thaiTranslation: string;
  letter: string;
  note?: string;
}

export type SceneMotif =
  | 'sun'
  | 'moon'
  | 'waves'
  | 'mountains'
  | 'leaves'
  | 'spark'
  | 'compass'
  | 'book'
  | 'arch'
  | 'circles'
  | 'grid'
  | 'prism'
  | 'heart'
  | 'clock'
  | 'star'
  | 'bridge'
  | 'sound'
  | 'flame'
  | 'globe'
  | 'shield';

export interface SceneLayer {
  shape: 'circle' | 'rect' | 'triangle' | 'ring' | 'line' | 'diamond' | 'arc';
  x: number;
  y: number;
  size: number;
  rotation?: number;
  opacity: number;
  color: string;
}

export interface VisualSceneSpec {
  moodTitle: string;
  palette: [string, string, string, string];
  motif: SceneMotif;
  captionEn: string;
  captionTh: string;
  layers: SceneLayer[];
}

export interface WordCluePayload {
  word: string;
  partOfSpeech: string;
  definitionEn: string;
  definitionTh: string;
  exampleSentence: string;
  exampleThai: string;
  visualScene: VisualSceneSpec;
}

export interface RoundRecord {
  roundNumber: number;
  word: string;
  thaiTranslation: string;
  definitionEn: string;
  definitionTh: string;
  exampleSentence: string;
  exampleThai: string;
  visualScene?: VisualSceneSpec;
  revealedIndices: number[];
  initialRevealedCount: number;
  hintsUsedOnWord: number;
  wrongAttempts: number;
  scoreDelta: number;
  solved: boolean;
  solvedAt?: number;
}

export interface SessionSummary {
  id: string;
  completedAt: string;
  finalScore: number;
  hintsUsed: number;
  wrongAttempts: number;
  wordsSolved: number;
  totalWords: number;
  perfectWords: number;
  records: Array<{
    word: string;
    thaiTranslation: string;
    hintsUsed: number;
    wrongAttempts: number;
    scoreDelta: number;
  }>;
}

export type GameView = 'PLAY' | 'SUMMARY' | 'RULES' | 'HISTORY';

export type FeedbackState =
  | { kind: 'idle' }
  | { kind: 'wrong'; message: string; guess: string; timestamp: number }
  | { kind: 'hint'; message: string; revealedChar: string; timestamp: number }
  | { kind: 'correct'; message: string; points: number; timestamp: number };
