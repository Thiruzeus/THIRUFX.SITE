/**
 * THIRUFX ZEUS TERMINAL — TECHNICAL INDICATORS MATHEMATICAL ENGINE
 * 
 * Strict, institutional-grade mathematical implementations:
 * - Exponential Moving Average (EMA)
 * - Simple Moving Average (SMA)
 * - Weighted Moving Average (WMA)
 * - Volume Weighted Average Price (VWAP)
 * - Bollinger Bands (BB)
 * - Relative Strength Index (RSI - Wilder's smoothing)
 * - Moving Average Convergence Divergence (MACD)
 * - Average True Range (ATR)
 * - Stochastic Oscillator (%K, %D)
 * - Volume Profile / Histogram
 * - Supertrend
 */

import { CandleData } from "@/services/market-data-service";

export interface IndicatorPoint {
  time: number;
  value: number;
}

export interface BollingerBandsPoint {
  time: number;
  upper: number;
  middle: number;
  lower: number;
}

export interface MACDPoint {
  time: number;
  macd: number;
  signal: number;
  histogram: number;
}

export interface StochasticPoint {
  time: number;
  k: number;
  d: number;
}

export interface SupertrendPoint {
  time: number;
  value: number;
  trend: 1 | -1; // 1 = bullish (green), -1 = bearish (red)
}

/**
 * Simple Moving Average (SMA)
 */
export function calculateSMA(candles: CandleData[], period: number = 20): IndicatorPoint[] {
  if (candles.length < period) return [];
  const results: IndicatorPoint[] = [];

  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += candles[i - j].close;
    }
    results.push({
      time: candles[i].time,
      value: sum / period,
    });
  }
  return results;
}

/**
 * Exponential Moving Average (EMA)
 */
export function calculateEMA(candles: CandleData[], period: number = 9): IndicatorPoint[] {
  if (candles.length < period) return [];
  const results: IndicatorPoint[] = [];
  const k = 2 / (period + 1);

  // Initial SMA as seed
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += candles[i].close;
  }
  let prevEMA = sum / period;
  results.push({ time: candles[period - 1].time, value: prevEMA });

  for (let i = period; i < candles.length; i++) {
    const currentPrice = candles[i].close;
    const currentEMA = currentPrice * k + prevEMA * (1 - k);
    results.push({
      time: candles[i].time,
      value: currentEMA,
    });
    prevEMA = currentEMA;
  }
  return results;
}

/**
 * Weighted Moving Average (WMA)
 */
export function calculateWMA(candles: CandleData[], period: number = 14): IndicatorPoint[] {
  if (candles.length < period) return [];
  const results: IndicatorPoint[] = [];
  const denominator = (period * (period + 1)) / 2;

  for (let i = period - 1; i < candles.length; i++) {
    let weightedSum = 0;
    for (let j = 0; j < period; j++) {
      const weight = period - j;
      weightedSum += candles[i - j].close * weight;
    }
    results.push({
      time: candles[i].time,
      value: weightedSum / denominator,
    });
  }
  return results;
}

/**
 * Volume Weighted Average Price (VWAP)
 */
export function calculateVWAP(candles: CandleData[]): IndicatorPoint[] {
  if (candles.length === 0) return [];
  const results: IndicatorPoint[] = [];

  let cumulativeTypicalVol = 0;
  let cumulativeVol = 0;

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const typicalPrice = (c.high + c.low + c.close) / 3;
    const vol = c.volume > 0 ? c.volume : 1;

    cumulativeTypicalVol += typicalPrice * vol;
    cumulativeVol += vol;

    results.push({
      time: c.time,
      value: cumulativeTypicalVol / cumulativeVol,
    });
  }
  return results;
}

/**
 * Bollinger Bands (BB)
 */
export function calculateBollingerBands(
  candles: CandleData[],
  period: number = 20,
  stdDevMultiplier: number = 2.0
): BollingerBandsPoint[] {
  if (candles.length < period) return [];
  const results: BollingerBandsPoint[] = [];

  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += candles[i - j].close;
    }
    const middle = sum / period;

    let varianceSum = 0;
    for (let j = 0; j < period; j++) {
      varianceSum += Math.pow(candles[i - j].close - middle, 2);
    }
    const stdDev = Math.sqrt(varianceSum / period);

    results.push({
      time: candles[i].time,
      middle,
      upper: middle + stdDevMultiplier * stdDev,
      lower: middle - stdDevMultiplier * stdDev,
    });
  }
  return results;
}

/**
 * Relative Strength Index (RSI - Wilder's smoothed 14-period)
 */
export function calculateRSI(candles: CandleData[], period: number = 14): IndicatorPoint[] {
  if (candles.length <= period) return [];
  const results: IndicatorPoint[] = [];

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = candles[i].close - candles[i - 1].close;
    if (change >= 0) gains += change;
    else losses += Math.abs(change);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  let rsi = 100 - 100 / (1 + rs);
  results.push({ time: candles[period].time, value: rsi });

  for (let i = period + 1; i < candles.length; i++) {
    const change = candles[i].close - candles[i - 1].close;
    const currentGain = change >= 0 ? change : 0;
    const currentLoss = change < 0 ? Math.abs(change) : 0;

    avgGain = (avgGain * (period - 1) + currentGain) / period;
    avgLoss = (avgLoss * (period - 1) + currentLoss) / period;

    rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi = 100 - 100 / (1 + rs);

    results.push({
      time: candles[i].time,
      value: rsi,
    });
  }
  return results;
}

/**
 * Moving Average Convergence Divergence (MACD)
 */
