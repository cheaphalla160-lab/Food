import React, { useState, useCallback, useEffect } from 'react';
import { Play, RotateCcw, Star, Volume2 } from 'lucide-react';
import {
  CategoryId,
  FOOD_CATEGORIES,
  FoodItem,
  createShuffledFoodDeck,
} from './data/foodData';
import { audioEngine, isSpeechRecognitionSupported } from './utils/audioEngine';
import {
  LeaderboardEntry,
  addLeaderboardEntry,
  clearLeaderboard,
  getLeaderboard,
} from './utils/leaderboard';
import { SlicingStage } from './components/SlicingStage';
import { SortingPlatesStage } from './components/SortingPlatesStage';
import { FoodIllustration } from './components/FoodIllustration';
import {
  LeaderboardModal,
  LeaderboardPanel,
  WordCardsModal,
} from './components/StudyAndLeaderboardModals';

type GamePhase = 'TITLE_MENU' | 'SLICING' | 'SORTING' | 'SUMMARY';

interface RoundSummary {
  slicedCount: number;
  sliceScore: number;
  sortingScore: number;
  speakBonus: number;
  totalScore: number;
  accuracyPercent: number;
  timeUsedSeconds: number;
  maxCombo: number;
  placedByCategory: Record<CategoryId, FoodItem[]>;
}

const CHEF_MASCOT_IMG = '/src/assets/images/chef_mascot_bunny_1796105138132.jpg';
const TROPHY_IMG = '/src/assets/images/golden_chef_trophy_1796105138750.jpg';

