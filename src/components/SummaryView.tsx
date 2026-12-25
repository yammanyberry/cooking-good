import React from 'react';
import { RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { RoundRecord, SessionSummary } from '../types/game';
import { speakWord } from '../utils/gameLogic';

interface SummaryViewProps {
  finalScore: number;
  bestScore: number;
  records: RoundRecord[];
  hintsUsed: number;
  wrongAttempts: number;
  pastSessions: SessionSummary[];
  onPlayAgain: () => void;
}

export const SummaryView: React.FC<SummaryViewProps> = ({
  finalScore,
  bestScore,
  records,
  hintsUsed,
  wrongAttempts,
  onPlayAgain,
}) => {
  const perfectWords = records.filter((r) => r.hintsUsedOnWord === 0 && r.wrongAttempts === 0).length;
  const accuracy =
    records.length > 0
      ? Math.round((records.length / (records.length + wrongAttempts)) * 100)
      : 100;

  const isNewBest = finalScore >= bestScore && finalScore > 0;

  return (
    <section className="mx-auto w-full max-w-4xl animate-gwc-reveal">
      <div className="rounded-2xl border border-[#DCE2EA] bg-white p-6 sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#DCE2EA] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#64748B]">
              Session Complete · 10 / 10 Rounds
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Challenge Complete
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#475569]">
              {isNewBest
                ? 'Personal best score recorded for this browser.'
                : 'Review your 10 vocabulary words and their official Thai translations below.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Play Again
          </button>
        </div>

        {/* Clean 4-column summary metrics strip */}
        <div className="grid grid-cols-2 gap-6 border-b border-[#DCE2EA] py-7 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#64748B]">Final Score</p>
            <p className="mt-1 flex items-center gap-2 font-mono-num text-3xl font-bold text-[#0F172A]">
              {finalScore}
              {isNewBest && <Trophy className="h-5 w-5 text-[#B45309]" aria-label="Personal best" />}
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">Best: {bestScore}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Perfect Words</p>
            <p className="mt-1 font-mono-num text-3xl font-bold text-[#047857]">
              {perfectWords}/{records.length}
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">No hint, no miss</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Hints Used</p>
            <p className="mt-1 font-mono-num text-3xl font-bold text-[#B45309]">
              {hintsUsed}/3
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">−{hintsUsed} pts</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">First-try Accuracy</p>
            <p className="mt-1 font-mono-num text-3xl font-bold text-[#0F172A]">
              {accuracy}%
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">{wrongAttempts} wrong guesses</p>
          </div>
        </div>

        {/* Full 10-word review table */}
        <div className="mt-7">
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            Session Vocabulary Review
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE2EA] text-xs font-medium text-[#64748B]">
                  <th className="py-2.5 pr-4">#</th>
                  <th className="py-2.5 pr-4">Word</th>
                  <th className="py-2.5 pr-4">Thai Translation (คำแปล)</th>
                  <th className="py-2.5 pr-4 text-right">Hints</th>
                  <th className="py-2.5 pr-4 text-right">Misses</th>
                  <th className="py-2.5 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {records.map((rec) => (
                  <tr key={`${rec.roundNumber}-${rec.word}`} className="transition-colors hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-mono-num text-xs text-[#64748B]">
                      {String(rec.roundNumber).padStart(2, '0')}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-semibold text-[#0F172A]">
                          {rec.word}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakWord(rec.word)}
                          className="rounded p-1 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
                          aria-label={`Pronounce ${rec.word}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-[#334155]">{rec.thaiTranslation}</td>
                    <td className="py-3 pr-4 text-right font-mono-num text-[#64748B]">
                      {rec.hintsUsedOnWord}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-num text-[#64748B]">
                      {rec.wrongAttempts}
                    </td>
                    <td
                      className={`py-3 text-right font-mono-num font-semibold ${
                        rec.scoreDelta >= 10
                          ? 'text-[#047857]'
                          : rec.scoreDelta >= 0
                            ? 'text-[#0F172A]'
                            : 'text-[#B91C1C]'
                      }`}
                    >
                      {rec.scoreDelta >= 0 ? `+${rec.scoreDelta}` : rec.scoreDelta}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
