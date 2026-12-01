import React, { useState } from 'react';
import { Volume2, X, Trophy, Trash2 } from 'lucide-react';
import { FOOD_CATEGORIES, FOOD_ITEMS } from '../data/foodData';
import { FoodIllustration } from './FoodIllustration';
import { audioEngine } from '../utils/audioEngine';
import { LeaderboardEntry } from '../utils/leaderboard';

interface WordCardsModalProps {
  isOpen: boolean;
  showChineseHint: boolean;
  onClose: () => void;
}

export const WordCardsModal: React.FC<WordCardsModalProps> = ({
  isOpen,
  showChineseHint,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D221E]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Food Vocabulary Word Cards"
    >
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl bg-[#FFFBF4] border-2 border-amber-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-amber-200/80">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#2D221E]">
              Food Word Cards (5 Groups · 15 Words)
            </h2>
            <p className="text-xs text-[#7A6356]">
              Tap any category or food card to hear its English pronunciation
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-white text-[#2D221E] hover:bg-amber-50 cursor-pointer"
            aria-label="Close word cards"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {FOOD_CATEGORIES.map((cat) => {
            const items = FOOD_ITEMS.filter((f) => f.category === cat.id);
            return (
              <div
                key={cat.id}
                className="rounded-2xl bg-white border p-4"
                style={{ borderColor: cat.borderHex }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => audioEngine.speakEnglish(cat.speakText, 0.88)}
                      className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-display text-base font-extrabold cursor-pointer transition-opacity hover:opacity-85"
                      style={{
                        backgroundColor: cat.softBgHex,
                        color: cat.accentHex,
                      }}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{cat.label}</span>
                    </button>
                    <span className="text-xs text-[#7A6356]">{cat.phonetic}</span>
                    {showChineseHint && (
                      <span className="text-xs font-medium text-[#5E4B41]">
                        · {cat.zhLabel}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-[#7A6356]">
                    3 words
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {items.map((food) => (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => audioEngine.speakEnglish(food.name, 0.9)}
                      className="flex items-center gap-3 rounded-xl border border-amber-100 bg-[#FFFDF9] p-3 text-left hover:border-amber-300 hover:bg-amber-50/60 transition-colors cursor-pointer"
                    >
                      <FoodIllustration foodId={food.id} size={54} variant="whole" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-[#2D221E] truncate">
                            {food.name}
                          </span>
                          <Volume2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        </div>
                        <p className="text-xs text-[#7A6356]">{food.phonetic}</p>
                        {showChineseHint && (
                          <p className="text-xs text-amber-900 mt-0.5">{food.zhName}</p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
  highlightId?: string | null;
  onClear: () => void;
}

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({
  entries,
  highlightId,
  onClear,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="rounded-3xl bg-white border border-amber-200/90 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#2D221E]">
              Class Leaderboard
            </h3>
            <p className="text-xs text-[#7A6356]">Top scores saved on this device</p>
          </div>
        </div>

        {entries.length > 0 && (
          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-[#7A6356] hover:text-rose-700 hover:border-rose-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-amber-200 px-2.5 py-1 text-xs font-semibold text-[#5E4B41] hover:bg-amber-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl bg-[#FFFBF4] border border-amber-100 py-8 text-center text-sm text-[#7A6356]">
          No scores yet. Play a round to claim the #1 spot!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-amber-100 text-xs font-semibold text-[#7A6356]">
                <th className="py-2 pr-3">Rank</th>
                <th className="py-2 px-3">Student</th>
                <th className="py-2 px-3 text-right">Sliced</th>
                <th className="py-2 px-3 text-right">Accuracy</th>
                <th className="py-2 px-3 text-right">Time</th>
                <th className="py-2 pl-3 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100/70 text-sm">
              {entries.slice(0, 10).map((entry, idx) => {
                const isNew = highlightId === entry.id;
                const rankLabel =
                  idx === 0 ? '1st' : idx === 1 ? '2nd' : idx === 2 ? '3rd' : `${idx + 1}`;
                return (
                  <tr
                    key={entry.id}
                    className={
                      isNew
                        ? 'bg-emerald-50/90 font-semibold'
                        : 'hover:bg-amber-50/40 transition-colors'
                    }
                  >
                    <td className="py-2.5 pr-3 font-mono-tabular font-bold text-[#5E4B41]">
                      {rankLabel}
                    </td>
                    <td className="py-2.5 px-3 text-[#2D221E] max-w-[140px] truncate">
                      {entry.studentName}
                      {isNew && (
                        <span className="ml-1.5 text-xs font-bold text-emerald-700">
                          (You)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#5E4B41]">
                      {entry.slicedCount}/15
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-emerald-700">
                      {entry.accuracyPercent}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#7A6356]">
                      {entry.timeUsedSeconds}s
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono-tabular font-extrabold text-[#2D221E]">
                      {entry.totalScore}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

interface LeaderboardModalProps {
  isOpen: boolean;
  entries: LeaderboardEntry[];
  onClear: () => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  entries,
  onClear,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D221E]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Classroom Score Leaderboard"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-[#FFFBF4] border-2 border-amber-200 p-5 shadow-2xl">
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-amber-200 bg-white text-[#2D221E] hover:bg-amber-50 cursor-pointer"
            aria-label="Close leaderboard"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <LeaderboardPanel entries={entries} onClear={onClear} />
      </div>
    </div>
  );
};
