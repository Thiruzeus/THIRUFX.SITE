/**
 * THIRUFX ZEUS TERMINAL — EXECUTION ARCHITECTURE TYPES
 *
 * Strict separation between:
 * 1. PAPER ACCOUNT (simulated execution backed by live BiQuote Bid/Ask)
 * 2. LIVE BROKER ACCOUNT (authenticated MT5 local bridge / broker adapter)
 * 3. HISTORICAL REPLAY (bar-by-bar simulation mode, non-live)
 */

export type ExecutionAccountMode = "PAPER" | "LIVE_MT5";

export type OrderSide = "BUY" | "SELL";
export type OrderType = "MARKET" | "LIMIT" | "STOP";
export type OrderStatus =
  | "WORKING"
  | "FILLED"
  | "CANCELLED"
  | "REJECTED"
  | "EXPIRED";

export interface ContractSpecification {
  symbol: string;
  contractSize: number;
  profitCurrency: string;
  minVolume: number;
  volumeStep: number;
  maxVolume: number;
  digits: number;
  source: string;
}

export interface ExecutionPosition {
  id: string;
  accountMode: ExecutionAccountMode;
  symbol: string;
  side: OrderSide;
  volume: number; // lots / contracts
  openPrice: number;
  currentPrice: number; // current closing price (Bid for BUY, Ask for SELL)
  sl?: number | null;
  tp?: number | null;
  commission: number;
  pnl: number;
  marginUsed: number;
  openTime: string;
  openTimeMs: number;
}

export interface WorkingOrder {
  id: string;
  accountMode: ExecutionAccountMode;
  symbol: string;
  side: OrderSide;
  orderType: "LIMIT" | "STOP";
  volume: number;
  triggerPrice: number;
  sl?: number | null;
  tp?: number | null;
  status: "WORKING";
  createdAt: string;
  createdAtMs: number;
}

export interface OrderRecord {
  id: string;
  accountMode: ExecutionAccountMode;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  volume: number;
  requestedPrice: number;
  fillPrice?: number;
  sl?: number | null;
  tp?: number | null;
  status: OrderStatus;
  rejectionReason?: string;
  timestamp: string;
}

export interface ExecutionFillRecord {
  id: string;
  orderId: string;
  positionId: string;
  accountMode: ExecutionAccountMode;
  symbol: string;
  side: OrderSide;
  action: "OPEN" | "CLOSE" | "SL_HIT" | "TP_HIT";
  fillPrice: number;
  volume: number;
  commission: number;
  realizedPnl?: number;
  timestamp: string;
}

export interface ClosedTradeRecord {
  id: string;
  accountMode: ExecutionAccountMode;
  symbol: string;
  side: OrderSide;
  volume: number;
  entryPrice: number;
  exitPrice: number;
  sl?: number | null;
  tp?: number | null;
  commission: number;
  pnl: number;
  closeReason: "MANUAL" | "SL" | "TP";
  openTime: string;
  closeTime: string;
}

export interface TransactionRecord {
  id: string;
  accountMode: ExecutionAccountMode;
  type: "DEPOSIT" | "RESET" | "REALIZED_PNL" | "COMMISSION";
  amount: number;
  balanceAfter: number;
  note: string;
  timestamp: string;
}

export interface AccountSummaryMetrics {
  accountMode: ExecutionAccountMode;
  accountLabel: string;
  connected: boolean;
  balance: number;
  initialBalance: number;
  equity: number;
  marginUsed: number;
  freeMargin: number;
  marginLevel: number | null;
  floatingPnl: number;
  realizedPnl: number;
  dailyPnl: number;
  peakEquity: number;
  drawdownPercent: number;
  maxDrawdownPercent: number;
  leverage: number;
  commissionPerLot: number;
}

export interface PlaceOrderRequest {
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  volume: number;
  limitOrStopPrice?: number;
  sl?: number | null;
  tp?: number | null;
}

export interface ExecutionResult {
  ok: boolean;
  message: string;
  order?: OrderRecord;
  position?: ExecutionPosition;
  workingOrder?: WorkingOrder;
}

export interface IBrokerAdapter {
  readonly id: string;
  readonly name: string;
  readonly isLiveBroker: boolean;
  connect(config: { bridgeUrl: string; authToken: string }): Promise<{ ok: boolean; message: string }>;
  disconnect(): Promise<void>;
  getConnectionStatus(): {
    connected: boolean;
    bridgeUrl: string;
    lastPingAt: number | null;
    lastError: string | null;
    accountNumber?: string;
    serverName?: string;
  };
  fetchAccountSummary(): Promise<AccountSummaryMetrics>;
  fetchPositions(): Promise<ExecutionPosition[]>;
  fetchWorkingOrders(): Promise<WorkingOrder[]>;
  fetchHistory(): Promise<ClosedTradeRecord[]>;
  placeOrder(req: PlaceOrderRequest): Promise<ExecutionResult>;
  modifyPosition(positionId: string, sl?: number | null, tp?: number | null): Promise<ExecutionResult>;
  closePosition(positionId: string): Promise<ExecutionResult>;
  cancelOrder(orderId: string): Promise<ExecutionResult>;
}
