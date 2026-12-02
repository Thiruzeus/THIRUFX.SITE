/**
 * THIRUFX ZEUS TERMINAL — DRAWING TOOLS ARCHITECTURE
 *
 * Supports full TradingView drawing toolkit with UTC timestamp & price coordinate mapping.
 * Drawings persist per symbol and stay aligned across pan, zoom, and timeframe changes.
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
  time: number; // Unix timestamp in seconds (UTC)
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
  hidden?: boolean;
  takeProfitPrice?: number;
  stopLossPrice?: number;
  channelOffsetPrice?: number; // signed price offset for parallel channel
}