const QUICK_NAMES = ['Alex', 'Mia', 'Team A', 'Team B'];

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [studentName, setStudentName] = useState('Alex');
  const [showChineseHint, setShowChineseHint] = useState(true);
  const [micCheckEnabled, setMicCheckEnabled] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);

  const [deck, setDeck] = useState<FoodItem[]>(() => createShuffledFoodDeck());
  const [slicedFoods, setSlicedFoods] = useState<FoodItem[]>([]);
  const [sliceResult, setSliceResult] = useState<{
    sliceScore: number;
    maxCombo: number;
    timeUsedSeconds: number;
  }>({ sliceScore: 0, maxCombo: 0, timeUsedSeconds: 0 });

  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => getLeaderboard());
  const [latestEntryId, setLatestEntryId] = useState<string | null>(null);

  const [showWordCards, setShowWordCards] = useState(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [noSliceRetryNotice, setNoSliceNotice] = useState(false);

  const micSupported = isSpeechRecognitionSupported();

  // Keep audio engine synced with user toggles
  const toggleMusic = () => {
    audioEngine.unlock();
    const next = !musicOn;
    setMusicOn(next);
    audioEngine.setMusicEnabled(next);
  };

  const toggleSfx = () => {
    audioEngine.unlock();
    const next = !sfxOn;
    setSfxOn(next);
    audioEngine.setSfxEnabled(next);
  };

  useEffect(() => {
    return () => {
      audioEngine.stopMusic();
    };
  }, []);

  const startNewGame = useCallback(() => {
    audioEngine.unlock();
    if (musicOn) {
      audioEngine.startMusic();
    }
    setNoSliceNotice(false);
    setDeck(createShuffledFoodDeck());
    setSlicedFoods([]);
    setSummary(null);
    setLatestEntryId(null);
    setPhase('SLICING');
  }, [musicOn]);

  const handleSlicingComplete = useCallback(
    (res: {
      slicedFoods: FoodItem[];
      sliceScore: number;
      maxCombo: number;
      timeUsedSeconds: number;
    }) => {
      if (res.slicedFoods.length === 0) {
        setNoSliceNotice(true);
        setPhase('TITLE_MENU');
        return;
      }
      setSlicedFoods(res.slicedFoods);
      setSliceResult({
        sliceScore: res.sliceScore,
        maxCombo: res.maxCombo,
        timeUsedSeconds: res.timeUsedSeconds,
      });
      setPhase('SORTING');
    },
    []
  );

  const handleSortingComplete = useCallback(
    (res: {
      sortingScore: number;
      speakBonus: number;
      firstTryCorrectCount: number;
      totalAttempts: number;
      placedByCategory: Record<CategoryId, FoodItem[]>;
    }) => {
      const totalScore = sliceResult.sliceScore + res.sortingScore + res.speakBonus;
      const accuracyPercent =
        res.totalAttempts > 0
          ? Math.round((slicedFoods.length / res.totalAttempts) * 100)
          : 100;

      const cleanName = studentName.trim() || 'Guest Chef';
      const { entries, newEntry } = addLeaderboardEntry({
        studentName: cleanName,
        totalScore,
        slicedCount: slicedFoods.length,
        accuracyPercent,
        timeUsedSeconds: sliceResult.timeUsedSeconds,
        speakBonus: res.speakBonus,
      });

      setLeaderboard(entries);
      setLatestEntryId(newEntry.id);
      setSummary({
        slicedCount: slicedFoods.length,
        sliceScore: sliceResult.sliceScore,
        sortingScore: res.sortingScore,
        speakBonus: res.speakBonus,
        totalScore,
        accuracyPercent,
        timeUsedSeconds: sliceResult.timeUsedSeconds,
        maxCombo: sliceResult.maxCombo,
        placedByCategory: res.placedByCategory,
      });
      setPhase('SUMMARY');
    },
    [sliceResult, slicedFoods.length, studentName]
  );

  const handleClearLeaderboard = () => {
    const empty = clearLeaderboard();
    setLeaderboard(empty);
    setLatestEntryId(null);
  };

  const starRating = summary
    ? summary.totalScore >= 1650 && summary.accuracyPercent >= 85
      ? 3
      : summary.totalScore >= 1100
      ? 2
      : 1
    : 3;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF4] text-[#2D221E]">
      {/* Strict 3-Zone Top Header Bar */}
      <header className="sticky top-0 z-30 bg-[#FFFBF4]/95 backdrop-blur-sm border-b border-amber-200/80">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setPhase('TITLE_MENU')}
            className="font-display text-xl font-extrabold tracking-tight text-[#2D221E] whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Sunny Kitchen
          </button>

          {/* Zone 2: 4 Single-line Navigation / Utility Links */}
          <nav
            aria-label="Classroom tools and audio controls"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#5E4B41]"
          >
            <button
              type="button"
              onClick={() => setShowWordCards(true)}
              className="hover:text-[#2D221E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Word Cards
            </button>
            <button
              type="button"
              onClick={() => setShowLeaderboardModal(true)}
              className="hover:text-[#2D221E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Leaderboard
            </button>
            <button
              type="button"
              onClick={toggleMusic}
              className="hover:text-[#2D221E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {musicOn ? 'Music: On' : 'Music: Off'}
            </button>
            <button
              type="button"
              onClick={toggleSfx}
              className="hover:text-[#2D221E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sfxOn ? 'Voice: On' : 'Voice: Off'}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            {phase === 'TITLE_MENU' ? (
              <button
                type="button"
                onClick={startNewGame}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D95D24] px-4 py-2 text-sm font-bold text-white hover:bg-[#C04D18] transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Round
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPhase('TITLE_MENU')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2D221E] px-4 py-2 text-sm font-bold text-white hover:bg-[#44342E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Menu
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {phase === 'TITLE_MENU' && (
          <div className="max-w-7xl mx-auto px-6 py-8 lg:py-10">
            {/* Compact Mobile Tools Strip (visible on small screens) */}
            <div className="flex md:hidden items-center justify-between gap-2 mb-5 pb-3 border-b border-amber-200/70 text-xs font-semibold text-[#5E4B41]">
              <button type="button" onClick={() => setShowWordCards(true)} className="underline">
                Word Cards
              </button>
              <button
                type="button"
                onClick={() => setShowLeaderboardModal(true)}
                className="underline"
              >
                Leaderboard
              </button>
              <button type="button" onClick={toggleMusic} className="underline">
                {musicOn ? 'Music: On' : 'Music: Off'}
              </button>
              <button type="button" onClick={toggleSfx} className="underline">
                {sfxOn ? 'Voice: On' : 'Voice: Off'}
              </button>
            </div>

            {noSliceRetryNotice && (
              <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-300 px-5 py-3 text-sm font-semibold text-amber-900">
                No foods were sliced before the timer ended — press Start 1-Min Slice and swipe across the flying foods!
              </div>
            )}

            {/* 2-Column Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Column: Mission Brief & Classroom Setup */}
              <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl bg-white border border-amber-200/90 p-7 sm:p-9 shadow-sm">
                <div>
                  <p className="text-xs font-semibold text-[#D95D24]">
                    English Food Vocabulary · 5 Groups · 15 Words
                  </p>
                  <h1 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#2D221E] text-balance leading-[1.12]">
                    Slice, Sort &amp; Speak Food Words
                  </h1>
                  <p className="mt-3 text-base text-[#5E4B41] max-w-xl leading-relaxed">
                    Slice 15 delicious foods in 60 seconds, plate them into the 5 food groups, and read each group aloud to climb the class leaderboard.
                  </p>

                  {/* 3 Clear Step Cards */}
                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl bg-[#FFFBF4] border border-amber-200/80 p-4">
                      <p className="font-display text-sm font-extrabold text-[#D95D24]">
                        01. Slice 15 Foods
                      </p>
                      <p className="mt-1 text-xs text-[#5E4B41] leading-relaxed">
                        Swipe or tap 15 foods in 1 minute (3 from each group).
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FFFBF4] border border-amber-200/80 p-4">
                      <p className="font-display text-sm font-extrabold text-[#15803D]">
                        02. Sort onto 5 Plates
                      </p>
                      <p className="mt-1 text-xs text-[#5E4B41] leading-relaxed">
                        Match fast food, fruits, vegetables, nuts, and grains.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FFFBF4] border border-amber-200/80 p-4">
                      <p className="font-display text-sm font-extrabold text-[#B45309]">
                        03. Read Aloud
                      </p>
                      <p className="mt-1 text-xs text-[#5E4B41] leading-relaxed">
                        Speak the group name aloud on every plate you fill!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Student Name & Classroom Settings */}
                <div className="mt-8 pt-6 border-t border-amber-100 space-y-5">
                  <div>
                    <label
                      htmlFor="student-name-input"
                      className="block text-sm font-bold text-[#2D221E] mb-2"
                    >
                      Student Name or Group
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        id="student-name-input"
                        type="text"
                        maxLength={20}
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Enter your name..."
                        className="w-full sm:w-64 rounded-xl border border-amber-300 bg-[#FFFDF9] px-4 py-2.5 text-sm font-semibold text-[#2D221E] focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {QUICK_NAMES.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setStudentName(preset)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              studentName === preset
                                ? 'bg-[#2D221E] text-white'
                                : 'bg-amber-50 text-[#5E4B41] hover:bg-amber-100'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Clean Segmented Classroom Toggles */}
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2 rounded-xl bg-[#FBF4E4] p-1">
                      <button
                        type="button"
                        onClick={() => setShowChineseHint(true)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          showChineseHint
                            ? 'bg-white text-[#2D221E] shadow-xs'
                            : 'text-[#7A6356] hover:text-[#2D221E]'
                        }`}
                      >
                        Bilingual Hints: On
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowChineseHint(false)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          !showChineseHint
                            ? 'bg-white text-[#2D221E] shadow-xs'
                            : 'text-[#7A6356] hover:text-[#2D221E]'
                        }`}
                      >
                        English Only
                      </button>
                    </div>

                    {micSupported && (
                      <div className="flex items-center gap-2 rounded-xl bg-[#FBF4E4] p-1">
                        <button
                          type="button"
                          onClick={() => setMicCheckEnabled(false)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            !micCheckEnabled
                              ? 'bg-white text-[#2D221E] shadow-xs'
                              : 'text-[#7A6356] hover:text-[#2D221E]'
                          }`}
                        >
                          Class Echo Mode
                        </button>
                        <button
                          type="button"
                          onClick={() => setMicCheckEnabled(true)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            micCheckEnabled
                              ? 'bg-white text-[#2D221E] shadow-xs'
                              : 'text-[#7A6356] hover:text-[#2D221E]'
                          }`}
                        >
                          Mic Check Mode
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Primary Start CTA */}
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={startNewGame}
                      className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#D95D24] px-8 py-4 text-lg font-extrabold text-white shadow-md hover:bg-[#C04D18] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      Start 1-Min Slice!
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWordCards(true)}
                      className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-5 py-4 text-sm font-bold text-[#2D221E] hover:bg-amber-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4 text-amber-700" />
                      Preview 15 Words
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Mascot Artwork + Live Top 3 Leaderboard */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                <div className="rounded-3xl bg-[#FBF1DA] border border-amber-200/90 p-5 flex items-center gap-5 shadow-sm">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl overflow-hidden border border-amber-200 bg-[#FFF7E2]">
                    <img
                      src={CHEF_MASCOT_IMG}
                      alt="Chef Bunny mascot holding a wooden spatula"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-lg font-extrabold text-[#2D221E]">
                      Chef Bunny’s Tip
                    </p>
                    <p className="mt-1 text-sm text-[#5E4B41] leading-relaxed">
                      Listen to each word as you slice it, then say the plate name loud and clear!
                    </p>
                  </div>
                </div>

                {/* Clickable 5 Food Categories Preview */}
                <div className="rounded-3xl bg-white border border-amber-200/90 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-base font-extrabold text-[#2D221E]">
                      5 Plates to Practice
                    </h2>
                    <span className="text-xs text-[#7A6356]">Tap to hear</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {FOOD_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          audioEngine.unlock();
                          audioEngine.speakEnglish(cat.speakText, 0.88);
                        }}
                        className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors hover:opacity-90 cursor-pointer"
                        style={{
                          backgroundColor: cat.softBgHex,
                          borderColor: cat.borderHex,
                        }}
                      >
                        <div className="min-w-0">
                          <p
                            className="font-display text-sm font-extrabold truncate"
                            style={{ color: cat.accentHex }}
                          >
                            {cat.label}
                          </p>
                          <p className="text-[11px] text-[#5E4B41]">
                            {cat.phonetic}
                            {showChineseHint && ` · ${cat.zhLabel}`}
                          </p>
                        </div>
                        <Volume2
                          className="w-4 h-4 shrink-0 ml-2"
                          style={{ color: cat.accentHex }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compact Leaderboard Preview */}
                <LeaderboardPanel
                  entries={leaderboard.slice(0, 5)}
                  onClear={handleClearLeaderboard}
                />
              </div>
            </div>
          </div>
        )}

        {phase === 'SLICING' && (
          <SlicingStage
            deck={deck}
            showChineseHint={showChineseHint}
            onComplete={handleSlicingComplete}
          />
        )}

        {phase === 'SORTING' && (
          <SortingPlatesStage
            slicedFoods={slicedFoods}
            initialScore={sliceResult.sliceScore}
            showChineseHint={showChineseHint}
            micCheckEnabled={micCheckEnabled}
            onComplete={handleSortingComplete}
          />
        )}

        {phase === 'SUMMARY' && summary && (
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Score Celebration & 5-Plate Vocabulary Review */}
              <div className="lg:col-span-7 space-y-6">
                <div className="rounded-3xl bg-white border border-amber-200/90 p-6 sm:p-8 shadow-sm">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="w-28 h-28 rounded-2xl overflow-hidden border border-amber-200 shrink-0 bg-[#FFF7E2]">
                      <img
                        src={TROPHY_IMG}
                        alt="Golden culinary trophy award"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-center sm:text-left flex-1">
                      <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-1">
                        {[1, 2, 3].map((idx) => (
                          <Star
                            key={idx}
                            className={`w-6 h-6 ${
                              idx <= starRating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-amber-200'
                            }`}
                          />
                        ))}
                      </div>
                      <h1 className="font-display text-3xl font-extrabold text-[#2D221E]">
                        Well Done, {studentName.trim() || 'Guest Chef'}!
                      </h1>
                      <p className="mt-1 text-sm text-[#5E4B41]">
                        Sliced {summary.slicedCount}/15 foods in {summary.timeUsedSeconds}s · Sorting accuracy {summary.accuracyPercent}%
                      </p>
                    </div>
                    <div className="text-center sm:text-right shrink-0">
                      <p className="text-xs font-semibold text-[#7A6356]">Final Score</p>
                      <p className="font-mono-tabular text-4xl font-extrabold text-[#D95D24]">
                        {summary.totalScore}
                      </p>
                    </div>
                  </div>

                  {/* 4-Column Score Breakdown */}
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-amber-100">
                    <div className="rounded-xl bg-[#FFFBF4] p-3">
                      <p className="text-xs text-[#7A6356]">Slice + Speed</p>
                      <p className="font-mono-tabular text-lg font-bold text-[#2D221E]">
                        {summary.sliceScore}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FFFBF4] p-3">
                      <p className="text-xs text-[#7A6356]">Plate Sorting</p>
                      <p className="font-mono-tabular text-lg font-bold text-[#2D221E]">
                        {summary.sortingScore}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FFFBF4] p-3">
                      <p className="text-xs text-[#7A6356]">Speak-Along</p>
                      <p className="font-mono-tabular text-lg font-bold text-emerald-700">
                        +{summary.speakBonus}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FFFBF4] p-3">
                      <p className="text-xs text-[#7A6356]">Max Combo</p>
                      <p className="font-mono-tabular text-lg font-bold text-[#2D221E]">
                        x{summary.maxCombo}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={startNewGame}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#D95D24] px-6 py-3 text-base font-extrabold text-white hover:bg-[#C04D18] transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Play Again
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhase('TITLE_MENU')}
                      className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-5 py-3 text-sm font-bold text-[#2D221E] hover:bg-amber-50 transition-colors cursor-pointer"
                    >
                      Switch Student
                    </button>
                  </div>
                </div>

                {/* Vocabulary Recap of Sorted Plates */}
                <div className="rounded-3xl bg-white border border-amber-200/90 p-6 shadow-sm">
                  <h2 className="font-display text-lg font-extrabold text-[#2D221E] mb-3">
                    Your Plated Words (Tap Any Word to Listen)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {FOOD_CATEGORIES.map((cat) => {
                      const items = summary.placedByCategory[cat.id];
                      return (
                        <div
                          key={cat.id}
                          className="rounded-2xl border p-3.5"
                          style={{
                            backgroundColor: cat.softBgHex,
                            borderColor: cat.borderHex,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => audioEngine.speakEnglish(cat.speakText, 0.88)}
                            className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold mb-2 cursor-pointer"
                            style={{ color: cat.accentHex }}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {cat.label}
                          </button>
                          <div className="flex flex-wrap gap-2">
                            {items.map((food) => (
                              <button
                                key={food.id}
                                type="button"
                                onClick={() => audioEngine.speakEnglish(food.name, 0.9)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-[#2D221E] border border-amber-100 hover:border-amber-300 cursor-pointer"
                              >
                                <FoodIllustration foodId={food.id} size={24} variant="whole" />
                                <span>{food.name}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Full Live Leaderboard */}
              <div className="lg:col-span-5">
                <LeaderboardPanel
                  entries={leaderboard}
                  highlightId={latestEntryId}
                  onClear={handleClearLeaderboard}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <WordCardsModal
        isOpen={showWordCards}
        showChineseHint={showChineseHint}
        onClose={() => setShowWordCards(false)}
      />
      <LeaderboardModal
        isOpen={showLeaderboardModal}
        entries={leaderboard}
        onClear={handleClearLeaderboard}
        onClose={() => setShowLeaderboardModal(false)}
      />
    </div>
  );
}
