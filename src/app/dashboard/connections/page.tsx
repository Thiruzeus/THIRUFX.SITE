"use client";

import React, { useState } from "react";
import {
  Radio,
  Wifi,
  WifiOff,
  AlertTriangle,
  RefreshCw,
  Key,
  Shield,
  Server,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { biQuoteProvider } from "@/services/biquote-provider";
import { MARKET_DATA_PROVIDERS, MarketDataProviderId, MarketDataProviderInfo } from "@/server/cme/providers";

export default function MarketDataConnectionsPage() {
  const {
    biQuoteStatus,
    quotes,
    activeSymbol,
    mt5Status,
    connectMT5Bridge,
    disconnectMT5Bridge,
    refreshLiveAccountData,
    cmeConnection,
    connectCME,
    disconnectCME,
  } = usePlatform();

  // BiQuote manual test state
  const [testingBq, setTestingBq] = useState(false);
  const [bqTestResult, setBqTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  // MT5 Local Bridge state (ephemeral bearer token only — NEVER broker password)
  const [bridgeUrl, setBridgeUrl] = useState(mt5Status.bridgeUrl || "http://127.0.0.1:8765");
  const [bridgeToken, setBridgeToken] = useState("");
  const [mt5Testing, setMt5Testing] = useState(false);
  const [mt5Msg, setMt5Msg] = useState<{ ok: boolean; message: string } | null>(null);

  // Optional CME / L2 Authorized Adapter credentials modal
  const [providers, setProviders] = useState<Record<MarketDataProviderId, MarketDataProviderInfo>>(() => ({
    ...MARKET_DATA_PROVIDERS,
  }));
  const [activeModal, setActiveModal] = useState<MarketDataProviderId | null>(null);
  const [cmeApiKey, setCmeApiKey] = useState(cmeConnection.apiKey || "");
  const [cmeApiSecret, setCmeApiSecret] = useState(cmeConnection.apiSecret || "");
  const [cmeSenderCompId, setCmeSenderCompId] = useState(cmeConnection.senderCompId || "");
  const [authNotification, setAuthNotification] = useState<string | null>(null);

  const activeQuote = quotes[activeSymbol];
  const sampleQuotes = Object.values(quotes).slice(0, 8);

  const handleTestBiQuote = async () => {
    setTestingBq(true);
    setBqTestResult(null);
    const res = await biQuoteProvider.reconnectManual();
    setBqTestResult(res);
    setTestingBq(false);
  };

  const handleDisconnectBiQuote = async () => {
    await biQuoteProvider.disconnectManual();
    setBqTestResult({
      ok: true,
      message: "BiQuote SignalR disconnected. Live chart & quote streams halted.",
    });
  };

  const handleConnectMT5 = async (e: React.FormEvent) => {
    e.preventDefault();
    setMt5Testing(true);
    setMt5Msg(null);
    const res = await connectMT5Bridge(bridgeUrl, bridgeToken);
    setMt5Msg(res);
    setMt5Testing(false);
  };

  const handleDisconnectMT5 = async () => {
    await disconnectMT5Bridge();
    setBridgeToken("");
    setMt5Msg({ ok: true, message: "MT5 Local Bridge disconnected." });
  };

  const handleSaveCme = async (id: MarketDataProviderId) => {
    const result = await connectCME(cmeApiKey, cmeApiSecret, cmeSenderCompId);
    setAuthNotification(result.message);
    if (result.success) {
      setProviders((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          status: "ACTIVE",
          feedType: "REAL-TIME",
          isLicensed: true,
          latencyMs: 14,
          lastHeartbeat: Date.now(),
        },
      }));
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#242B38]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-accent font-bold text-[11px] uppercase tracking-wider">
            <Radio className="w-3.5 h-3.5" />
            <span>Infrastructure & Broker Connections Hub</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-tight text-[#E8EDF5]">
            Data Feeds, SignalR & Execution Bridges
          </h1>
          <p className="text-[#8B95A7] font-sans text-xs">
            Inspect live BiQuote SignalR streaming diagnostics, REST historical health, API error logs, and authenticated MT5 broker bridges.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTestBiQuote}
            disabled={testingBq}
            className="btn-primary px-3.5 py-2 text-xs flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingBq ? "animate-spin" : ""}`} />
            <span>Test BiQuote Connection</span>
          </button>
          {biQuoteStatus.status === "CONNECTED" && (
            <button
              onClick={handleDisconnectBiQuote}
              className="btn-danger px-3 py-2 text-xs flex items-center gap-1.5"
            >
              <WifiOff className="w-3.5 h-3.5" />
              <span>Disconnect Feed</span>
            </button>
          )}
        </div>
      </div>

      {/* SECTION 1: BIQUOTE SIGNALR & REST DIAGNOSTICS (Part 14) */}
      <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242B38] pb-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                biQuoteStatus.status === "CONNECTED"
                  ? "bg-trade-up animate-pulse"
                  : biQuoteStatus.status === "CONNECTING" || biQuoteStatus.status === "RECONNECTING"
                  ? "bg-trade-warn"
                  : "bg-trade-down"
              }`}
            />
            <div>
              <h2 className="font-display text-lg uppercase text-[#E8EDF5]">
                BiQuote Market Data Feed (REST + SignalR)
              </h2>
              <div className="text-[10px] text-[#8B95A7]">
                Hub: https://biquote.io/hubs/tick · Indicative L1 Bid/Ask & OHLC
              </div>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border ${
              biQuoteStatus.status === "CONNECTED"
                ? "bg-trade-up/10 border-trade-up/30 text-trade-up"
                : biQuoteStatus.status === "RECONNECTING" || biQuoteStatus.status === "CONNECTING"
                ? "bg-trade-warn/10 border-trade-warn/30 text-trade-warn"
                : "bg-trade-down/10 border-trade-down/30 text-trade-down"
            }`}
          >
            SignalR: {biQuoteStatus.status}
          </span>
        </div>

        {bqTestResult && (
          <div
            className={`p-3 rounded border text-xs flex items-center gap-2 ${
              bqTestResult.ok
                ? "bg-trade-up/10 border-trade-up/30 text-trade-up"
                : "bg-trade-down/10 border-trade-down/30 text-trade-down"
            }`}
          >
            {bqTestResult.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{bqTestResult.message}</span>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 tabular-nums">
          <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
            <span className="text-[9px] text-[#8B95A7] uppercase block">BiQuote Status</span>
            <span className="font-bold text-[#E8EDF5]">{biQuoteStatus.status}</span>
          </div>
          <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
            <span className="text-[9px] text-[#8B95A7] uppercase block">Subscribed Symbols</span>
            <span className="font-bold text-[#E8EDF5]">
              {biQuoteStatus.subscribedSymbols.length} instruments
            </span>
          </div>
          <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
            <span className="text-[9px] text-[#8B95A7] uppercase block">Last Tick Symbol</span>
            <span className="font-bold text-accent">
              {biQuoteStatus.lastTickSymbol || "--"}
            </span>
          </div>
          <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
            <span className="text-[9px] text-[#8B95A7] uppercase block">Last Update</span>
            <span className="font-bold text-[#E8EDF5]">
              {biQuoteStatus.lastTickReceivedAt
                ? new Date(biQuoteStatus.lastTickReceivedAt).toLocaleTimeString("en-US")
                : "--"}
            </span>
          </div>
          <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
            <span className="text-[9px] text-[#8B95A7] uppercase block">Quote Freshness</span>
            <span className="font-bold text-[#E8EDF5]">
              {activeQuote?.quoteAgeSeconds !== null && activeQuote?.quoteAgeSeconds !== undefined
                ? `${activeQuote.quoteAgeSeconds}s (${activeQuote.dataStatus})`
                : "--"}
            </span>
          </div>
          <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38]">
            <span className="text-[9px] text-[#8B95A7] uppercase block">Reconnects / OHLC</span>
            <span className="font-bold text-[#E8EDF5]">
              {biQuoteStatus.reconnectCount} / {biQuoteStatus.historicalStatus}
            </span>
          </div>
        </div>

        {/* Subscribed Instruments & Live Sources */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-3 rounded bg-[#0B0E14] border border-[#242B38] space-y-2">
            <div className="text-[10px] font-bold text-[#8B95A7] uppercase">
              Subscribed Instruments ({biQuoteStatus.subscribedSymbols.length}) & Candle Streams (
              {biQuoteStatus.subscribedCandleStreams.length})
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {biQuoteStatus.subscribedSymbols.map((sym) => {
                const q = quotes[sym];
                return (
                  <span
                    key={sym}
                    className="px-2 py-0.5 rounded bg-[#151A24] border border-[#242B38] text-[10px] text-[#E8EDF5]"
                  >
                    {sym}{" "}
                    <span className="text-[#8B95A7]">
                      ({q?.source || "pending"} · {q?.dataStatus || "WAIT"})
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="p-3 rounded bg-[#0B0E14] border border-[#242B38] space-y-2">
            <div className="text-[10px] font-bold text-[#8B95A7] uppercase">
              Latest Provider Quotes Sample
            </div>
            <div className="space-y-1 max-h-28 overflow-y-auto tabular-nums">
              {sampleQuotes.length === 0 ? (
                <div className="text-[#8B95A7] text-[10px]">No quotes received yet.</div>
              ) : (
                sampleQuotes.map((q) => (
                  <div
                    key={q.symbol}
                    className="flex items-center justify-between text-[10px] border-b border-[#242B38]/40 pb-0.5"
                  >
                    <span className="font-bold text-[#E8EDF5]">{q.symbol}</span>
                    <span className="text-[#8B95A7]">{q.source}</span>
                    <span className="text-[#E8EDF5]">
                      {q.bid ?? "--"} / {q.ask ?? "--"}
                    </span>
                    <span
                      className={
                        q.dataStatus === "LIVE"
                          ? "text-trade-up font-bold"
                          : "text-trade-warn font-bold"
                      }
                    >
                      {q.dataStatus}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* API Error Log */}
        <div className="p-3 rounded bg-[#0B0E14] border border-[#242B38] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#8B95A7] uppercase">
              API & Stream Error Log ({biQuoteStatus.errors.length})
            </span>
            <span className="text-[10px] text-[#8B95A7]">
              Last Heartbeat:{" "}
              {biQuoteStatus.lastHeartbeatAt
                ? new Date(biQuoteStatus.lastHeartbeatAt).toLocaleTimeString("en-US")
                : "None"}
            </span>
          </div>
          {biQuoteStatus.errors.length === 0 ? (
            <div className="text-[10px] text-trade-up">No BiQuote API or SignalR errors recorded.</div>
          ) : (
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {biQuoteStatus.errors.map((err) => (
                <div
                  key={err.id}
                  className="text-[10px] text-trade-down bg-trade-down/5 border border-trade-down/20 rounded px-2 py-1 flex justify-between gap-2"
                >
                  <span>
                    [{err.endpoint}] {err.status ? `HTTP ${err.status}: ` : ""}
                    {err.message}
                  </span>
                  <span className="text-[#8B95A7] shrink-0">
                    {new Date(err.timestamp).toLocaleTimeString("en-US")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: METATRADER 5 LOCAL BRIDGE (LIVE BROKER EXECUTION - Part 7.2) */}
      <div className="p-5 rounded bg-[#10141D] border border-[#242B38] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242B38] pb-3">
          <div>
            <h2 className="font-display text-lg uppercase text-[#E8EDF5]">
              MetaTrader 5 Local Broker Bridge (Live Execution Adapter)
            </h2>
            <p className="text-[10px] text-[#8B95A7]">
              Connects to a user-hosted authenticated MT5 HTTP bridge. Broker passwords are NEVER sent to or stored in frontend code.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border ${
              mt5Status.connected
                ? "bg-trade-up/10 border-trade-up/30 text-trade-up"
                : "bg-[#151A24] border-[#242B38] text-[#8B95A7]"
            }`}
          >
            {mt5Status.connected
              ? `CONNECTED #${mt5Status.accountNumber || "MT5"}`
              : "DISCONNECTED"}
          </span>
        </div>

        <form onSubmit={handleConnectMT5} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div>
            <label className="text-[10px] text-[#8B95A7] uppercase block mb-1">
              Local Bridge URL
            </label>
            <input
              type="url"
              value={bridgeUrl}
              onChange={(e) => setBridgeUrl(e.target.value)}
              placeholder="http://127.0.0.1:8765"
              className="w-full bg-[#151A24] border border-[#242B38] rounded px-3 py-2 text-white text-xs focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="text-[10px] text-[#8B95A7] uppercase block mb-1">
              Session Bearer Token (Not Broker Password)
            </label>
            <input
              type="password"
              value={bridgeToken}
              onChange={(e) => setBridgeToken(e.target.value)}
              placeholder="Optional bridge bearer token..."
              className="w-full bg-[#151A24] border border-[#242B38] rounded px-3 py-2 text-white text-xs focus:outline-none focus:border-accent"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={mt5Testing}
              className="btn-primary px-4 py-2 text-xs flex-1"
            >
              {mt5Testing ? "Connecting..." : mt5Status.connected ? "Reconnect MT5" : "Connect MT5 Bridge"}
            </button>
            {mt5Status.connected && (
              <>
                <button
                  type="button"
                  onClick={() => refreshLiveAccountData()}
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  Sync
                </button>
                <button
                  type="button"
                  onClick={handleDisconnectMT5}
                  className="btn-danger px-3 py-2 text-xs"
                >
                  Disconnect
                </button>
              </>
            )}
          </div>
        </form>

        {mt5Msg && (
          <div
            className={`p-2.5 rounded border text-xs ${
              mt5Msg.ok
                ? "bg-trade-up/10 border-trade-up/30 text-trade-up"
                : "bg-trade-down/10 border-trade-down/30 text-trade-down"
            }`}
          >
            {mt5Msg.message}
          </div>
        )}

        {mt5Status.lastError && !mt5Msg && (
          <div className="p-2.5 rounded border border-trade-down/30 bg-trade-down/10 text-trade-down text-xs">
            Last Bridge Error: {mt5Status.lastError}
          </div>
        )}
      </div>

      {/* SECTION 3: PUBLIC DATA RIGHTS & LICENSING COMPLIANCE (Part 17) */}
      <div className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-trade-warn font-semibold text-xs">
            <Shield className="w-4 h-4 text-trade-warn" />
            <span className="uppercase">BiQuote Public Data Rights & Attribution Notice</span>
          </div>
          <a
            href="https://biquote.io/terms.html"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline flex items-center gap-1 text-[10px]"
          >
            <span>BiQuote Terms</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <p className="text-[#8B95A7] font-sans text-xs leading-relaxed">
          Per BiQuote Terms of Use (updated 30 Sep 2026), displaying current/historical prices, charting, and derived analytics inside commercial or private applications is permitted without an API key (REST limit 15,000 req/min/IP; SignalR preferred). Raw feed resale/redistribution is prohibited. All BiQuote quotes are <span className="text-[#E8EDF5] font-semibold">third-party indicative quotes</span> with source attribution preserved per instrument and are never presented as official exchange-licensed or guaranteed tradable prices.
        </p>
      </div>

      {/* SECTION 4: OPTIONAL L2 / CME ADAPTERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(["cme-direct", "cme-distributor"] as MarketDataProviderId[]).map((pid) => {
          const prov = providers[pid];
          return (
            <div key={pid} className="p-4 rounded bg-[#10141D] border border-[#242B38] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base uppercase text-[#E8EDF5]">{prov.name}</h3>
                  <div className="text-[10px] text-[#8B95A7]">
                    {prov.sourceType} · {prov.protocol}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#151A24] border border-[#242B38] text-[10px] text-[#8B95A7]">
                  {prov.status}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#242B38]">
                <span className="text-[10px] text-[#8B95A7]">{prov.entitlementRequired}</span>
                <button
                  onClick={() => setActiveModal(pid)}
                  className="btn-secondary px-3 py-1 text-[11px] flex items-center gap-1"
                >
                  <Key className="w-3 h-3 text-accent" />
                  <span>Configure</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CME Credentials Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#10141D] border border-[#242B38] rounded p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#242B38]">
              <h3 className="font-display text-base uppercase text-[#E8EDF5]">
                Configure Authorized L2 / CME Adapter
              </h3>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setAuthNotification(null);
                }}
                className="text-[#8B95A7] hover:text-white"
              >
                ✕
              </button>
            </div>
            {authNotification && (
              <div className="p-2.5 rounded bg-[#151A24] border border-[#242B38] text-xs text-[#E8EDF5]">
                {authNotification}
              </div>
            )}
            <div className="space-y-2.5">
              <input
                type="text"
                value={cmeSenderCompId}
                onChange={(e) => setCmeSenderCompId(e.target.value)}
                placeholder="SenderCompID"
                className="w-full bg-[#151A24] border border-[#242B38] rounded px-3 py-2 text-white text-xs"
              />
              <input
                type="password"
                value={cmeApiKey}
                onChange={(e) => setCmeApiKey(e.target.value)}
                placeholder="API Key"
                className="w-full bg-[#151A24] border border-[#242B38] rounded px-3 py-2 text-white text-xs"
              />
              <input
                type="password"
                value={cmeApiSecret}
                onChange={(e) => setCmeApiSecret(e.target.value)}
                placeholder="API Secret"
                className="w-full bg-[#151A24] border border-[#242B38] rounded px-3 py-2 text-white text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  disconnectCME();
                  setActiveModal(null);
                }}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Disconnect
              </button>
              <button
                onClick={() => handleSaveCme(activeModal)}
                className="btn-primary px-4 py-1.5 text-xs"
              >
                Save Credentials
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
