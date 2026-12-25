import { SessionSummary, VocabEntry } from '../types/game';

export const TOTAL_ROUNDS = 10;
export const STARTING_SCORE = 100;
export const CORRECT_POINTS = 10;
export const WRONG_PENALTY = 2;
export const HINT_PENALTY = 1;
export const MAX_HINTS = 3;

const HISTORY_STORAGE_KEY = 'gwc_session_history_v1';
const SOUND_STORAGE_KEY = 'gwc_sound_enabled_v1';

/**
 * Check if a character is an ASCII letter that participates in guessing/hints.
 * Non-letter characters like '-' (in X-ray) are kept visible automatically.
 */
export function isGuessableLetter(char: string): boolean {
  return /^[a-zA-Z]$/.test(char);
}

/**
 * Returns the indices of guessable alphabetic letters in a word.
 */
export function getLetterIndices(word: string): number[] {
  const indices: number[] = [];
  for (let i = 0; i < word.length; i++) {
    if (isGuessableLetter(word[i])) {
      indices.push(i);
    }
  }
  return indices;
}

/**
 * Word Presentation Rules from the GWC specification:
 * - Short words (<= 5 letters): reveal 2 letters (first and last, e.g., A _ K for ASK)
 *   Exception: 2-letter words reveal 1 letter so at least 1 blank remains.
 * - Long words (> 5 letters): reveal 3 letters (first, second, and last, e.g., A N _ _ _ R for ANSWER)
 */
export function getInitialRevealedIndices(word: string): number[] {
  const letterIndices = getLetterIndices(word);
  const count = letterIndices.length;

  if (count <= 1) return [];
  if (count === 2) {
    return [letterIndices[0]];
  }
  if (count <= 5) {
    return [letterIndices[0], letterIndices[count - 1]];
  }
  return [letterIndices[0], letterIndices[1], letterIndices[count - 1]];
}

/**
 * Finds the next hidden guessable letter from left to right for "Unveil a Letter".
 */
export function getNextHintIndex(word: string, revealedIndices: number[]): number | null {
  const revealedSet = new Set(revealedIndices);
  for (let i = 0; i < word.length; i++) {
    if (isGuessableLetter(word[i]) && !revealedSet.has(i)) {
      return i;
    }
  }
  return null;
}

/**
 * Builds the formatted hint pattern string (e.g. "A _ K", "A N _ _ _ R", "X - _ _ Y").
 */
export function buildMaskedPattern(word: string, revealedIndices: number[]): string {
  const revealedSet = new Set(revealedIndices);
  return word
    .toUpperCase()
    .split('')
    .map((char, idx) => {
      if (!isGuessableLetter(char)) return char;
      return revealedSet.has(idx) ? char : '_';
    })
    .join(' ');
}

/**
 * Normalizes user guesses for fair case-insensitive comparison.
 */
export function normalizeGuess(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

export function isCorrectGuess(guess: string, targetWord: string): boolean {
  const cleanGuess = normalizeGuess(guess);
  const cleanTarget = normalizeGuess(targetWord);
  if (cleanGuess === cleanTarget) return true;
  // Allow entering hyphenated words like "X-ray" without the hyphen ("xray")
  if (cleanGuess.replace(/-/g, '') === cleanTarget.replace(/-/g, '')) return true;
  return false;
}

/**
 * Cryptographically-friendly Fisher-Yates shuffle to pick 10 unique words.
 */
export function pickRandomWords(pool: VocabEntry[], count: number = TOTAL_ROUNDS): VocabEntry[] {
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(count, arr.length));
}

export function loadSessionHistory(): SessionSummary[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionSummary(summary: SessionSummary): SessionSummary[] {
  try {
    const existing = loadSessionHistory();
    const updated = [summary, ...existing].slice(0, 20);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [summary];
  }
}

export function clearSessionHistory(): void {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

/**
 * Gentle Web Audio API chimes for tactile game feedback.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCorrect(): void {
    this.playTone(523.25, 0.16, 'triangle', 0.09, 0);      // C5
    this.playTone(659.25, 0.18, 'triangle', 0.09, 0.08);   // E5
    this.playTone(783.99, 0.28, 'triangle', 0.09, 0.16);   // G5
  }

  playWrong(): void {
    this.playTone(220, 0.12, 'sawtooth', 0.04, 0);
    this.playTone(185, 0.18, 'sawtooth', 0.04, 0.09);
  }

  playHint(): void {
    this.playTone(587.33, 0.12, 'sine', 0.07, 0);
    this.playTone(880, 0.22, 'sine', 0.06, 0.07);
  }

  playFinish(): void {
    this.playTone(523.25, 0.16, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.08, 0.1);
    this.playTone(783.99, 0.16, 'triangle', 0.08, 0.2);
    this.playTone(1046.5, 0.36, 'triangle', 0.09, 0.3);
  }
}

export const soundEngine = new SoundEngine();

/**
 * Pronounces the English word using the browser Web Speech API when available.
 */
export function speakWord(word: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
