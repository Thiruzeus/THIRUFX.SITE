/**
 * THIRUFX ZEUS TERMINAL — DRAWING TOOLS ARCHITECTURE
 * 
 * Supports full TradingView drawing toolkit with price & time coordinate mapping.
 * Drawings persist across sessions and stay aligned during pan & zoom.
 */

export type DrawingToolType =
  | "cursor"
  | "crosshair"
  | "trendline"
  | "horizontal"
  | "vertical"
  | "ray"
  | "extended_line"
  | "parallel_channel"
  | "fib_retracement"
  | "fib_extension"
  | "rectangle"
  | "circle"
  | "text"
  | "arrow"
  | "long_position"
  | "short_position"
  | "price_range"
  | "date_range"
  | "brush"
  | "measure";

export interface DrawingPoint {
  time: number; // Unix timestamp in seconds
  price: number;
}

export interface DrawingObject {
  id: string;
  type: DrawingToolType;
  points: DrawingPoint[];
  color: string;
  lineWidth?: number;
  text?: string;
  locked?: boolean;
  takeProfitPrice?: number;
  stopLossPrice?: number;
  channelOffsetPrice?: number;
  brushPoints?: DrawingPoint[];
}
