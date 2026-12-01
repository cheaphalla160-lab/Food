import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Volume2, Mic, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import {
  CategoryId,
  CATEGORY_MAP,
  FOOD_CATEGORIES,
  FoodItem,
} from '../data/foodData';
import { FoodIllustration } from './FoodIllustration';
import {
  audioEngine,
  isSpeechRecognitionSupported,
  startCategorySpeechCheck,
  SpeechRecognitionHandle,
} from '../utils/audioEngine';

interface SortingPlatesStageProps {
  slicedFoods: FoodItem[];
  initialScore: number;
  showChineseHint: boolean;
  micCheckEnabled: boolean;
  onComplete: (result: {
    sortingScore: number;
    speakBonus: number;
    firstTryCorrectCount: number;
    totalAttempts: number;
    placedByCategory: Record<CategoryId, FoodItem[]>;
  }) => void;
}

interface PendingSpeakPrompt {
  food: FoodItem;
  category: CategoryId;
  readyToConfirm: boolean;
  micStatus: 'idle' | 'listening' | 'matched' | 'fallback';
  heardText: string;
}

export const SortingPlatesStage: React.FC<SortingPlatesStageProps> = ({
  slicedFoods,
  initialScore,
  showChineseHint,
  micCheckEnabled,
  onComplete,
}) => {
  const [trayItems, setTrayItems] = useState<FoodItem[]>(slicedFoods);
  const [selectedFoodId, setSelectedFoodId] = useState<string | null>(
    slicedFoods[0]?.id ?? null
  );
  const [placedByCategory, setPlacedByCategory] = useState<Record<CategoryId, FoodItem[]>>({
    'fast-food': [],
    fruits: [],
    vegetables: [],
    nuts: [],
    grains: [],
  });

  const [sortingScore, setSortingScore] = useState(0);
  const [speakBonus, setSpeakBonus] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [wrongIds, setWrongIds] = useState<Record<string, boolean>>({});
  const [feedbackBanner, setFeedbackBanner] = useState<{
    text: string;
    tone: 'error' | 'info';
  } | null>(null);
  const [shakingPlate, setShakingPlate] = useState<CategoryId | null>(null);
  const [bouncingPlate, setBouncingPlate] = useState<CategoryId | null>(null);

  // Pointer drag state for smooth touch & desktop drag-and-drop
  const [dragState, setDragState] = useState<{
    food: FoodItem;
    x: number;
    y: number;
  } | null>(null);
  const [hoveredPlate, setHoveredPlate] = useState<CategoryId | null>(null);
  const plateRefs = useRef<Record<CategoryId, HTMLButtonElement | null>>({
    'fast-food': null,
    fruits: null,
    vegetables: null,
    nuts: null,
    grains: null,
  });

  // Speak-Along Modal State ("每一次放要跟着读 fast food, fruits, vegetables, nuts, grains.")
  const [speakPrompt, setSpeakPrompt] = useState<PendingSpeakPrompt | null>(null);
  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);

  const finishIfDone = useCallback(
    (
      nextTrayLength: number,
      nextSortingScore: number,
      nextSpeakBonus: number,
      nextFirstTry: number,
      nextAttempts: number,
      nextPlaced: Record<CategoryId, FoodItem[]>
    ) => {
      if (nextTrayLength === 0) {
        audioEngine.playVictoryFanfare();
        window.setTimeout(() => {
          onComplete({
            sortingScore: nextSortingScore,
            speakBonus: nextSpeakBonus,
            firstTryCorrectCount: nextFirstTry,
            totalAttempts: nextAttempts,
            placedByCategory: nextPlaced,
          });
        }, 450);
      }
    },
    [onComplete]
  );

  // Manage Speak-Along Voice + Optional Mic Recognition when speakPrompt opens
  useEffect(() => {
    if (!speakPrompt) return;
    const cat = CATEGORY_MAP[speakPrompt.category];

    // Pronounce the category aloud clearly
    audioEngine.speakEnglish(cat.speakText, 0.88);

    // Unlock button after a short natural listen-and-echo beat (900ms)
    const readyTimer = window.setTimeout(() => {
      setSpeakPrompt((prev) => (prev ? { ...prev, readyToConfirm: true } : null));
    }, 900);

    // Optional live microphone verification
    let recHandle: SpeechRecognitionHandle | null = null;
    if (micCheckEnabled && isSpeechRecognitionSupported()) {
      const micDelay = window.setTimeout(() => {
        setSpeakPrompt((prev) => (prev ? { ...prev, micStatus: 'listening' } : null));
        recHandle = startCategorySpeechCheck(
          cat.speakText,
          (heard) => {
            audioEngine.playSpeakSuccess();
            setSpeakPrompt((prev) =>
              prev ? { ...prev, micStatus: 'matched', heardText: heard, readyToConfirm: true } : null
            );
          },
          (interim) => {
            setSpeakPrompt((prev) => (prev ? { ...prev, heardText: interim } : null));
          },
          () => {
            setSpeakPrompt((prev) =>
              prev && prev.micStatus === 'listening'
                ? { ...prev, micStatus: 'fallback', readyToConfirm: true }
                : prev
            );
          }
        );
        recognitionRef.current = recHandle;
      }, 850);

      return () => {
        window.clearTimeout(readyTimer);
        window.clearTimeout(micDelay);
        recHandle?.stop();
        recognitionRef.current = null;
      };
    }

    return () => {
      window.clearTimeout(readyTimer);
    };
  }, [speakPrompt?.food.id, speakPrompt?.category, micCheckEnabled]);

  const handleConfirmSpeak = useCallback(() => {
    if (!speakPrompt) return;
    recognitionRef.current?.stop();
    recognitionRef.current = null;

    const bonus = speakPrompt.micStatus === 'matched' ? 35 : 20;
    const nextSpeakBonus = speakBonus + bonus;
    setSpeakBonus(nextSpeakBonus);
    audioEngine.playSpeakSuccess();

    const remaining = trayItems.length;
    setSpeakPrompt(null);

    finishIfDone(
      remaining,
      sortingScore,
      nextSpeakBonus,
      firstTryCorrectCount,
      attempts,
      placedByCategory
    );
  }, [
    speakPrompt,
    speakBonus,
    trayItems.length,
    sortingScore,
    firstTryCorrectCount,
    attempts,
    placedByCategory,
    finishIfDone,
  ]);

  // Keyboard shortcut Space/Enter to confirm Speak-Along
  useEffect(() => {
    if (!speakPrompt || !speakPrompt.readyToConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleConfirmSpeak();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [speakPrompt, handleConfirmSpeak]);

  const attemptPlaceFood = useCallback(
    (food: FoodItem, targetCategory: CategoryId) => {
      if (speakPrompt) return;

      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);

      if (food.category === targetCategory) {
        audioEngine.playCorrectPlate();
        setFeedbackBanner(null);

        const wasFirstTry = !wrongIds[food.id];
        const pts = wasFirstTry ? 80 : 45;
        const nextSortingScore = sortingScore + pts;
        const nextFirstTry = firstTryCorrectCount + (wasFirstTry ? 1 : 0);

        const nextTray = trayItems.filter((item) => item.id !== food.id);
        const nextPlaced: Record<CategoryId, FoodItem[]> = {
          ...placedByCategory,
          [targetCategory]: [...placedByCategory[targetCategory], food],
        };

        setSortingScore(nextSortingScore);
        setFirstTryCorrectCount(nextFirstTry);
        setTrayItems(nextTray);
        setPlacedByCategory(nextPlaced);
        setSelectedFoodId(nextTray[0]?.id ?? null);

        setBouncingPlate(targetCategory);
        window.setTimeout(() => setBouncingPlate(null), 350);

        // Trigger mandatory Speak-Along prompt for the placed category!
        setSpeakPrompt({
          food,
          category: targetCategory,
          readyToConfirm: false,
          micStatus: 'idle',
          heardText: '',
        });
      } else {
        audioEngine.playWrongPlate();
        setWrongIds((prev) => ({ ...prev, [food.id]: true }));
        setShakingPlate(targetCategory);
        window.setTimeout(() => setShakingPlate(null), 350);

        const wrongLabel = CATEGORY_MAP[targetCategory].label;
        setFeedbackBanner({
          text: `Not quite! ${food.name} doesn't belong on ${wrongLabel}. Try another plate!`,
          tone: 'error',
        });
      }
    },
    [
      speakPrompt,
      attempts,
      wrongIds,
      sortingScore,
      firstTryCorrectCount,
      trayItems,
      placedByCategory,
    ]
  );

  // Pointer Drag Handling across Prep Tray -> 5 Plates
  const detectHoveredPlate = (clientX: number, clientY: number): CategoryId | null => {
    for (const cat of FOOD_CATEGORIES) {
      const el = plateRefs.current[cat.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return cat.id;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      setDragState((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
      setHoveredPlate(detectHoveredPlate(e.clientX, e.clientY));
    };

    const handleUp = (e: PointerEvent) => {
      const hitPlate = detectHoveredPlate(e.clientX, e.clientY);
      const draggedFood = dragState.food;
      setDragState(null);
      setHoveredPlate(null);

      if (hitPlate) {
        attemptPlaceFood(draggedFood, hitPlate);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragState, attemptPlaceFood]);

  const selectedFood = trayItems.find((f) => f.id === selectedFoodId) ?? null;
  const accuracy =
    attempts > 0
      ? Math.round((slicedFoods.filter((f) => !trayItems.some((t) => t.id === f.id)).length / attempts) * 100)
      : 100;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-4">
      {/* Top HUD */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white border border-amber-200/80 px-5 py-3 shadow-sm">
        <div>
          <p className="text-xs font-medium text-[#7A6356]">
            Step 2 · Sort onto 5 Plates &amp; Read Aloud
          </p>
          <p className="text-sm sm:text-base font-bold text-[#2D221E]">
            Drag a food (or tap food, then tap plate) and repeat the group name!
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs font-medium text-[#7A6356]">Remaining</p>
            <p className="font-mono-tabular text-xl font-bold text-[#2D221E]">
              {trayItems.length}
              <span className="text-xs font-normal text-[#7A6356]"> / {slicedFoods.length}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-[#7A6356]">Accuracy</p>
            <p className="font-mono-tabular text-xl font-bold text-emerald-700">{accuracy}%</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-[#7A6356]">Total Score</p>
            <p className="font-mono-tabular text-xl font-bold text-[#2D221E]">
              {initialScore + sortingScore + speakBonus}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Callout (when mis-sorted) */}
      {feedbackBanner && (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-800 flex items-center justify-between">
          <span>{feedbackBanner.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs underline ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sliced Foods Prep Tray */}
      <div className="mb-6 rounded-3xl bg-[#FBF4E4] border border-amber-200/90 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#2D221E]">
            Sliced Foods Tray
          </h2>
          {selectedFood && (
            <div className="flex items-center gap-2 text-sm text-[#5E4B41]">
              <span>Selected:</span>
              <strong className="text-[#2D221E]">{selectedFood.name}</strong>
              <button
                type="button"
                onClick={() => audioEngine.speakEnglish(selectedFood.name, 0.9)}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-amber-200 px-2.5 py-1 text-xs font-semibold text-[#2D221E] hover:bg-amber-50 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-700" />
                Hear Word
              </button>
            </div>
          )}
        </div>

        {trayItems.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3">
            {trayItems.map((food) => {
              const isSelected = selectedFoodId === food.id;
              const isDraggingThis = dragState?.food.id === food.id;
              return (
                <div
                  key={food.id}
                  onPointerDown={(e) => {
                    if (speakPrompt) return;
                    audioEngine.unlock();
                    setSelectedFoodId(food.id);
                    setDragState({
                      food,
                      x: e.clientX,
                      y: e.clientY,
                    });
                  }}
                  className={`group relative flex flex-col items-center rounded-2xl p-2.5 select-none touch-none transition-all cursor-grab active:cursor-grabbing ${
                    isSelected
                      ? 'bg-white ring-2 ring-amber-500 shadow-md -translate-y-0.5'
                      : 'bg-white/90 border border-amber-200/80 hover:border-amber-400 hover:shadow-sm'
                  } ${isDraggingThis ? 'opacity-40' : 'opacity-100'}`}
                >
                  <FoodIllustration foodId={food.id} size={62} variant="sliced" />
                  <span className="mt-1 text-xs sm:text-sm font-bold text-[#2D221E] text-center leading-tight">
                    {food.name}
                  </span>
                  {showChineseHint && (
                    <span className="text-[11px] text-[#7A6356] leading-tight mt-0.5">
                      {food.zhName}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-sm font-semibold text-emerald-700">
            Every sliced food has been plated!
          </div>
        )}
      </div>

      {/* 5 Ceramic Category Plates */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {FOOD_CATEGORIES.map((cat) => {
          const itemsOnPlate = placedByCategory[cat.id];
          const isHovered = hoveredPlate === cat.id;
          const isBouncing = bouncingPlate === cat.id;
          const isShaking = shakingPlate === cat.id;

          return (
            <button
              key={cat.id}
              ref={(el) => {
                plateRefs.current[cat.id] = el;
              }}
              type="button"
              onClick={() => {
                audioEngine.unlock();
                if (selectedFood) {
                  attemptPlaceFood(selectedFood, cat.id);
                } else {
                  audioEngine.speakEnglish(cat.speakText, 0.88);
                }
              }}
              className={`group relative flex flex-col items-center rounded-3xl p-4 text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isHovered
                  ? 'scale-[1.03] shadow-lg'
                  : selectedFood
                  ? 'hover:-translate-y-1 hover:shadow-md'
                  : ''
              } ${isBouncing ? 'animate-plate-bounce' : ''} ${
                isShaking ? 'animate-gentle-shake' : ''
              }`}
              style={{
                backgroundColor: isHovered ? cat.softBgHex : '#FFFFFF',
                border: `2px solid ${isHovered ? cat.accentHex : cat.borderHex}`,
              }}
            >
              {/* Round Ceramic Plate Graphic */}
              <div
                className="relative flex items-center justify-center w-32 h-32 sm:w-36 sm:h-36 rounded-full shadow-inner transition-transform"
                style={{
                  backgroundColor: cat.plateInnerHex,
                  border: `8px solid ${cat.plateRimHex}`,
                  boxShadow:
                    'inset 0 4px 10px rgba(45,34,30,0.08), 0 6px 14px rgba(45,34,30,0.08)',
                }}
              >
                {/* Inner decorative plate ring */}
                <div
                  className="absolute inset-2 rounded-full border border-dashed pointer-events-none opacity-55"
                  style={{ borderColor: cat.plateRimHex }}
                />

                {itemsOnPlate.length === 0 ? (
                  <span className="text-xs font-medium text-[#7A6356] px-3">
                    Drop {cat.label} here
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-1 p-2">
                    {itemsOnPlate.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col items-center"
                        title={item.name}
                      >
                        <FoodIllustration foodId={item.id} size={44} variant="sliced" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Category Label + Listen Button */}
              <div className="mt-3 flex flex-col items-center">
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-display text-lg font-extrabold whitespace-nowrap"
                    style={{ color: cat.accentHex }}
                  >
                    {cat.label}
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      audioEngine.speakEnglish(cat.speakText, 0.88);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        e.preventDefault();
                        audioEngine.speakEnglish(cat.speakText, 0.88);
                      }
                    }}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-50 text-amber-800 hover:bg-amber-100"
                    title={`Pronounce ${cat.label}`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <span className="text-xs text-[#7A6356]">{cat.phonetic}</span>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#5E4B41]">
                  {showChineseHint && <span>{cat.zhLabel} ·</span>}
                  <span className="font-mono-tabular">{itemsOnPlate.length} plated</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating Drag Ghost */}
      {dragState && (
        <div
          className="fixed top-0 left-0 pointer-events-none z-50 flex flex-col items-center rounded-2xl bg-white/95 border-2 border-amber-500 p-2.5 shadow-xl"
          style={{
            transform: `translate3d(${dragState.x - 42}px, ${dragState.y - 46}px, 0) scale(1.06)`,
          }}
        >
          <FoodIllustration foodId={dragState.food.id} size={64} variant="sliced" />
          <span className="text-xs font-bold text-[#2D221E] whitespace-nowrap">
            {dragState.food.name}
          </span>
        </div>
      )}

      {/* Mandatory Speak-Along Modal on Every Plate Placement */}
      {speakPrompt && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#2D221E]/45 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border-2 border-amber-300 p-6 shadow-2xl text-center">
            <div className="mx-auto mb-3 flex items-center justify-center gap-3">
              <FoodIllustration foodId={speakPrompt.food.id} size={64} variant="sliced" />
              <ArrowRight className="w-5 h-5 text-amber-600" />
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full border-4 text-xs font-bold"
                style={{
                  backgroundColor: CATEGORY_MAP[speakPrompt.category].plateInnerHex,
                  borderColor: CATEGORY_MAP[speakPrompt.category].plateRimHex,
                  color: CATEGORY_MAP[speakPrompt.category].accentHex,
                }}
              >
                Plate
              </div>
            </div>

            <p className="text-sm font-semibold text-emerald-700">
              Great match! {speakPrompt.food.name} is in:
            </p>

            <h3
              className="mt-1 font-display text-4xl font-extrabold tracking-tight"
              style={{ color: CATEGORY_MAP[speakPrompt.category].accentHex }}
            >
              {CATEGORY_MAP[speakPrompt.category].label}
            </h3>
            <p className="mt-1 text-sm text-[#7A6356]">
              {CATEGORY_MAP[speakPrompt.category].phonetic}
              {showChineseHint && ` · ${CATEGORY_MAP[speakPrompt.category].zhLabel}`}
            </p>

            {/* Animated Speaking Prompt Box */}
            <div className="mt-5 rounded-2xl bg-amber-50/90 border border-amber-200 px-4 py-4">
              <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#2D221E]">
                <span>Read Aloud Together:</span>
                <span style={{ color: CATEGORY_MAP[speakPrompt.category].accentHex }}>
                  “{CATEGORY_MAP[speakPrompt.category].label}!”
                </span>
              </div>

              {/* Soundwave bars */}
              <div className="mt-3 flex items-center justify-center gap-1.5 h-6" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className="w-1.5 h-5 rounded-full bg-amber-500 animate-wave-bar"
                    style={{ animationDelay: `${bar * 110}ms` }}
                  />
                ))}
              </div>

              {micCheckEnabled && (
                <div className="mt-2.5 text-xs font-medium text-[#5E4B41] flex items-center justify-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-rose-600" />
                  {speakPrompt.micStatus === 'matched' ? (
                    <span className="text-emerald-700 font-bold">
                      Heard “{speakPrompt.heardText}” (+35 Voice Star!)
                    </span>
                  ) : speakPrompt.micStatus === 'listening' ? (
                    <span>Listening... Say “{CATEGORY_MAP[speakPrompt.category].label}”</span>
                  ) : (
                    <span>Say it aloud, then tap confirm below!</span>
                  )}
                </div>
              )}

              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    audioEngine.speakEnglish(
                      CATEGORY_MAP[speakPrompt.category].speakText,
                      0.85
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-amber-300 px-3 py-1.5 text-xs font-semibold text-[#2D221E] hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Listen Again
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!speakPrompt.readyToConfirm}
              onClick={handleConfirmSpeak}
              className={`mt-5 w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-bold transition-all ${
                speakPrompt.readyToConfirm
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md cursor-pointer'
                  : 'bg-emerald-200 text-emerald-800 cursor-wait'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              {speakPrompt.readyToConfirm
                ? `I Said “${CATEGORY_MAP[speakPrompt.category].label}” Aloud (+${
                    speakPrompt.micStatus === 'matched' ? 35 : 20
                  })`
                : 'Listen First...'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
