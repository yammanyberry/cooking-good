import React from 'react';
import { isGuessableLetter } from '../utils/gameLogic';

interface LetterTileBoardProps {
  word: string;
  revealedIndices: number[];
  initialRevealedCount: number;
  hintRevealedIndices: number[];
  currentGuess: string;
  solved: boolean;
  shakeKey: number;
}

export const LetterTileBoard: React.FC<LetterTileBoardProps> = ({
  word,
  revealedIndices,
  hintRevealedIndices,
  currentGuess,
  solved,
  shakeKey,
}) => {
  const revealedSet = new Set(revealedIndices);
  const hintSet = new Set(hintRevealedIndices);
  const chars = word.toUpperCase().split('');
  const cleanGuess = currentGuess.toUpperCase().replace(/[^A-Z-]/g, '');

  // Decide tile sizing dynamically so long words (10-12 letters like CONVERSATION) fit cleanly on one row
  const length = chars.length;
  const sizeClasses =
    length >= 11
      ? 'w-8 h-10 text-base sm:w-10 sm:h-12 sm:text-xl'
      : length >= 8
        ? 'w-9 h-11 text-lg sm:w-12 sm:h-14 sm:text-2xl'
        : 'w-11 h-12 text-xl sm:w-14 sm:h-16 sm:text-3xl';

  // Map user-typed letters smoothly onto the hidden blank positions (or align full word if user typed full word)
  const cleanGuessLettersOnly = cleanGuess.replace(/-/g, '');
  const fullWordLettersOnly = word.toUpperCase().replace(/[^A-Z]/g, '');
  const guessMatchesFullLength = cleanGuessLettersOnly.length > 0;

  let letterCursor = 0;

  return (
    <div
      key={shakeKey}
      className={`flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 ${shakeKey > 0 && !solved ? 'animate-gwc-shake' : ''}`}
      aria-label={`Word puzzle with ${length} characters`}
    >
      {chars.map((char, idx) => {
        if (!isGuessableLetter(char)) {
          return (
            <div
              key={`${idx}-${char}`}
              className="flex h-12 w-5 items-center justify-center font-mono-num text-2xl font-bold text-[#64748B]"
              aria-hidden="true"
            >
              {char}
            </div>
          );
        }

        const isRevealed = revealedSet.has(idx);
        const isHint = hintSet.has(idx);
        const myLetterPos = letterCursor++;
        const previewChar =
          !solved && !isRevealed && guessMatchesFullLength
            ? cleanGuessLettersOnly.length === fullWordLettersOnly.length
              ? cleanGuessLettersOnly[myLetterPos]
              : cleanGuessLettersOnly[myLetterPos] ?? ''
            : '';

        if (solved) {
          return (
            <div
              key={`${idx}-${char}`}
              style={{ animationDelay: `${idx * 35}ms` }}
              className={`animate-gwc-pop flex ${sizeClasses} items-center justify-center rounded-lg border border-[#047857]/30 bg-[#ECFDF5] font-mono-num font-bold text-[#065F46] select-none`}
            >
              {char}
            </div>
          );
        }

        if (isHint) {
          return (
            <div
              key={`${idx}-${char}`}
              className={`animate-gwc-pop flex ${sizeClasses} items-center justify-center rounded-lg border border-[#B45309]/40 bg-[#FFFBEB] font-mono-num font-bold text-[#92400E] select-none`}
              title="Revealed using hint"
            >
              {char}
            </div>
          );
        }

        if (isRevealed) {
          return (
            <div
              key={`${idx}-${char}`}
              className={`flex ${sizeClasses} items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] font-mono-num font-bold text-[#1E3A8A] select-none`}
            >
              {char}
            </div>
          );
        }

        return (
          <div
            key={`${idx}-${char}`}
            className={`flex ${sizeClasses} items-center justify-center rounded-lg border-2 font-mono-num font-semibold transition-colors duration-150 select-none ${
              previewChar
                ? 'border-[#1D4ED8]/60 bg-white text-[#0F172A]'
                : 'border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#94A3B8]'
            }`}
          >
            {previewChar || '_'}
          </div>
        );
      })}
    </div>
  );
};
