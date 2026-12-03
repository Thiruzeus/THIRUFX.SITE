"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle, PlayCircle, PauseCircle, ChevronLeft, ChevronRight } from "lucide-react";

const COMPLETED_LESSONS_KEY = "thirufx_academy_completed_v1";

interface LessonItem {
  id: number;
  title: string;
  duration: string;
  defaultCompleted: boolean;
  notes: string;
  keyPoints: string[];
}

const LESSONS: LessonItem[] = [
  {
    id: 0,
    title: "1. Institutional Liquidity & Order Flow Mechanics",
    duration: "24:15",
    defaultCompleted: true,
    notes:
      "In this module, we dissect the mechanics behind bank algorithm pricing. When high-volume buy stops reside above the Asian session highs, interbank liquidity providers engineer an expansion into those stops to fill large institutional sell limit orders before reversing price into the discount array.",
    keyPoints: [
      "Identify Asian session range highs/lows prior to London Killzone",
      "Confirm liquidity sweep followed by 1m/5m Market Structure Shift",
      "Avoid chasing breakouts into opposing HTF liquidity pools",
    ],
  },
  {
    id: 1,
    title: "2. Identifying High-Probability Fair Value Gaps (FVG)",
    duration: "32:40",
    defaultCompleted: true,
    notes:
      "A Fair Value Gap forms during an impulsive three-candle displacement where candle 1 high and candle 3 low do not overlap. Validated FVGs aligned with higher-timeframe order flow offer high R:R mitigation entries.",
    keyPoints: [
      "Measure displacement candle body relative to 14-period ATR",
      "Prefer unmitigated FVGs inside premium/discount equilibrium",
      "Track partial vs full FVG consequential encroachment (50%)",
    ],
  },
  {
    id: 2,
    title: "3. Mitigation & Inversion Order Block Theory",
    duration: "28:10",
    defaultCompleted: false,
    notes:
      "Order Blocks represent the last opposing candle before an energetic break of structure. When an order block is violated cleanly with body closes, it flips into an Inversion block acting as continuation support or resistance.",
    keyPoints: [
      "Distinguish valid displacement Order Blocks from consolidation noise",
      "Use Inversion Order Blocks after failed reversal attempts",
      "Invalidate setup immediately on decisive HTF candle body close beyond OB",
    ],
  },
  {
    id: 3,
    title: "4. London Open Sweep Execution Blueprint",
    duration: "38:50",
    defaultCompleted: false,
    notes:
      "Step-by-step execution protocol for the 07:00–10:00 UTC London Open session: mark Asian range, wait for Judas swing sweep, enter on FVG retest, and target opposing session liquidity.",
    keyPoints: [
      "Check Economic Calendar for high-impact GBP/EUR releases",
      "Execute only during active London Killzone window",
      "Scale 50% at 2R and trail behind swing structure",
    ],
  },
  {
    id: 4,
    title: "5. Risk of Ruin & Fixed Fractional Lot Sizing",
    duration: "19:25",
    defaultCompleted: false,
    notes:
      "Position sizing normalizes stop-loss distance across forex, metals, and indices so every trade risks a constant 0.5%–1.0% of account equity regardless of volatility.",
    keyPoints: [
      "Calculate lot size from Stop Loss pip distance & contract multiplier",
      "Cap daily drawdown at 2%–3% to protect prop evaluation buffers",
      "Eliminate revenge sizing after consecutive losses",
    ],
  },
];

