"use client";

import React, { useState, useCallback, useRef } from "react";
import { IChartApi } from "lightweight-charts";
import { DrawingObject, DrawingPoint, DrawingToolType } from "@/types/drawings";
import { CandleData, TIMEFRAME_SECONDS_MAP } from "@/services/market-data-service";
import { Lock, Unlock, Trash2, EyeOff, Eye, Edit3, Check, X } from "lucide-react";

interface ChartDrawingLayerProps {
  chartRef: React.MutableRefObject<IChartApi | null>;
  mainSeriesRef: React.MutableRefObject<any>;
  containerRef: React.MutableRefObject<HTMLDivElement | null>;
  candles: CandleData[];
  timeframe: string;
  digits: number;
  activeTool: DrawingToolType;
  magnetMode: boolean;
  drawingsLocked: boolean;
  drawingsHidden: boolean;
  drawings: DrawingObject[];
  onCommitDrawings: (next: DrawingObject[]) => void;
  onToolComplete?: () => void;
  clearSelectionTick?: number;
}

type DragState =
  | {
      kind: "move";
      drawingId: string;
      startX: number;
      startY: number;
      origDrawing: DrawingObject;
    }
  | {
      kind: "handle";
      drawingId: string;
      handleKey: "p0" | "p1" | "channel" | "sl" | "tp";
      origDrawing: DrawingObject;
    };

