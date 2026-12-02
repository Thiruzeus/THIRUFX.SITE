/**
 * THIRUFX ZEUS TERMINAL — MULTI-CHART SYNCHRONIZATION BUS
 *
 * Broadcasts crosshair time/price and visible time-range updates across chart panes
 * without causing feedback loops (sourcePaneId prevents echo).
 */

export interface CrosshairSyncPayload {
  sourcePaneId: string;
  timeSec: number | null;
}

export interface TimeRangeSyncPayload {
  sourcePaneId: string;
  from: number;
  to: number;
}

class ChartSyncBus {
  private crosshairListeners: Set<(p: CrosshairSyncPayload) => void> = new Set();
  private timeRangeListeners: Set<(p: TimeRangeSyncPayload) => void> = new Set();

  public emitCrosshair(payload: CrosshairSyncPayload) {
    this.crosshairListeners.forEach((cb) => {
      try {
        cb(payload);
      } catch {}
    });
  }

  public onCrosshair(cb: (p: CrosshairSyncPayload) => void): () => void {
    this.crosshairListeners.add(cb);
    return () => this.crosshairListeners.delete(cb);
  }

  public emitTimeRange(payload: TimeRangeSyncPayload) {
    this.timeRangeListeners.forEach((cb) => {
      try {
        cb(payload);
      } catch {}
    });
  }

  public onTimeRange(cb: (p: TimeRangeSyncPayload) => void): () => void {
    this.timeRangeListeners.add(cb);
    return () => this.timeRangeListeners.delete(cb);
  }
}

export const chartSyncBus = new ChartSyncBus();
