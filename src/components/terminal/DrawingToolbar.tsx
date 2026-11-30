"use client";

import React, { useState } from "react";
import { DrawingToolType } from "@/types/drawings";
import {
  MousePointer,
  Crosshair,
  TrendingUp,
  Minus,
  SlidersHorizontal,
  Square,
  Circle,
  Type,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Columns,
  GitFork,
  ArrowUpCircle,
  ArrowDownCircle,
  MoveVertical,
  MoveHorizontal,
  Paintbrush,
  Ruler,
  Magnet,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Trash2,
} from "lucide-react";

interface DrawingToolbarProps {
  activeTool: DrawingToolType;
  setActiveTool: (tool: DrawingToolType) => void;
  magnetMode: boolean;
  setMagnetMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  drawingsLocked: boolean;
  setDrawingsLocked: (val: boolean | ((prev: boolean) => boolean)) => void;
  drawingsHidden: boolean;
  setDrawingsHidden: (val: boolean | ((prev: boolean) => boolean)) => void;
  onClearDrawings: () => void;
}

export default function DrawingToolbar({
  activeTool,
  setActiveTool,
  magnetMode,
  setMagnetMode,
  drawingsLocked,
  setDrawingsLocked,
  drawingsHidden,
  setDrawingsHidden,
  onClearDrawings,
}: DrawingToolbarProps) {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  const tools: {
    id: DrawingToolType;
    label: string;
    icon: React.ReactNode;
    category: "cursor" | "lines" | "channels" | "fibo" | "shapes" | "text" | "positions" | "measures";
  }[] = [
    { id: "cursor", label: "Cursor", icon: <MousePointer className="w-4 h-4" />, category: "cursor" },
    { id: "crosshair", label: "Crosshair", icon: <Crosshair className="w-4 h-4" />, category: "cursor" },
    { id: "trendline", label: "Trend Line", icon: <TrendingUp className="w-4 h-4" />, category: "lines" },
    { id: "horizontal", label: "Horizontal Line", icon: <Minus className="w-4 h-4" />, category: "lines" },
    { id: "vertical", label: "Vertical Line", icon: <MoveVertical className="w-4 h-4" />, category: "lines" },
    { id: "ray", label: "Ray", icon: <ArrowUpRight className="w-4 h-4" />, category: "lines" },
    { id: "extended_line", label: "Extended Line", icon: <Maximize2 className="w-4 h-4" />, category: "lines" },
    { id: "parallel_channel", label: "Parallel Channel", icon: <Columns className="w-4 h-4" />, category: "channels" },
    { id: "fib_retracement", label: "Fibonacci Retracement", icon: <SlidersHorizontal className="w-4 h-4" />, category: "fibo" },
    { id: "fib_extension", label: "Fibonacci Extension", icon: <GitFork className="w-4 h-4" />, category: "fibo" },
    { id: "rectangle", label: "Rectangle (ICT Zone)", icon: <Square className="w-4 h-4" />, category: "shapes" },
    { id: "circle", label: "Circle", icon: <Circle className="w-4 h-4" />, category: "shapes" },
    { id: "brush", label: "Brush", icon: <Paintbrush className="w-4 h-4" />, category: "shapes" },
    { id: "text", label: "Text Note", icon: <Type className="w-4 h-4" />, category: "text" },
    { id: "arrow", label: "Arrow", icon: <ArrowRight className="w-4 h-4" />, category: "text" },
    { id: "long_position", label: "Long Position (R:R)", icon: <ArrowUpCircle className="w-4 h-4 text-trade-up" />, category: "positions" },
    { id: "short_position", label: "Short Position (R:R)", icon: <ArrowDownCircle className="w-4 h-4 text-trade-down" />, category: "positions" },
    { id: "price_range", label: "Price Range", icon: <MoveVertical className="w-4 h-4" />, category: "measures" },
    { id: "date_range", label: "Date Range", icon: <MoveHorizontal className="w-4 h-4" />, category: "measures" },
    { id: "measure", label: "Measure Tool", icon: <Ruler className="w-4 h-4" />, category: "measures" },
  ];

  return (
    <div className="w-11 bg-[#10141D] border-r border-[#242B38] flex flex-col items-center py-2 select-none shrink-0 z-20">
      {/* Scrollable Tool Icons */}
      <div className="flex-1 w-full flex flex-col items-center gap-1 overflow-y-auto no-scrollbar">
        {tools.map((t) => {
          const isActive = activeTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id)}
              title={t.label}
              className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative group ${
                isActive
                  ? "bg-accent text-white shadow-sm font-bold"
                  : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
              }`}
            >
              {t.icon}
              {/* Tooltip */}
              <div className="absolute left-10 ml-1 px-2 py-1 bg-[#1A202C] text-[#E8EDF5] text-[10px] font-mono rounded shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 border border-[#2D3748]">
                {t.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Utility Divider */}
      <div className="w-6 h-[1px] bg-[#242B38] my-1 shrink-0" />

      {/* Utility Controls: Magnet, Lock, Hide, Remove */}
      <div className="w-full flex flex-col items-center gap-1 shrink-0 pb-1">
        {/* Magnet Mode */}
        <button
          onClick={() => setMagnetMode((prev) => !prev)}
          title={`Magnet Mode (Snap to OHLC): ${magnetMode ? "ON" : "OFF"}`}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative group ${
            magnetMode
              ? "bg-accent/20 text-accent border border-accent/40"
              : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
          }`}
        >
          <Magnet className="w-4 h-4" />
          <div className="absolute left-10 ml-1 px-2 py-1 bg-[#1A202C] text-[#E8EDF5] text-[10px] font-mono rounded shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 border border-[#2D3748]">
            Magnet Mode: {magnetMode ? "ON" : "OFF"}
          </div>
        </button>

        {/* Lock Drawings */}
        <button
          onClick={() => setDrawingsLocked((prev) => !prev)}
          title={drawingsLocked ? "Unlock All Drawings" : "Lock All Drawings"}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative group ${
            drawingsLocked
              ? "bg-trade-warn/20 text-trade-warn border border-trade-warn/40"
              : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
          }`}
        >
          {drawingsLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
          <div className="absolute left-10 ml-1 px-2 py-1 bg-[#1A202C] text-[#E8EDF5] text-[10px] font-mono rounded shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 border border-[#2D3748]">
            {drawingsLocked ? "Drawings Locked" : "Drawings Unlocked"}
          </div>
        </button>

        {/* Hide Drawings */}
        <button
          onClick={() => setDrawingsHidden((prev) => !prev)}
          title={drawingsHidden ? "Show Drawings" : "Hide All Drawings"}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors relative group ${
            drawingsHidden
              ? "bg-slate-700 text-white"
              : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
          }`}
        >
          {drawingsHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <div className="absolute left-10 ml-1 px-2 py-1 bg-[#1A202C] text-[#E8EDF5] text-[10px] font-mono rounded shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 border border-[#2D3748]">
            {drawingsHidden ? "Show Drawings" : "Hide Drawings"}
          </div>
        </button>

        {/* Clear / Delete All Drawings */}
        <button
          onClick={onClearDrawings}
          title="Remove All Drawings"
          className="w-8 h-8 rounded flex items-center justify-center text-[#8B95A7] hover:text-trade-down hover:bg-trade-down/10 transition-colors relative group"
        >
          <Trash2 className="w-4 h-4" />
          <div className="absolute left-10 ml-1 px-2 py-1 bg-[#1A202C] text-[#E8EDF5] text-[10px] font-mono rounded shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 border border-[#2D3748]">
            Remove All Drawings
          </div>
        </button>
      </div>
    </div>
  );
}