export default function ChartDrawingLayer({
  chartRef,
  mainSeriesRef,
  containerRef,
  candles,
  timeframe,
  digits,
  activeTool,
  magnetMode,
  drawingsLocked,
  drawingsHidden,
  drawings,
  onCommitDrawings,
  onToolComplete,
  clearSelectionTick,
}: ChartDrawingLayerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftPoints, setDraftPoints] = useState<DrawingPoint[]>([]);
  const [hoverPoint, setHoverPoint] = useState<DrawingPoint | null>(null);
  const [isBrushing, setIsBrushing] = useState(false);
  const [brushPoints, setBrushPoints] = useState<DrawingPoint[]>([]);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [dragPreview, setDragPreview] = useState<DrawingObject | null>(null);

  // Inline text annotation editor (no window.prompt)
  const [textModalPoint, setTextModalPoint] = useState<DrawingPoint | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [textInputVal, setTextInputVal] = useState("Key Level");

  const didDragRef = useRef(false);
  const intervalSec = TIMEFRAME_SECONDS_MAP[timeframe] || 900;

  // Convert pixel (x, y) -> (timeSec, price) with fallback interpolation when outside bars
  const coordsToPoint = useCallback(
    (x: number, y: number, applyMagnet = false): DrawingPoint | null => {
      if (!chartRef.current || !mainSeriesRef.current) return null;
      const price = mainSeriesRef.current.coordinateToPrice(y);
      if (price === null || !Number.isFinite(price)) return null;

      let timeCoord = chartRef.current.timeScale().coordinateToTime(x);
      let timeSec: number | null = timeCoord !== null ? Number(timeCoord) : null;

      if (timeSec === null && candles.length >= 1) {
        if (candles.length === 1) {
          timeSec = candles[0].time;
        } else {
          // Fallback linear mapping via logical index
          const logical = chartRef.current.timeScale().coordinateToLogical(x);
          if (logical !== null) {
            const lastIdx = candles.length - 1;
            const idx = Math.round(logical);
            if (idx >= 0 && idx <= lastIdx) {
              timeSec = candles[idx].time;
            } else if (idx > lastIdx) {
              timeSec = candles[lastIdx].time + (idx - lastIdx) * intervalSec;
            } else {
              timeSec = candles[0].time + idx * intervalSec;
            }
          }
        }
      }

      if (timeSec === null || !Number.isFinite(timeSec)) return null;

      if (applyMagnet && magnetMode && candles.length > 0) {
        let closest = candles[0];
        let minDiff = Math.abs(closest.time - timeSec);
        for (const c of candles) {
          const d = Math.abs(c.time - timeSec);
          if (d < minDiff) {
            minDiff = d;
            closest = c;
          }
        }
        if (minDiff <= intervalSec * 2) {
          const ohlc = [closest.open, closest.high, closest.low, closest.close];
          let bestPrice = ohlc[0];
          let minP = Math.abs(bestPrice - price);
          for (const p of ohlc) {
            const dp = Math.abs(p - price);
            if (dp < minP) {
              minP = dp;
              bestPrice = p;
            }
          }
          return { time: closest.time, price: bestPrice };
        }
      }

      return { time: timeSec, price };
    },
    [chartRef, mainSeriesRef, candles, intervalSec, magnetMode]
  );

  // Convert (timeSec, price) -> pixel {x, y} with cross-timeframe interpolation
  const pointToCoords = useCallback(
    (pt: DrawingPoint): { x: number; y: number } | null => {
      if (!chartRef.current || !mainSeriesRef.current) return null;
      const y = mainSeriesRef.current.priceToCoordinate(pt.price);
      if (y === null || !Number.isFinite(y)) return null;

      let x = chartRef.current.timeScale().timeToCoordinate(pt.time as any);

      // Cross-timeframe fallback: find nearest bar or interpolate logical coordinate
      if (x === null && candles.length >= 2) {
        const ts = chartRef.current.timeScale();
        const first = candles[0];
        const last = candles[candles.length - 1];

        if (pt.time <= first.time) {
          const firstX = ts.timeToCoordinate(first.time as any);
          const secondX = ts.timeToCoordinate(candles[1].time as any);
          if (firstX !== null && secondX !== null) {
            const pxPerSec = (secondX - firstX) / Math.max(1, candles[1].time - first.time);
            x = (firstX + (pt.time - first.time) * pxPerSec) as any;
          }
        } else if (pt.time >= last.time) {
          const prev = candles[candles.length - 2];
          const prevX = ts.timeToCoordinate(prev.time as any);
          const lastX = ts.timeToCoordinate(last.time as any);
          if (prevX !== null && lastX !== null) {
            const pxPerSec = (lastX - prevX) / Math.max(1, last.time - prev.time);
            x = (lastX + (pt.time - last.time) * pxPerSec) as any;
          }
        } else {
          // Binary search surrounding candles
          let lo = 0;
          let hi = candles.length - 1;
          while (lo < hi - 1) {
            const mid = (lo + hi) >> 1;
            if (candles[mid].time <= pt.time) lo = mid;
            else hi = mid;
          }
          const c1 = candles[lo];
          const c2 = candles[hi];
          const x1 = ts.timeToCoordinate(c1.time as any);
          const x2 = ts.timeToCoordinate(c2.time as any);
          if (x1 !== null && x2 !== null && c2.time !== c1.time) {
            const frac = (pt.time - c1.time) / (c2.time - c1.time);
            x = (x1 + frac * (x2 - x1)) as any;
          }
        }
      }

      if (x === null || !Number.isFinite(x)) return null;
      return { x: Number(x), y: Number(y) };
    },
    [chartRef, mainSeriesRef, candles]
  );

  const isDrawingMode = activeTool !== "cursor" && activeTool !== "crosshair";
  const isDrawingModeRef = useRef(isDrawingMode);
  isDrawingModeRef.current = isDrawingMode;
  const shapeInteractiveClass = isDrawingMode
    ? "pointer-events-none"
    : "cursor-move pointer-events-auto";

  const getRelativeXY = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  // Start dragging a drawing or handle
  const startDrag = (
    e: React.MouseEvent,
    drawing: DrawingObject,
    kind: "move" | "handle",
    handleKey?: "p0" | "p1" | "channel" | "sl" | "tp"
  ) => {
    if (isDrawingMode) return;
    e.stopPropagation();
    setSelectedId(drawing.id);
    if (drawingsLocked || drawing.locked) return;
    const rel = getRelativeXY(e.clientX, e.clientY);
    if (!rel) return;

    didDragRef.current = false;
    setDragPreview(drawing);
    if (kind === "move") {
      setDragState({
        kind: "move",
        drawingId: drawing.id,
        startX: rel.x,
        startY: rel.y,
        origDrawing: drawing,
      });
    } else if (handleKey) {
      setDragState({
        kind: "handle",
        drawingId: drawing.id,
        handleKey,
        origDrawing: drawing,
      });
    }
  };

  const handleSvgMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (drawingsLocked) return;
    const rel = getRelativeXY(e.clientX, e.clientY);
    if (!rel) return;

    if (activeTool === "brush") {
      const pt = coordsToPoint(rel.x, rel.y, false);
      if (pt) {
        setIsBrushing(true);
        setBrushPoints([pt]);
      }
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rel = getRelativeXY(e.clientX, e.clientY);
    if (!rel) return;

    // Handle active drag/resize
    if (dragState && dragPreview) {
      didDragRef.current = true;
      const curPt = coordsToPoint(rel.x, rel.y, dragState.kind === "handle");
      if (!curPt) return;

      const orig = dragState.origDrawing;
      if (dragState.kind === "move") {
        const startPt = coordsToPoint(dragState.startX, dragState.startY, false);
        if (!startPt) return;
        const dt = curPt.time - startPt.time;
        const dp = curPt.price - startPt.price;

        setDragPreview({
          ...orig,
          points: orig.points.map((p) => ({ time: p.time + dt, price: p.price + dp })),
          stopLossPrice:
            orig.stopLossPrice !== undefined ? orig.stopLossPrice + dp : undefined,
          takeProfitPrice:
            orig.takeProfitPrice !== undefined ? orig.takeProfitPrice + dp : undefined,
        });
      } else if (dragState.kind === "handle") {
        const nextPts = [...orig.points];
        if (dragState.handleKey === "p0") {
          nextPts[0] = curPt;
          setDragPreview({ ...orig, points: nextPts });
        } else if (dragState.handleKey === "p1") {
          nextPts[1] = curPt;
          setDragPreview({ ...orig, points: nextPts });
        } else if (dragState.handleKey === "channel" && orig.points.length >= 2) {
          const offset = curPt.price - orig.points[0].price;
          setDragPreview({ ...orig, channelOffsetPrice: offset });
        } else if (dragState.handleKey === "sl") {
          setDragPreview({ ...orig, stopLossPrice: curPt.price });
        } else if (dragState.handleKey === "tp") {
          setDragPreview({ ...orig, takeProfitPrice: curPt.price });
        }
      }
      return;
    }

    if (isBrushing && activeTool === "brush") {
      const pt = coordsToPoint(rel.x, rel.y, false);
      if (pt) {
        setBrushPoints((prev) => [...prev, pt]);
      }
      return;
    }

    if (isDrawingMode && draftPoints.length === 1) {
      const pt = coordsToPoint(rel.x, rel.y, true);
      if (pt) setHoverPoint(pt);
    }
  };

  const handleSvgMouseUp = useCallback(() => {
    if (dragState && dragPreview) {
      if (didDragRef.current) {
        onCommitDrawings(
          drawings.map((d) => (d.id === dragPreview.id ? dragPreview : d))
        );
        setTimeout(() => {
          didDragRef.current = false;
        }, 50);
      }
      setDragState(null);
      setDragPreview(null);
      return;
    }

    if (isBrushing) {
      if (brushPoints.length > 1) {
        const newDraw: DrawingObject = {
          id: `draw-${Date.now()}`,
          type: "brush",
          points: brushPoints,
          color: "#F59E0B",
          lineWidth: 2,
        };
        onCommitDrawings([...drawings, newDraw]);
      }
      setIsBrushing(false);
      setBrushPoints([]);
    }
  }, [dragState, dragPreview, isBrushing, brushPoints, drawings, onCommitDrawings]);

  const mouseUpRef = useRef(handleSvgMouseUp);
  mouseUpRef.current = handleSvgMouseUp;

  React.useEffect(() => {
    if (!dragState && !isBrushing) return;
    const onWindowMouseUp = () => mouseUpRef.current();
    window.addEventListener("mouseup", onWindowMouseUp);
    return () => window.removeEventListener("mouseup", onWindowMouseUp);
  }, [dragState, isBrushing]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }

    if (!isDrawingMode) {
      setSelectedId(null);
      return;
    }
    if (activeTool === "brush" || drawingsLocked) return;

    const rel = getRelativeXY(e.clientX, e.clientY);
    if (!rel) return;
    const pt = coordsToPoint(rel.x, rel.y, true);
    if (!pt) return;

    // Single-click tools
    if (activeTool === "horizontal") {
      onCommitDrawings([
        ...drawings,
        {
          id: `draw-${Date.now()}`,
          type: "horizontal",
          points: [pt],
          color: "#F59E0B",
          lineWidth: 1.5,
        },
      ]);
      onToolComplete?.();
      return;
    }

    if (activeTool === "vertical") {
      onCommitDrawings([
        ...drawings,
        {
          id: `draw-${Date.now()}`,
          type: "vertical",
          points: [pt],
          color: "#3B82F6",
          lineWidth: 1.5,
        },
      ]);
      onToolComplete?.();
      return;
    }

    if (activeTool === "text") {
      setTextModalPoint(pt);
      setEditingTextId(null);
      setTextInputVal("Key Level");
      return;
    }

    // Two-point tools
    if (draftPoints.length === 0) {
      setDraftPoints([pt]);
      setHoverPoint(pt);
    } else {
      const pt1 = draftPoints[0];
      const pt2 = pt;
      const newDrawing: DrawingObject = {
        id: `draw-${Date.now()}`,
        type: activeTool,
        points: [pt1, pt2],
        color:
          activeTool === "long_position"
            ? "#16C784"
            : activeTool === "short_position"
            ? "#EA3943"
            : activeTool === "measure" ||
              activeTool === "price_range" ||
              activeTool === "date_range"
            ? "#3B82F6"
            : "#F59E0B",
        lineWidth: 2,
      };

      if (activeTool === "long_position") {
        const risk = Math.max(Math.abs(pt1.price - pt2.price), pt1.price * 0.0001);
        newDrawing.stopLossPrice = pt2.price < pt1.price ? pt2.price : pt1.price - risk;
        newDrawing.takeProfitPrice = pt1.price + risk * 2;
      } else if (activeTool === "short_position") {
        const risk = Math.max(Math.abs(pt2.price - pt1.price), pt1.price * 0.0001);
        newDrawing.stopLossPrice = pt2.price > pt1.price ? pt2.price : pt1.price + risk;
        newDrawing.takeProfitPrice = pt1.price - risk * 2;
      } else if (activeTool === "parallel_channel") {
        const defaultOff = Math.max(Math.abs(pt2.price - pt1.price) * 0.4, pt1.price * 0.0001);
        newDrawing.channelOffsetPrice = defaultOff;
      }

      onCommitDrawings([...drawings, newDrawing]);
      setSelectedId(newDrawing.id);
      setDraftPoints([]);
      setHoverPoint(null);
      onToolComplete?.();
    }
  };

  // Clear selection when user clicks empty chart area in cursor/crosshair mode
  React.useEffect(() => {
    if (clearSelectionTick && clearSelectionTick > 0 && !isDrawingModeRef.current) {
      setSelectedId(null);
    }
  }, [clearSelectionTick]);

  // Reset drag state whenever tool changes so clicks are never swallowed
  React.useEffect(() => {
    didDragRef.current = false;
  }, [activeTool]);

  // Keyboard delete selected drawing
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId && !drawingsLocked) {
        const target = drawings.find((d) => d.id === selectedId);
        if (target && !target.locked) {
          onCommitDrawings(drawings.filter((d) => d.id !== selectedId));
          setSelectedId(null);
        }
      } else if (e.key === "Escape") {
        setDraftPoints([]);
        setHoverPoint(null);
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, drawings, drawingsLocked, onCommitDrawings]);

  const renderedDrawings = drawings.map((d) =>
    dragPreview && dragPreview.id === d.id ? dragPreview : d
  );

  // Include live draft preview for 2-point tools
  const allToRender: (DrawingObject & { isDraft?: boolean })[] = [...renderedDrawings];
  if (draftPoints.length === 1 && hoverPoint && isDrawingMode) {
    const pt1 = draftPoints[0];
    const pt2 = hoverPoint;
    const draftObj: DrawingObject & { isDraft?: boolean } = {
      id: "__draft__",
      type: activeTool,
      points: [pt1, pt2],
      color: "#F59E0B",
      lineWidth: 1.5,
      isDraft: true,
    };
    if (activeTool === "long_position") {
      const risk = Math.max(Math.abs(pt1.price - pt2.price), pt1.price * 0.0001);
      draftObj.stopLossPrice = pt2.price < pt1.price ? pt2.price : pt1.price - risk;
      draftObj.takeProfitPrice = pt1.price + risk * 2;
    } else if (activeTool === "short_position") {
      const risk = Math.max(Math.abs(pt2.price - pt1.price), pt1.price * 0.0001);
      draftObj.stopLossPrice = pt2.price > pt1.price ? pt2.price : pt1.price + risk;
      draftObj.takeProfitPrice = pt1.price - risk * 2;
    } else if (activeTool === "parallel_channel") {
      draftObj.channelOffsetPrice = Math.max(Math.abs(pt2.price - pt1.price) * 0.4, pt1.price * 0.0001);
    }
    allToRender.push(draftObj);
  }

  const selectedDrawing = renderedDrawings.find((d) => d.id === selectedId) || null;

  const renderShape = (draw: DrawingObject & { isDraft?: boolean }) => {
    if (draw.hidden) return null;
    const isSelected = draw.id === selectedId && !draw.isDraft && !isDrawingMode;
    const sw = draw.lineWidth || 2;
    const shapeDragProps = {
      className: shapeInteractiveClass,
      onMouseDown: (e: React.MouseEvent) => startDrag(e, draw, "move"),
      onClick: (e: React.MouseEvent) => {
        if (isDrawingMode) return;
        e.stopPropagation();
        setSelectedId(draw.id);
      },
    };
    const hitStroke = {
      stroke: "transparent",
      strokeWidth: 12,
      ...shapeDragProps,
    };

    const renderHandle = (
      x: number,
      y: number,
      key: "p0" | "p1" | "channel" | "sl" | "tp",
      color = "#E8EDF5"
    ) => {
      if (!isSelected || isDrawingMode || drawingsLocked || draw.locked) return null;
      return (
        <circle
          key={`h-${key}`}
          cx={x}
          cy={y}
          r={5}
          fill="#0B0E14"
          stroke={color}
          strokeWidth={2}
          className="cursor-grab active:cursor-grabbing pointer-events-auto"
          onMouseDown={(e) => startDrag(e, draw, "handle", key)}
          onClick={(e) => e.stopPropagation()}
        />
      );
    };

    if (draw.type === "horizontal" && draw.points[0]) {
      const c = pointToCoords(draw.points[0]);
      if (!c) return null;
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <line x1={0} y1={c.y} x2="100%" y2={c.y} stroke={draw.color} strokeWidth={sw} strokeDasharray="4 4" />
          <line x1={0} y1={c.y} x2="100%" y2={c.y} {...hitStroke} />
          <rect x={8} y={c.y - 10} width={88} height={18} fill="#10141D" stroke={draw.color} strokeWidth={1} rx={2} className="pointer-events-none" />
          <text x={14} y={c.y + 3} fill={draw.color} fontSize={10} fontFamily="monospace" fontWeight="bold" className="pointer-events-none select-none">
            {draw.points[0].price.toFixed(digits)}
          </text>
          {renderHandle(60, c.y, "p0", draw.color)}
        </g>
      );
    }

    if (draw.type === "vertical" && draw.points[0]) {
      const c = pointToCoords(draw.points[0]);
      if (!c) return null;
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type}>
          <line x1={c.x} y1={0} x2={c.x} y2="100%" stroke={draw.color} strokeWidth={sw} strokeDasharray="4 4" />
          <line x1={c.x} y1={0} x2={c.x} y2="100%" {...hitStroke} />
          {renderHandle(c.x, c.y, "p0", draw.color)}
        </g>
      );
    }

    if (draw.type === "text" && draw.points[0]) {
      const c = pointToCoords(draw.points[0]);
      if (!c) return null;
      return (
        <g
          key={draw.id}
          data-drawing-id={draw.id}
          data-drawing-type={draw.type}
          {...shapeDragProps}
          onDoubleClick={(e) => {
            if (isDrawingMode) return;
            e.stopPropagation();
            setEditingTextId(draw.id);
            setTextInputVal(draw.text || "Note");
            setTextModalPoint(draw.points[0]);
          }}
        >
          <rect
            x={c.x - 4}
            y={c.y - 13}
            width={Math.max(50, (draw.text || "Note").length * 7 + 10)}
            height={18}
            fill="#10141D"
            fillOpacity={0.85}
            stroke={isSelected ? "#E53935" : "#242B38"}
            rx={2}
          />
          <text x={c.x + 2} y={c.y} fill={draw.color} fontSize={11} fontFamily="monospace" fontWeight="bold">
            {draw.text || "Note"}
          </text>
          {renderHandle(c.x, c.y, "p0", draw.color)}
        </g>
      );
    }

    if (draw.type === "brush" && draw.points.length > 1) {
      const ptsStr = draw.points
        .map((p) => {
          const c = pointToCoords(p);
          return c ? `${c.x},${c.y}` : "";
        })
        .filter(Boolean)
        .join(" ");
      const firstCoord = pointToCoords(draw.points[0]);
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type}>
          {isSelected && (
            <polyline
              points={ptsStr}
              fill="none"
              stroke="#E53935"
              strokeWidth={sw + 4}
              strokeOpacity={0.35}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          <polyline
            points={ptsStr}
            fill="none"
            stroke={draw.color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline points={ptsStr} fill="none" {...hitStroke} />
          {firstCoord && renderHandle(firstCoord.x, firstCoord.y, "p0", draw.color)}
        </g>
      );
    }

    if (draw.points.length < 2) return null;
    const pt1 = pointToCoords(draw.points[0]);
    const pt2 = pointToCoords(draw.points[1]);
    if (!pt1 || !pt2) return null;

    if (draw.type === "trendline") {
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} stroke={draw.color} strokeWidth={sw} />
          <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} {...hitStroke} />
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
        </g>
      );
    }

    if (draw.type === "ray") {
      const dx = pt2.x - pt1.x;
      const dy = pt2.y - pt1.y;
      const len = Math.hypot(dx, dy) || 1;
      const rx = pt1.x + (dx / len) * 3000;
      const ry = pt1.y + (dy / len) * 3000;
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <line x1={pt1.x} y1={pt1.y} x2={rx} y2={ry} stroke={draw.color} strokeWidth={sw} />
          <line x1={pt1.x} y1={pt1.y} x2={rx} y2={ry} {...hitStroke} />
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
        </g>
      );
    }

    if (draw.type === "extended_line") {
      const dx = pt2.x - pt1.x;
      const dy = pt2.y - pt1.y;
      const len = Math.hypot(dx, dy) || 1;
      const sx = pt1.x - (dx / len) * 3000;
      const sy = pt1.y - (dy / len) * 3000;
      const ex = pt2.x + (dx / len) * 3000;
      const ey = pt2.y + (dy / len) * 3000;
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={draw.color} strokeWidth={sw} strokeDasharray="6 3" />
          <line x1={sx} y1={sy} x2={ex} y2={ey} {...hitStroke} />
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
        </g>
      );
    }

    if (draw.type === "arrow") {
      const markerId = `arrowhead-${(draw.color || "#F59E0B").replace("#", "")}`;
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <line
            x1={pt1.x}
            y1={pt1.y}
            x2={pt2.x}
            y2={pt2.y}
            stroke={draw.color}
            strokeWidth={sw}
            markerEnd={`url(#${markerId})`}
          />
          <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} {...hitStroke} />
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
        </g>
      );
    }

    if (draw.type === "parallel_channel") {
      const offsetPrice = draw.channelOffsetPrice ?? Math.abs(draw.points[1].price - draw.points[0].price) * 0.4;
      const p1Off = pointToCoords({ time: draw.points[0].time, price: draw.points[0].price + offsetPrice });
      const p2Off = pointToCoords({ time: draw.points[1].time, price: draw.points[1].price + offsetPrice });
      const dyPx = p1Off ? p1Off.y - pt1.y : 30;
      const y1b = p1Off ? p1Off.y : pt1.y + dyPx;
      const y2b = p2Off ? p2Off.y : pt2.y + dyPx;

      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <polygon
            points={`${pt1.x},${pt1.y} ${pt2.x},${pt2.y} ${pt2.x},${y2b} ${pt1.x},${y1b}`}
            fill={`${draw.color}18`}
            {...shapeDragProps}
          />
          <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} stroke={draw.color} strokeWidth={sw} />
          <line x1={pt1.x} y1={y1b} x2={pt2.x} y2={y2b} stroke={draw.color} strokeWidth={sw} />
          <line
            x1={pt1.x}
            y1={(pt1.y + y1b) / 2}
            x2={pt2.x}
            y2={(pt2.y + y2b) / 2}
            stroke={draw.color}
            strokeWidth={1}
            strokeDasharray="4 4"
          />
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
          {renderHandle(pt1.x, y1b, "channel", "#3B82F6")}
        </g>
      );
    }

    if (draw.type === "rectangle") {
      const x = Math.min(pt1.x, pt2.x);
      const y = Math.min(pt1.y, pt2.y);
      const w = Math.max(4, Math.abs(pt2.x - pt1.x));
      const h = Math.max(4, Math.abs(pt2.y - pt1.y));
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            fill={`${draw.color}20`}
            stroke={draw.color}
            strokeWidth={isSelected ? 2 : 1.5}
            {...shapeDragProps}
          />
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
        </g>
      );
    }

    if (draw.type === "circle") {
      const cx = (pt1.x + pt2.x) / 2;
      const cy = (pt1.y + pt2.y) / 2;
      const rx = Math.max(8, Math.abs(pt2.x - pt1.x) / 2);
      const ry = Math.max(8, Math.abs(pt2.y - pt1.y) / 2);
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={`${draw.color}20`}
            stroke={draw.color}
            strokeWidth={sw}
            {...shapeDragProps}
          />
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
        </g>
      );
    }

    if (draw.type === "fib_retracement") {
      const p1 = draw.points[0].price;
      const p2 = draw.points[1].price;
      const diff = p2 - p1;
      const levels = [
        { ratio: 0, label: "0.0%" },
        { ratio: 0.236, label: "23.6%" },
        { ratio: 0.382, label: "38.2%" },
        { ratio: 0.5, label: "50.0%" },
        { ratio: 0.618, label: "61.8%" },
        { ratio: 0.786, label: "78.6%" },
        { ratio: 1.0, label: "100.0%" },
      ];
      const leftX = Math.min(pt1.x, pt2.x);
      const rightX = Math.max(pt1.x, pt2.x, leftX + 140);
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} stroke={draw.color} strokeWidth={1} strokeDasharray="3 3" />
          {levels.map((lvl) => {
            const price = p1 + diff * lvl.ratio;
            const y = mainSeriesRef.current?.priceToCoordinate(price);
            if (y === null || y === undefined) return null;
            const col = lvl.ratio === 0.618 ? "#F59E0B" : lvl.ratio === 0.5 ? "#3B82F6" : "#8B95A7";
            return (
              <g key={lvl.ratio}>
                <line x1={leftX} y1={y} x2={rightX} y2={y} stroke={col} strokeWidth={1} strokeDasharray={lvl.ratio === 0.618 ? "none" : "2 2"} />
                <line x1={leftX} y1={y} x2={rightX} y2={y} {...hitStroke} />
                <text x={leftX + 4} y={y - 3} fill={col} fontSize={9} fontFamily="monospace" className="pointer-events-none select-none">
                  {lvl.label} ({price.toFixed(digits)})
                </text>
              </g>
            );
          })}
          {renderHandle(pt1.x, pt1.y, "p0", draw.color)}
          {renderHandle(pt2.x, pt2.y, "p1", draw.color)}
        </g>
      );
    }

    if (draw.type === "fib_extension") {
      const p1 = draw.points[0].price;
      const p2 = draw.points[1].price;
      const diff = Math.abs(p2 - p1);
      const extLevels = [
        { ratio: 1.0, label: "100.0%" },
        { ratio: 1.618, label: "161.8%" },
        { ratio: 2.618, label: "261.8%" },
        { ratio: 4.236, label: "423.6%" },
      ];
      const leftX = Math.min(pt1.x, pt2.x);
      const rightX = Math.max(pt1.x, pt2.x, leftX + 160);
      const extCol = draw.color || "#16C784";
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type} opacity={draw.isDraft ? 0.65 : 1}>
          <line x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y} stroke={extCol} strokeWidth={1} strokeDasharray="3 3" />
          {extLevels.map((lvl) => {
            const price = p2 > p1 ? p2 + diff * (lvl.ratio - 1) : p2 - diff * (lvl.ratio - 1);
            const y = mainSeriesRef.current?.priceToCoordinate(price);
            if (y === null || y === undefined) return null;
            return (
              <g key={lvl.ratio}>
                <line x1={leftX} y1={y} x2={rightX} y2={y} stroke={extCol} strokeWidth={1} strokeDasharray="3 3" />
                <line x1={leftX} y1={y} x2={rightX} y2={y} {...hitStroke} />
                <text x={leftX + 4} y={y - 3} fill={extCol} fontSize={9} fontFamily="monospace" className="pointer-events-none select-none">
                  Ext {lvl.label}: {price.toFixed(digits)}
                </text>
              </g>
            );
          })}
          {renderHandle(pt1.x, pt1.y, "p0", extCol)}
          {renderHandle(pt2.x, pt2.y, "p1", extCol)}
        </g>
      );
    }

    if (draw.type === "price_range") {
      const priceDelta = draw.points[1].price - draw.points[0].price;
      const pct = draw.points[0].price > 0 ? (priceDelta / draw.points[0].price) * 100 : 0;
      const minY = Math.min(pt1.y, pt2.y);
      const h = Math.max(2, Math.abs(pt2.y - pt1.y));
      const boxCol = draw.color || "#3B82F6";
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type}>
          <rect
            x={Math.min(pt1.x, pt2.x)}
            y={minY}
            width={Math.max(50, Math.abs(pt2.x - pt1.x))}
            height={h}
            fill={`${boxCol}24`}
            stroke={boxCol}
            strokeWidth={isSelected ? 2 : 1}
            {...shapeDragProps}
          />
          <text x={Math.min(pt1.x, pt2.x) + 6} y={minY + 14} fill="#E8EDF5" fontSize={10} fontFamily="monospace" fontWeight="bold" className="pointer-events-none select-none">
            {priceDelta >= 0 ? "+" : ""}{priceDelta.toFixed(digits)} ({pct.toFixed(2)}%)
          </text>
          {renderHandle(pt1.x, pt1.y, "p0", boxCol)}
          {renderHandle(pt2.x, pt2.y, "p1", boxCol)}
        </g>
      );
    }

    if (draw.type === "date_range") {
      const minX = Math.min(pt1.x, pt2.x);
      const w = Math.max(4, Math.abs(pt2.x - pt1.x));
      const secDelta = Math.abs(draw.points[1].time - draw.points[0].time);
      const bars = Math.max(1, Math.round(secDelta / intervalSec));
      const boxCol = draw.color || "#3B82F6";
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type}>
          <rect
            x={minX}
            y={0}
            width={w}
            height="100%"
            fill={`${boxCol}14`}
            stroke={boxCol}
            strokeWidth={isSelected ? 2 : 1}
            strokeDasharray="4 2"
            {...shapeDragProps}
          />
          <text x={minX + 6} y={24} fill={boxCol} fontSize={10} fontFamily="monospace" fontWeight="bold" className="pointer-events-none select-none">
            {bars} Bars ({Math.round(secDelta / 60)}m)
          </text>
          {renderHandle(pt1.x, pt1.y, "p0", boxCol)}
          {renderHandle(pt2.x, pt2.y, "p1", boxCol)}
        </g>
      );
    }

    if (draw.type === "measure") {
      const x = Math.min(pt1.x, pt2.x);
      const y = Math.min(pt1.y, pt2.y);
      const w = Math.max(4, Math.abs(pt2.x - pt1.x));
      const h = Math.max(4, Math.abs(pt2.y - pt1.y));
      const priceDelta = draw.points[1].price - draw.points[0].price;
      const pct = draw.points[0].price > 0 ? (priceDelta / draw.points[0].price) * 100 : 0;
      const secDelta = Math.abs(draw.points[1].time - draw.points[0].time);
      const bars = Math.max(1, Math.round(secDelta / intervalSec));
      const boxCol = draw.color || "#3B82F6";
      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type}>
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            fill={`${boxCol}28`}
            stroke={boxCol}
            strokeWidth={isSelected ? 2 : 1.5}
            {...shapeDragProps}
          />
          <text x={x + 6} y={y + 14} fill="#E8EDF5" fontSize={9} fontFamily="monospace" fontWeight="bold" className="pointer-events-none select-none">
            {priceDelta >= 0 ? "+" : ""}{priceDelta.toFixed(digits)} ({pct.toFixed(2)}%)
          </text>
          <text x={x + 6} y={y + 26} fill="#8B95A7" fontSize={9} fontFamily="monospace" className="pointer-events-none select-none">
            {bars} Bars | {Math.round(secDelta / 60)}m
          </text>
          {renderHandle(pt1.x, pt1.y, "p0", boxCol)}
          {renderHandle(pt2.x, pt2.y, "p1", boxCol)}
        </g>
      );
    }

    if (draw.type === "long_position" || draw.type === "short_position") {
      const isLong = draw.type === "long_position";
      const slPrice = draw.stopLossPrice ?? draw.points[1].price;
      const tpPrice =
        draw.takeProfitPrice ??
        (isLong ? draw.points[0].price * 1.01 : draw.points[0].price * 0.99);
      const slY = mainSeriesRef.current?.priceToCoordinate(slPrice);
      const tpY = mainSeriesRef.current?.priceToCoordinate(tpPrice);
      if (slY === null || tpY === null || slY === undefined || tpY === undefined) return null;

      const leftX = Math.min(pt1.x, pt2.x);
      const boxW = Math.max(140, Math.abs(pt2.x - pt1.x));
      const risk = Math.abs(draw.points[0].price - slPrice);
      const reward = Math.abs(tpPrice - draw.points[0].price);
      const rr = risk > 0 ? (reward / risk).toFixed(2) : "0.00";

      return (
        <g key={draw.id} data-drawing-id={draw.id} data-drawing-type={draw.type}>
          <rect
            x={leftX}
            y={Math.min(pt1.y, tpY)}
            width={boxW}
            height={Math.max(2, Math.abs(pt1.y - tpY))}
            fill="rgba(22, 199, 132, 0.18)"
            stroke="#16C784"
            strokeWidth={isSelected ? 1.5 : 1}
            {...shapeDragProps}
          />
          <rect
            x={leftX}
            y={Math.min(pt1.y, slY)}
            width={boxW}
            height={Math.max(2, Math.abs(pt1.y - slY))}
            fill="rgba(234, 57, 67, 0.18)"
            stroke="#EA3943"
            strokeWidth={isSelected ? 1.5 : 1}
            {...shapeDragProps}
          />
          <text x={leftX + 6} y={pt1.y - 4} fill="#E8EDF5" fontSize={10} fontFamily="monospace" fontWeight="bold" className="pointer-events-none select-none">
            {isLong ? "LONG" : "SHORT"} R:R {rr}
          </text>
          {renderHandle(pt1.x, pt1.y, "p0", "#E8EDF5")}
          {renderHandle(leftX + boxW, pt1.y, "p1", "#E8EDF5")}
          {renderHandle(leftX + boxW, slY, "sl", "#EA3943")}
          {renderHandle(leftX + boxW, tpY, "tp", "#16C784")}
        </g>
      );
    }

    return null;
  };

  const saveTextModal = () => {
    if (!textModalPoint) return;
    const clean = textInputVal.trim();
    if (clean) {
      if (editingTextId) {
        onCommitDrawings(
          drawings.map((d) => (d.id === editingTextId ? { ...d, text: clean } : d))
        );
      } else {
        onCommitDrawings([
          ...drawings,
          {
            id: `draw-${Date.now()}`,
            type: "text",
            points: [textModalPoint],
            color: "#E8EDF5",
            text: clean,
          },
        ]);
      }
    }
    setTextModalPoint(null);
    setEditingTextId(null);
    onToolComplete?.();
  };

  const hiddenCount = drawings.filter((d) => d.hidden).length;

  return (
    <>
      <svg
        onClick={handleSvgClick}
        onMouseDown={handleSvgMouseDown}
        onMouseMove={handleSvgMouseMove}
        onMouseUp={handleSvgMouseUp}
        data-testid="chart-drawing-svg"
        className={`absolute inset-0 w-full h-full ${
          isDrawingMode || dragState ? "pointer-events-auto cursor-crosshair" : "pointer-events-none"
        } ${drawingsHidden ? "hidden" : "block"}`}
        style={{ zIndex: 15 }}
      >
        <defs>
          {["#F59E0B", "#E53935", "#16C784", "#3B82F6", "#E8EDF5"].map((col) => (
            <marker
              key={col}
              id={`arrowhead-${col.replace("#", "")}`}
              markerWidth="8"
              markerHeight="6"
              refX="7"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill={col} />
            </marker>
          ))}
        </defs>

        {isBrushing && brushPoints.length > 1 && (
          <polyline
            points={brushPoints
              .map((p) => {
                const c = pointToCoords(p);
                return c ? `${c.x},${c.y}` : "";
              })
              .filter(Boolean)
              .join(" ")}
            fill="none"
            stroke="#F59E0B"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {allToRender.map(renderShape)}
      </svg>

      {/* Hidden individual drawings restore pill */}
      {hiddenCount > 0 && !drawingsHidden && !selectedDrawing && (
        <button
          onClick={() =>
            onCommitDrawings(drawings.map((d) => (d.hidden ? { ...d, hidden: false } : d)))
          }
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute top-9 right-3 z-30 flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#10141D] border border-[#242B38] hover:border-accent text-[#8B95A7] hover:text-[#E8EDF5] font-mono text-[10px]"
          title="Restore hidden drawings"
        >
          <Eye className="w-3 h-3 text-accent" />
          <span>{hiddenCount} hidden · Show</span>
        </button>
      )}

      {/* Selected Drawing Floating Toolbar */}
      {selectedDrawing && !isDrawingMode && !drawingsHidden && !selectedDrawing.hidden && (
        <div
          data-testid="selected-drawing-toolbar"
          className="absolute top-9 right-3 z-30 flex items-center gap-1.5 px-2 py-1 rounded bg-[#10141D] border border-[#242B38] shadow-xl font-mono text-[10px]"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-[#8B95A7] uppercase font-bold">
            {selectedDrawing.type.replace("_", " ")}
          </span>
          {["#F59E0B", "#E53935", "#16C784", "#3B82F6", "#E8EDF5"].map((col) => (
            <button
              key={col}
              onClick={() =>
                onCommitDrawings(
                  drawings.map((d) => (d.id === selectedDrawing.id ? { ...d, color: col } : d))
                )
              }
              className="w-3.5 h-3.5 rounded-full border border-white/20"
              style={{ backgroundColor: col }}
              title={`Color ${col}`}
            />
          ))}
          {selectedDrawing.type === "text" && (
            <button
              onClick={() => {
                setEditingTextId(selectedDrawing.id);
                setTextInputVal(selectedDrawing.text || "Note");
                setTextModalPoint(selectedDrawing.points[0]);
              }}
              className="p-1 rounded hover:bg-[#151A24] text-[#8B95A7] hover:text-[#E8EDF5]"
              title="Edit Text"
            >
              <Edit3 className="w-3 h-3" />
            </button>
          )}
          <button
            onClick={() =>
              onCommitDrawings(
                drawings.map((d) =>
                  d.id === selectedDrawing.id ? { ...d, locked: !d.locked } : d
                )
              )
            }
            className="p-1 rounded hover:bg-[#151A24] text-[#8B95A7] hover:text-[#E8EDF5]"
            title={selectedDrawing.locked ? "Unlock Drawing" : "Lock Drawing"}
          >
            {selectedDrawing.locked ? <Lock className="w-3 h-3 text-trade-warn" /> : <Unlock className="w-3 h-3" />}
          </button>
          <button
            onClick={() => {
              onCommitDrawings(
                drawings.map((d) =>
                  d.id === selectedDrawing.id ? { ...d, hidden: true } : d
                )
              );
              setSelectedId(null);
            }}
            className="p-1 rounded hover:bg-[#151A24] text-[#8B95A7] hover:text-[#E8EDF5]"
            title="Hide Drawing"
          >
            <EyeOff className="w-3 h-3" />
          </button>
          <button
            onClick={() => {
              onCommitDrawings(drawings.filter((d) => d.id !== selectedDrawing.id));
              setSelectedId(null);
            }}
            className="p-1 rounded hover:bg-trade-down/20 text-trade-down"
            title="Delete Drawing (Del)"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Inline Text Annotation Modal */}
      {textModalPoint && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-[#10141D] border border-[#242B38] rounded p-3 w-72 space-y-3 font-mono text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#242B38] pb-1.5">
              <span className="font-bold text-[#E8EDF5] uppercase text-[11px]">
                {editingTextId ? "Edit Annotation" : "Add Chart Text"}
              </span>
              <button
                onClick={() => {
                  setTextModalPoint(null);
                  setEditingTextId(null);
                }}
                className="text-[#8B95A7] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={textInputVal}
              onChange={(e) => setTextInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  saveTextModal();
                } else if (e.key === "Escape") {
                  setTextModalPoint(null);
                  setEditingTextId(null);
                }
              }}
              autoFocus
              className="w-full bg-[#151A24] border border-[#242B38] rounded px-2.5 py-1.5 text-[#E8EDF5] text-xs focus:outline-none focus:border-accent"
              placeholder="Enter annotation text..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setTextModalPoint(null);
                  setEditingTextId(null);
                }}
                className="px-2.5 py-1 rounded bg-[#151A24] text-[#8B95A7] text-[11px]"
              >
                Cancel
              </button>
              <button
                onClick={saveTextModal}
                className="btn-primary px-3 py-1 text-[11px] flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Save</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
