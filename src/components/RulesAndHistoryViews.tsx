import React from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { SessionSummary } from '../types/game';
import {
  CORRECT_POINTS,
  HINT_PENALTY,
  MAX_HINTS,
  STARTING_SCORE,
  TOTAL_ROUNDS,
  WRONG_PENALTY,
} from '../utils/gameLogic';

interface RulesViewProps {
  totalVocabCount: number;
  onBack: () => void;
}

export const RulesView: React.FC<RulesViewProps> = ({ totalVocabCount, onBack }) => {
  return (
    <section className="mx-auto w-full max-w-3xl animate-gwc-reveal">
      <div className="rounded-2xl border border-[#DCE2EA] bg-white p-6 sm:p-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] transition-colors hover:text-[#0F172A] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Game
        </button>

        <h1 className="mt-4 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Rules & Scoring
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          กติกาเกมทายคำศัพท์ภาษาอังกฤษแบบเติมช่องว่าง The Gemini Word Challenge (GWC)
        </p>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              01. Session Structure
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#475569] leading-relaxed">
              <li>1 ชุดเกมมีทั้งหมด {TOTAL_ROUNDS} คำศัพท์</li>
              <li>สุ่มคำศัพท์ไม่ซ้ำจากคลังคำ {totalVocabCount} คำ (A–Z)</li>
              <li>แสดงคำจำกัดความภาษาอังกฤษและคำอธิบายความหมายภาษาไทยพร้อมกันก่อนทาย</li>
              <li>เมื่อทายถูกจึงจะเฉลยคำเต็ม ภาพประกอบ และคำแปลภาษาไทยอย่างเป็นทางการ</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              02. Scoring System
            </h2>
            <dl className="mt-3 divide-y divide-[#EEF2F6] text-sm">
              <div className="flex justify-between py-2">
                <dt className="text-[#475569]">คะแนนเริ่มต้น (Starting Score)</dt>
                <dd className="font-mono-num font-semibold text-[#0F172A]">{STARTING_SCORE}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#475569]">ตอบถูก (Correct)</dt>
                <dd className="font-mono-num font-semibold text-[#047857]">+{CORRECT_POINTS}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#475569]">ตอบผิด (Wrong)</dt>
                <dd className="font-mono-num font-semibold text-[#B91C1C]">−{WRONG_PENALTY}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#475569]">ใช้ตัวช่วย (Unveil a Letter)</dt>
                <dd className="font-mono-num font-semibold text-[#B45309]">−{HINT_PENALTY}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-8 border-t border-[#DCE2EA] pt-7">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            03. Word Hints & "Unveil a Letter"
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-4">
              <p className="text-xs font-medium text-[#64748B]">คำสั้น (≤ 5 ตัวอักษร)</p>
              <p className="mt-2 font-mono-num text-xl font-bold tracking-widest text-[#1E3A8A]">
                A _ K
              </p>
              <p className="mt-1 text-xs text-[#475569]">เปิดเผยตัวอักษรใบ้ 2 ตัว (เช่น ASK)</p>
            </div>
            <div className="rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-4">
              <p className="text-xs font-medium text-[#64748B]">คำยาว (&gt; 5 ตัวอักษร)</p>
              <p className="mt-2 font-mono-num text-xl font-bold tracking-widest text-[#1E3A8A]">
                A N _ _ _ R
              </p>
              <p className="mt-1 text-xs text-[#475569]">เปิดเผยตัวอักษรใบ้ 3 ตัว (เช่น ANSWER)</p>
            </div>
            <div className="rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-4">
              <p className="text-xs font-medium text-[#64748B]">สิทธิตัวช่วยต่อเกม</p>
              <p className="mt-2 font-mono-num text-xl font-bold text-[#B45309]">
                {MAX_HINTS} ครั้ง
              </p>
              <p className="mt-1 text-xs text-[#475569]">เปิดช่องว่างถัดไปจากซ้ายไปขวา และหัก 1 คะแนน</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface HistoryViewProps {
  sessions: SessionSummary[];
  onBack: () => void;
  onClear: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ sessions, onBack, onClear }) => {
  return (
    <section className="mx-auto w-full max-w-3xl animate-gwc-reveal">
      <div className="rounded-2xl border border-[#DCE2EA] bg-white p-6 sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] transition-colors hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Game
          </button>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2EA] px-3 py-1.5 text-xs font-medium text-[#64748B] transition-colors hover:border-[#FCA5A5] hover:text-[#B91C1C] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          )}
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Session History
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Saved locally in this browser across your last {sessions.length} completed games.
        </p>

        {sessions.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-10 text-center">
            <p className="text-sm font-medium text-[#334155]">No completed sessions yet</p>
            <p className="mt-1 text-xs text-[#64748B]">
              Finish all 10 rounds of a game to record your score here.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE2EA] text-xs font-medium text-[#64748B]">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4 text-right">Score</th>
                  <th className="py-2.5 pr-4 text-right">Perfect</th>
                  <th className="py-2.5 pr-4 text-right">Hints</th>
                  <th className="py-2.5 text-right">Misses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 text-[#334155]">
                      {new Date(session.completedAt).toLocaleString('th-TH', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-num font-bold text-[#0F172A]">
                      {session.finalScore}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-num text-[#047857]">
                      {session.perfectWords}/{session.totalWords}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-num text-[#B45309]">
                      {session.hintsUsed}/3
                    </td>
                    <td className="py-3 text-right font-mono-num text-[#64748B]">
                      {session.wrongAttempts}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
