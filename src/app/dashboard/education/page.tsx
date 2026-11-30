"use client";

import React, { useState } from "react";
import { BookOpen, CheckCircle, PlayCircle, FileText, Award, ChevronRight } from "lucide-react";

export default function DashboardEducationPage() {
  const [activeLesson, setActiveLesson] = useState(0);

  const lessons = [
    { id: 0, title: "1. Institutional Liquidity & Order Flow Mechanics", duration: "24:15", completed: true },
    { id: 1, title: "2. Identifying High-Probability Fair Value Gaps (FVG)", duration: "32:40", completed: true },
    { id: 2, title: "3. Mitigation & Inversion Order Block Theory", duration: "28:10", completed: false },
    { id: 3, title: "4. London Open Sweep Execution Blueprint", duration: "38:50", completed: false },
    { id: 4, title: "5. Risk of Ruin & Fixed Fractional Lot Sizing", duration: "19:25", completed: false },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Student Academy LMS</h1>
        <p className="text-slate-400">Institutional curriculum, video masterclasses, and execution manuals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Lesson Player */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative rounded overflow-hidden bg-[#080A0F] border border-[#242B38] aspect-video flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent cursor-pointer hover:bg-accent hover:text-white transition-colors">
              <PlayCircle className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-white font-bold text-sm sm:text-base">
                {lessons[activeLesson].title}
              </h2>
              <span className="text-[11px] text-slate-400">
                Duration: {lessons[activeLesson].duration} • 1080p HD
              </span>
            </div>
          </div>

          <div className="p-5 rounded bg-[#10141D] border border-line space-y-2">
            <h3 className="font-bold text-white text-sm">Lesson Study Notes & Key Takeaways</h3>
            <p className="text-slate-400 text-xs leading-relaxed font-sans">
              In this module, we dissect the mechanics behind bank algorithm pricing. When high-volume buy stops reside above the Asian session highs, interbank liquidity providers engineer an expansion into those stops to fill large institutional sell limit orders before reversing price into the discount array.
            </p>
          </div>
        </div>

        {/* Modules Playlist */}
        <div className="p-4 rounded bg-[#10141D] border border-line space-y-3">
          <h3 className="font-bold text-white text-sm border-b border-line pb-2">
            Course Syllabus (40% Complete)
          </h3>
          <div className="space-y-1.5">
            {lessons.map((lesson) => (
              <div
                key={lesson.id}
                onClick={() => setActiveLesson(lesson.id)}
                className={`p-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between ${
                  activeLesson === lesson.id
                    ? "bg-[#151A24]/60 border-[#242B38] text-white"
                    : "bg-[#080A0F] border-line text-slate-400 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  {lesson.completed ? (
                    <CheckCircle className="w-4 h-4 text-trade-up shrink-0" />
                  ) : (
                    <PlayCircle className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className="truncate max-w-[180px]">{lesson.title}</span>
                </div>
                <span className="text-[10px] text-slate-500">{lesson.duration}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