export default function DashboardEducationPage() {
  const [activeLesson, setActiveLesson] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedIds, setCompletedIds] = useState<number[]>(() =>
    LESSONS.filter((l) => l.defaultCompleted).map((l) => l.id)
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_LESSONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCompletedIds(parsed.filter((id) => typeof id === "number"));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistCompleted = (next: number[]) => {
    setCompletedIds(next);
    try {
      localStorage.setItem(COMPLETED_LESSONS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const toggleLessonComplete = (id: number) => {
    if (completedIds.includes(id)) {
      persistCompleted(completedIds.filter((x) => x !== id));
    } else {
      persistCompleted([...completedIds, id]);
    }
  };

  const currentLesson = LESSONS[activeLesson] || LESSONS[0];
  const isCurrentCompleted = completedIds.includes(currentLesson.id);
  const completionPct = Math.round((completedIds.length / LESSONS.length) * 100);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Student Academy LMS</h1>
        <p className="text-slate-400">Institutional curriculum, video masterclasses, and execution manuals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Lesson Player */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative rounded overflow-hidden bg-[#080A0F] border border-[#242B38] aspect-video flex flex-col items-center justify-center text-center p-6 space-y-4">
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              aria-label={isPlaying ? "Pause Lesson" : "Play Lesson"}
              className={`w-14 h-14 rounded-full border flex items-center justify-center transition-colors ${
                isPlaying
                  ? "bg-accent border-accent text-white"
                  : "bg-[#151A24] border-[#242B38] text-accent hover:bg-accent hover:text-white"
              }`}
            >
              {isPlaying ? <PauseCircle className="w-7 h-7" /> : <PlayCircle className="w-7 h-7" />}
            </button>

            <div className="space-y-1 max-w-lg">
              <h2 className="text-white font-bold text-sm sm:text-base">
                {currentLesson.title}
              </h2>
              <div className="text-[11px] text-slate-400">
                Duration: {currentLesson.duration} • 1080p HD •{" "}
                <span className={isPlaying ? "text-trade-up font-semibold" : "text-slate-400"}>
                  {isPlaying ? "PLAYING MODULE BRIEFING" : "PAUSED"}
                </span>
              </div>
            </div>

            {isPlaying && (
              <div className="w-full max-w-lg p-3 rounded bg-[#10141D] border border-[#242B38] text-left space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-accent">Interactive Module Briefing</div>
                {currentLesson.keyPoints.map((pt, idx) => (
                  <div key={idx} className="text-[11px] text-slate-300 flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-trade-up shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                disabled={activeLesson === 0}
                onClick={() => {
                  setActiveLesson((idx) => Math.max(0, idx - 1));
                  setIsPlaying(false);
                }}
                className="btn-secondary px-3 py-1.5 text-[11px] disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => toggleLessonComplete(currentLesson.id)}
                className={`px-3 py-1.5 rounded text-[11px] font-bold border transition-colors flex items-center gap-1.5 ${
                  isCurrentCompleted
                    ? "bg-trade-up/15 border-trade-up/40 text-trade-up"
                    : "bg-accent border-accent text-white"
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{isCurrentCompleted ? "Completed" : "Mark Completed"}</span>
              </button>
              <button
                type="button"
                disabled={activeLesson >= LESSONS.length - 1}
                onClick={() => {
                  setActiveLesson((idx) => Math.min(LESSONS.length - 1, idx + 1));
                  setIsPlaying(false);
                }}
                className="btn-secondary px-3 py-1.5 text-[11px] disabled:opacity-40 flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-5 rounded bg-[#10141D] border border-line space-y-2">
            <h3 className="font-bold text-white text-sm">Lesson Study Notes &amp; Key Takeaways</h3>
            <p className="text-slate-400 text-xs leading-relaxed font-sans">
              {currentLesson.notes}
            </p>
          </div>
        </div>

        {/* Modules Playlist */}
        <div className="p-4 rounded bg-[#10141D] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm border-b border-line pb-2">
            Course Syllabus ({completionPct}% Complete)
          </h3>
          <div className="space-y-1.5">
            {LESSONS.map((lesson) => {
              const done = completedIds.includes(lesson.id);
              return (
                <button
                  type="button"
                  key={lesson.id}
                  onClick={() => {
                    setActiveLesson(lesson.id);
                    setIsPlaying(false);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-colors flex items-center justify-between ${
                    activeLesson === lesson.id
                      ? "bg-[#151A24]/60 border-[#242B38] text-white"
                      : "bg-[#080A0F] border-line text-slate-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {done ? (
                      <CheckCircle className="w-4 h-4 text-trade-up shrink-0" />
                    ) : (
                      <PlayCircle className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className="truncate">{lesson.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0 ml-2">{lesson.duration}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