export function calculateMACD(
  candles: CandleData[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDPoint[] {
  if (candles.length < slowPeriod + signalPeriod) return [];

  const fastEMA = calculateEMA(candles, fastPeriod);
  const slowEMA = calculateEMA(candles, slowPeriod);

  // Align fast and slow by time
  const slowTimeMap = new Map<number, number>();
  slowEMA.forEach((p) => slowTimeMap.set(p.time, p.value));

  const macdLinePoints: IndicatorPoint[] = [];
  for (const fast of fastEMA) {
    const slowVal = slowTimeMap.get(fast.time);
    if (slowVal !== undefined) {
      macdLinePoints.push({
        time: fast.time,
        value: fast.value - slowVal,
      });
    }
  }

  if (macdLinePoints.length < signalPeriod) return [];

  // Calculate signal EMA over macdLinePoints
  const kSignal = 2 / (signalPeriod + 1);
  let sum = 0;
  for (let i = 0; i < signalPeriod; i++) {
    sum += macdLinePoints[i].value;
  }
  let prevSignal = sum / signalPeriod;

  const results: MACDPoint[] = [];
  results.push({
    time: macdLinePoints[signalPeriod - 1].time,
    macd: macdLinePoints[signalPeriod - 1].value,
    signal: prevSignal,
    histogram: macdLinePoints[signalPeriod - 1].value - prevSignal,
  });

  for (let i = signalPeriod; i < macdLinePoints.length; i++) {
    const curMACD = macdLinePoints[i].value;
    const curSignal = curMACD * kSignal + prevSignal * (1 - kSignal);
    results.push({
      time: macdLinePoints[i].time,
      macd: curMACD,
      signal: curSignal,
      histogram: curMACD - curSignal,
    });
    prevSignal = curSignal;
  }

  return results;
}

/**
 * Average True Range (ATR)
 */
export function calculateATR(candles: CandleData[], period: number = 14): IndicatorPoint[] {
  if (candles.length <= period) return [];
  const results: IndicatorPoint[] = [];

  const trValues: number[] = [];
  trValues.push(candles[0].high - candles[0].low);

  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const prevC = candles[i - 1];
    const tr = Math.max(
      c.high - c.low,
      Math.abs(c.high - prevC.close),
      Math.abs(c.low - prevC.close)
    );
    trValues.push(tr);
  }

  let atrSum = 0;
  for (let i = 0; i < period; i++) {
    atrSum += trValues[i];
  }
  let prevATR = atrSum / period;
  results.push({ time: candles[period - 1].time, value: prevATR });

  for (let i = period; i < candles.length; i++) {
    const curATR = (prevATR * (period - 1) + trValues[i]) / period;
    results.push({
      time: candles[i].time,
      value: curATR,
    });
    prevATR = curATR;
  }

  return results;
}

/**
 * Stochastic Oscillator (%K, %D)
 */
export function calculateStochastic(
  candles: CandleData[],
  kPeriod: number = 14,
  dPeriod: number = 3
): StochasticPoint[] {
  if (candles.length < kPeriod + dPeriod) return [];

  const rawK: IndicatorPoint[] = [];

  for (let i = kPeriod - 1; i < candles.length; i++) {
    let highestHigh = -Infinity;
    let lowestLow = Infinity;

    for (let j = 0; j < kPeriod; j++) {
      const c = candles[i - j];
      if (c.high > highestHigh) highestHigh = c.high;
      if (c.low < lowestLow) lowestLow = c.low;
    }

    const range = highestHigh - lowestLow;
    const k = range === 0 ? 50 : ((candles[i].close - lowestLow) / range) * 100;
    rawK.push({ time: candles[i].time, value: k });
  }

  // Calculate %D as SMA of %K
  const results: StochasticPoint[] = [];
  for (let i = dPeriod - 1; i < rawK.length; i++) {
    let sumD = 0;
    for (let j = 0; j < dPeriod; j++) {
      sumD += rawK[i - j].value;
    }
    results.push({
      time: rawK[i].time,
      k: rawK[i].value,
      d: sumD / dPeriod,
    });
  }

  return results;
}

/**
 * Supertrend (ATR-based trend line)
 */
export function calculateSupertrend(
  candles: CandleData[],
  period: number = 10,
  multiplier: number = 3.0
): SupertrendPoint[] {
  if (candles.length <= period) return [];

  const atrPoints = calculateATR(candles, period);
  const atrMap = new Map<number, number>();
  atrPoints.forEach((p) => atrMap.set(p.time, p.value));

  const results: SupertrendPoint[] = [];
  let prevTrend: 1 | -1 = 1;
  let prevUpper = 0;
  let prevLower = 0;

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const atr = atrMap.get(c.time);
    if (!atr) continue;

    const hl2 = (c.high + c.low) / 2;
    let basicUpper = hl2 + multiplier * atr;
    let basicLower = hl2 - multiplier * atr;

    let finalUpper = basicUpper;
    let finalLower = basicLower;

    if (i > 0 && candles[i - 1].close <= prevUpper) {
      finalUpper = Math.min(basicUpper, prevUpper);
    }
    if (i > 0 && candles[i - 1].close >= prevLower) {
      finalLower = Math.max(basicLower, prevLower);
    }

    let trend: 1 | -1 = prevTrend;
    if (trend === 1 && c.close < finalLower) {
      trend = -1;
    } else if (trend === -1 && c.close > finalUpper) {
      trend = 1;
    }

    const value = trend === 1 ? finalLower : finalUpper;
    results.push({
      time: c.time,
      value,
      trend,
    });

    prevTrend = trend;
    prevUpper = finalUpper;
    prevLower = finalLower;
  }

  return results;
}
