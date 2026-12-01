import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import { FoodItem, CATEGORY_MAP } from '../data/foodData';
import { FoodIllustration } from './FoodIllustration';
import { audioEngine } from '../utils/audioEngine';

interface SlicingStageProps {
  deck: FoodItem[];
  showChineseHint: boolean;
  onComplete: (result: {
    slicedFoods: FoodItem[];
    sliceScore: number;
    maxCombo: number;
    timeUsedSeconds: number;
  }) => void;
}

interface ActiveFood {
  uid: string;
  food: FoodItem;
  x: number; // px from left
  y: number; // px from top
  vx: number; // px/s
  vy: number; // px/s
  rotation: number; // deg
  vRot: number; // deg/s
  radius: number;
}

interface SlicedHalf {
  uid: string;
  food: FoodItem;
  side: 'left' | 'right';
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  opacity: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingCallout {
  id: string;
  x: number;
  y: number;
  word: string;
  pointsText: string;
  color: string;
  createdAt: number;
}

interface BladePoint {
  x: number;
  y: number;
  time: number;
}

const ROUND_DURATION_SECONDS = 60;
const KITCHEN_BG_PATH = '/src/assets/images/sunny_kitchen_backdrop_1796105136396.jpg';

export const SlicingStage: React.FC<SlicingStageProps> = ({
  deck,
  showChineseHint,
  onComplete,
}) => {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION_SECONDS);
  const [slicedCount, setSlicedCount] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lastSlicedWord, setLastSlicedWord] = useState<FoodItem | null>(null);
  const [phaseBanner, setPhaseBanner] = useState<string | null>(null);

  // Renderable snapshots synced from physics loop
  const [renderFoods, setRenderFoods] = useState<ActiveFood[]>([]);
  const [renderHalves, setRenderHalves] = useState<SlicedHalf[]>([]);
  const [callouts, setCallouts] = useState<FloatingCallout[]>([]);

  // Mutable physics state inside refs for smooth 60fps loop
  const activeFoodsRef = useRef<ActiveFood[]>([]);
  const halvesRef = useRef<SlicedHalf[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const bladeRef = useRef<BladePoint[]>([]);
  const isPointerDownRef = useRef(false);

  const pendingQueueRef = useRef<FoodItem[]>([...deck]);
  const slicedSetRef = useRef<FoodItem[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const lastSliceTimeRef = useRef(0);
  const timeLeftRef = useRef(ROUND_DURATION_SECONDS);
  const finishedRef = useRef(false);
  const lastSpawnTimeRef = useRef(0);
  const uidCounterRef = useRef(0);

  const finishStage = useCallback(
    (reason: 'all-sliced' | 'time-up') => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const sliced = [...slicedSetRef.current];
      const remainingSeconds = Math.max(0, timeLeftRef.current);
      const timeUsed = Math.max(1, ROUND_DURATION_SECONDS - remainingSeconds);
      // Time bonus if all 15 sliced before 60s ends
      const timeBonus = reason === 'all-sliced' ? remainingSeconds * 10 : 0;
      const finalSliceScore = scoreRef.current + timeBonus;

      if (reason === 'all-sliced') {
        setPhaseBanner(`All 15 Sliced! +${timeBonus} Speed Bonus`);
      } else {
        setPhaseBanner(`Time's Up! ${sliced.length} Foods Ready to Plate`);
      }

      audioEngine.playSpeakSuccess();

      window.setTimeout(() => {
        onComplete({
          slicedFoods: sliced,
          sliceScore: finalSliceScore,
          maxCombo: maxComboRef.current,
          timeUsedSeconds: timeUsed,
        });
      }, 1350);
    },
    [onComplete]
  );

  // Countdown timer (1s)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (finishedRef.current) return;
      timeLeftRef.current = Math.max(0, timeLeftRef.current - 1);
      setTimeLeft(timeLeftRef.current);

      if (timeLeftRef.current <= 0) {
        finishStage('time-up');
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [finishStage]);

  const sliceFood = useCallback(
    (targetUid: string) => {
      if (finishedRef.current) return;
      const idx = activeFoodsRef.current.findIndex((f) => f.uid === targetUid);
      if (idx === -1) return;

      const [hit] = activeFoodsRef.current.splice(idx, 1);
      const now = performance.now();

      if (now - lastSliceTimeRef.current < 1600) {
        comboRef.current += 1;
      } else {
        comboRef.current = 1;
      }
      lastSliceTimeRef.current = now;
      if (comboRef.current > maxComboRef.current) {
        maxComboRef.current = comboRef.current;
      }

      const comboBonus = comboRef.current > 1 ? (comboRef.current - 1) * 15 : 0;
      const points = 60 + comboBonus;
      scoreRef.current += points;

      slicedSetRef.current.push(hit.food);
      setSlicedCount(slicedSetRef.current.length);
      setScore(scoreRef.current);
      setCombo(comboRef.current);
      setLastSlicedWord(hit.food);

      // Audio & Speech
      audioEngine.playSliceWhoosh(comboRef.current);
      audioEngine.speakEnglish(hit.food.name, 0.96);

      // Spawn left and right halves flying apart
      halvesRef.current.push(
        {
          uid: `${hit.uid}-L`,
          food: hit.food,
          side: 'left',
          x: hit.x - 10,
          y: hit.y,
          vx: hit.vx - 140,
          vy: Math.min(hit.vy, -80) - 70,
          rotation: hit.rotation - 8,
          vRot: -190,
          opacity: 1,
        },
        {
          uid: `${hit.uid}-R`,
          food: hit.food,
          side: 'right',
          x: hit.x + 10,
          y: hit.y,
          vx: hit.vx + 140,
          vy: Math.min(hit.vy, -80) - 70,
          rotation: hit.rotation + 8,
          vRot: 190,
          opacity: 1,
        }
      );

      // Juice / crumb particles
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
        const speed = 110 + Math.random() * 210;
        particlesRef.current.push({
          x: hit.x,
          y: hit.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          size: 4 + Math.random() * 6,
          color: i % 2 === 0 ? hit.food.particleColor : hit.food.secondaryColor,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.25,
        });
      }

      // Floating word + score popup
      const calloutId = `c-${hit.uid}-${now}`;
      const catColor = CATEGORY_MAP[hit.food.category].accentHex;
      setCallouts((prev) => [
        ...prev.slice(-6),
        {
          id: calloutId,
          x: hit.x,
          y: hit.y,
          word: hit.food.name,
          pointsText: comboRef.current > 1 ? `+${points} (x${comboRef.current})` : `+${points}`,
          color: catColor,
          createdAt: now,
        },
      ]);

      // Check completion of all 15 items
      if (slicedSetRef.current.length >= deck.length) {
        finishStage('all-sliced');
      }
    },
    [deck.length, finishStage]
  );

  // Main physics + trail canvas animation loop
  useEffect(() => {
    let rafId = 0;
    let prevTime = performance.now();

    const spawnBatch = (width: number, height: number) => {
      if (finishedRef.current) return;
      if (pendingQueueRef.current.length === 0) return;

      // Spawn 1 or 2 foods depending on remaining queue & time
      const batchSize =
        pendingQueueRef.current.length > 6 && activeFoodsRef.current.length < 2 ? 2 : 1;

      for (let i = 0; i < batchSize; i++) {
        const food = pendingQueueRef.current.shift();
        if (!food) break;

        uidCounterRef.current += 1;
        const safeMargin = Math.min(130, width * 0.16);
        const spawnX = safeMargin + Math.random() * Math.max(80, width - safeMargin * 2);
        const spawnY = height + 40;

        // Target peak around 18%-38% from top of stage
        const gravity = 640;
        const targetPeakY = height * (0.16 + Math.random() * 0.22);
        const riseDist = Math.max(180, spawnY - targetPeakY);
        const vy = -Math.sqrt(2 * gravity * riseDist);

        // Aim gently toward center horizontally so items stay comfortably inside the board
        const centerOffset = width * 0.5 - spawnX;
        const vx = centerOffset * (0.35 + Math.random() * 0.35) + (Math.random() - 0.5) * 90;

        activeFoodsRef.current.push({
          uid: `food-${food.id}-${uidCounterRef.current}`,
          food,
          x: spawnX,
          y: spawnY,
          vx,
          vy,
          rotation: (Math.random() - 0.5) * 24,
          vRot: (Math.random() - 0.5) * 85,
          radius: 56,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - prevTime) / 1000);
      prevTime = now;

      const arena = arenaRef.current;
      const canvas = trailCanvasRef.current;
      if (arena && canvas) {
        const rect = arena.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        if (canvas.width !== Math.floor(width) || canvas.height !== Math.floor(height)) {
          canvas.width = Math.floor(width);
          canvas.height = Math.floor(height);
        }

        // Spawn pace: every ~1.75s (faster if queue is full, gentle if items already airborne)
        const spawnInterval = timeLeftRef.current < 20 ? 1150 : 1650;
        if (
          !finishedRef.current &&
          pendingQueueRef.current.length > 0 &&
          activeFoodsRef.current.length < 4 &&
          now - lastSpawnTimeRef.current > spawnInterval
        ) {
          lastSpawnTimeRef.current = now;
          spawnBatch(width, height);
        }

        const gravity = 640;

        // Update active foods; if missed, push back to pending queue so student can slice all 15!
        const nextActive: ActiveFood[] = [];
        for (const item of activeFoodsRef.current) {
          item.x += item.vx * dt;
          item.y += item.vy * dt;
          item.vy += gravity * dt;
          item.rotation += item.vRot * dt;

          // Gentle wall bounce
          if (item.x < 56) {
            item.x = 56;
            item.vx = Math.abs(item.vx);
          } else if (item.x > width - 56) {
            item.x = width - 56;
            item.vx = -Math.abs(item.vx);
          }

          if (item.y > height + 90 && item.vy > 0) {
            // Missed — re-queue so all 15 remain achievable in the 1-minute window
            if (!finishedRef.current) {
              pendingQueueRef.current.push(item.food);
            }
          } else {
            nextActive.push(item);
          }
        }
        activeFoodsRef.current = nextActive;

        // Update sliced halves
        const nextHalves: SlicedHalf[] = [];
        for (const half of halvesRef.current) {
          half.x += half.vx * dt;
          half.y += half.vy * dt;
          half.vy += gravity * 1.15 * dt;
          half.rotation += half.vRot * dt;
          half.opacity = Math.max(0, half.opacity - dt * 0.85);
          if (half.y < height + 120 && half.opacity > 0.02) {
            nextHalves.push(half);
          }
        }
        halvesRef.current = nextHalves;

        // Update particles & blade trail on 2D canvas
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw particles
          const nextParticles: Particle[] = [];
          for (const p of particlesRef.current) {
            p.life += dt;
            if (p.life < p.maxLife) {
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              p.vy += 480 * dt;
              const alpha = 1 - p.life / p.maxLife;
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              nextParticles.push(p);
            }
          }
          particlesRef.current = nextParticles;

          // Prune old blade points (> 170ms)
          bladeRef.current = bladeRef.current.filter((pt) => now - pt.time < 170);

          // Draw chef knife trail
          if (bladeRef.current.length > 1) {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            for (let i = 1; i < bladeRef.current.length; i++) {
              const p0 = bladeRef.current[i - 1];
              const p1 = bladeRef.current[i];
              const progress = i / bladeRef.current.length;
              ctx.strokeStyle = `rgba(255, 251, 235, ${0.2 + progress * 0.75})`;
              ctx.lineWidth = 3 + progress * 9;
              ctx.shadowColor = '#F59E0B';
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }
            ctx.restore();
          }
        }

        // Sync snapshots for React SVG nodes
        setRenderFoods(activeFoodsRef.current.map((f) => ({ ...f })));
        setRenderHalves(halvesRef.current.map((h) => ({ ...h })));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // Spawn first item quickly (~400ms) so stage feels alive immediately
    lastSpawnTimeRef.current = performance.now() - 1350;
    rafId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Expire floating callouts cleanly
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = performance.now();
      setCallouts((prev) => prev.filter((c) => now - c.createdAt < 1100));
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  const checkBladeHits = (x: number, y: number, prevX?: number, prevY?: number) => {
    const hits: string[] = [];
    for (const item of activeFoodsRef.current) {
      const r = item.radius;
      const dx = x - item.x;
      const dy = y - item.y;
      if (dx * dx + dy * dy <= r * r) {
        hits.push(item.uid);
        continue;
      }
      // Segment distance check so fast swipes never tunnel through an item
      if (prevX !== undefined && prevY !== undefined) {
        const segDx = x - prevX;
        const segDy = y - prevY;
        const lenSq = segDx * segDx + segDy * segDy;
        if (lenSq > 0) {
          const t = Math.max(
            0,
            Math.min(1, ((item.x - prevX) * segDx + (item.y - prevY) * segDy) / lenSq)
          );
          const projX = prevX + t * segDx;
          const projY = prevY + t * segDy;
          const distSq = (item.x - projX) ** 2 + (item.y - projY) ** 2;
          if (distSq <= r * r) {
            hits.push(item.uid);
          }
        }
      }
    }
    hits.forEach((uid) => sliceFood(uid));
  };

  const getRelativeCoords = (clientX: number, clientY: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    audioEngine.unlock();
    isPointerDownRef.current = true;
    const { x, y } = getRelativeCoords(e.clientX, e.clientY);
    bladeRef.current = [{ x, y, time: performance.now() }];
    checkBladeHits(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;
    const { x, y } = getRelativeCoords(e.clientX, e.clientY);
    const prev = bladeRef.current[bladeRef.current.length - 1];
    bladeRef.current.push({ x, y, time: performance.now() });
    checkBladeHits(x, y, prev?.x, prev?.y);
  };

  const handlePointerUp = () => {
    isPointerDownRef.current = false;
  };

  const formattedTime = `00:${String(timeLeft).padStart(2, '0')}`;
  const isLowTime = timeLeft <= 10;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-4">
      {/* Compact Top HUD */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/95 border border-amber-200/80 px-5 py-3 shadow-sm">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs font-medium text-[#7A6356]">Step 1 · Slice 15 Foods</p>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-tabular text-2xl font-bold text-[#2D221E]">
                {slicedCount}
              </span>
              <span className="font-mono-tabular text-sm font-medium text-[#7A6356]">
                / {deck.length} sliced
              </span>
            </div>
          </div>

          <div className="h-8 w-px bg-amber-200/70 hidden sm:block" />

          <div className="hidden sm:block w-44">
            <div className="flex justify-between text-xs text-[#7A6356] mb-1">
              <span>Prep Progress</span>
              <span className="font-mono-tabular">{Math.round((slicedCount / deck.length) * 100)}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-amber-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${slicedCount / deck.length})` }}
              />
            </div>
          </div>
        </div>

        {/* Last Sliced Word Reinforcement */}
        <div className="flex items-center gap-3">
          {lastSlicedWord ? (
            <button
              type="button"
              onClick={() => audioEngine.speakEnglish(lastSlicedWord.name, 0.9)}
              className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-1.5 text-left hover:bg-amber-100 transition-colors cursor-pointer"
              title="Hear word again"
            >
              <Volume2 className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="text-sm font-bold text-[#2D221E] whitespace-nowrap">
                {lastSlicedWord.name}
              </span>
              <span className="text-xs text-[#7A6356] whitespace-nowrap hidden md:inline">
                {lastSlicedWord.phonetic}
              </span>
              {showChineseHint && (
                <span className="text-xs text-amber-800 whitespace-nowrap">
                  · {lastSlicedWord.zhName}
                </span>
              )}
            </button>
          ) : (
            <span className="text-xs font-medium text-[#7A6356]">
              Swipe across or tap flying foods to slice!
            </span>
          )}
        </div>

        {/* Timer & Score */}
        <div className="flex items-center gap-5">
          <div className="text-right">
            <p className="text-xs font-medium text-[#7A6356]">Score</p>
            <p className="font-mono-tabular text-xl font-bold text-[#2D221E]">
              {score}
              {combo > 1 && (
                <span className="ml-1.5 text-xs font-semibold text-orange-600">
                  x{combo}
                </span>
              )}
            </p>
          </div>
          <div
            className={`rounded-xl px-3.5 py-1.5 border ${
              isLowTime
                ? 'bg-red-50 border-red-300 text-red-700'
                : 'bg-amber-50 border-amber-200 text-[#2D221E]'
            }`}
          >
            <p className="text-[11px] font-medium leading-tight opacity-80">Time</p>
            <p className="font-mono-tabular text-xl font-bold leading-tight">{formattedTime}</p>
          </div>
        </div>
      </div>

      {/* Main Interactive Slicing Canvas Arena */}
      <div
        ref={arenaRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full h-[540px] sm:h-[580px] rounded-3xl overflow-hidden border-2 border-amber-300/80 shadow-md select-none touch-none cursor-crosshair bg-[#FDECC8]"
      >
        {/* Illustrated Kitchen Backdrop */}
        <img
          src={KITCHEN_BG_PATH}
          alt="Sunny wooden kitchen cutting board stage"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
        {/* Soft warm scrim for high food contrast */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(255,251,240,0.38) 0%, rgba(45,34,30,0.18) 100%)',
          }}
        />

        {/* Instruction Watermark Ribbon (clean, functional, top-center) */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div className="rounded-xl bg-white/88 backdrop-blur-sm border border-amber-200 px-4 py-1.5 shadow-sm text-xs sm:text-sm font-semibold text-[#3B2820] whitespace-nowrap">
            Drag to Slice or Tap Any Flying Food!
          </div>
        </div>

        {/* Sliced Halves Layer */}
        {renderHalves.map((half) => (
          <div
            key={half.uid}
            className="absolute top-0 left-0 pointer-events-none will-change-transform"
            style={{
              transform: `translate3d(${half.x - 48}px, ${half.y - 48}px, 0) rotate(${half.rotation}deg)`,
              opacity: half.opacity,
            }}
          >
            <FoodIllustration foodId={half.food.id} size={96} variant={half.side} />
          </div>
        ))}

        {/* Whole Flying Foods Layer */}
        {renderFoods.map((item) => (
          <div
            key={item.uid}
            onPointerDown={(e) => {
              e.stopPropagation();
              audioEngine.unlock();
              sliceFood(item.uid);
            }}
            className="absolute top-0 left-0 will-change-transform flex flex-col items-center pointer-events-auto cursor-pointer"
            style={{
              transform: `translate3d(${item.x - 54}px, ${item.y - 54}px, 0)`,
            }}
          >
            <div
              className="drop-shadow-[0_8px_10px_rgba(45,34,30,0.22)] transition-transform active:scale-95"
              style={{ transform: `rotate(${item.rotation}deg)` }}
            >
              <FoodIllustration foodId={item.food.id} size={104} variant="whole" />
            </div>
            <span className="mt-0.5 rounded-lg bg-white/95 border border-amber-200 px-2.5 py-0.5 text-sm font-bold text-[#2D221E] shadow-sm whitespace-nowrap">
              {item.food.name}
            </span>
          </div>
        ))}

        {/* Floating Word & Score Callouts */}
        {callouts.map((c) => (
          <div
            key={c.id}
            className="absolute top-0 left-0 pointer-events-none z-20 flex flex-col items-center"
            style={{
              transform: `translate3d(${c.x - 60}px, ${c.y - 72}px, 0)`,
            }}
          >
            <span
              className="rounded-xl bg-white/95 px-3 py-1 text-base font-extrabold shadow-md border border-amber-200 whitespace-nowrap"
              style={{ color: c.color }}
            >
              {c.word}!
            </span>
            <span className="mt-0.5 text-xs font-extrabold text-amber-900 bg-amber-200/95 rounded-md px-2 py-0.5 whitespace-nowrap">
              {c.pointsText}
            </span>
          </div>
        ))}

        {/* Blade & Juice Particle Overlay Canvas */}
        <canvas
          ref={trailCanvasRef}
          className="absolute inset-0 pointer-events-none z-10"
        />

        {/* Transition Banner */}
        {phaseBanner && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#2D221E]/35 backdrop-blur-[2px]">
            <div className="rounded-2xl bg-white border-2 border-amber-300 px-8 py-6 text-center shadow-xl max-w-md mx-4">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#2D221E]">
                {phaseBanner}
              </h3>
              <p className="mt-1 text-sm text-[#7A6356]">
                Next: Sort your foods onto the 5 plates &amp; speak aloud!
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
