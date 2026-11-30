import { WebSocketServer, WebSocket } from "ws";

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`[THIRUFX Streaming Server] WebSocket server listening on port ${PORT}...`);

const symbols = [
  { symbol: "EURUSD", price: 1.08450, digits: 5 },
  { symbol: "GBPUSD", price: 1.29320, digits: 5 },
  { symbol: "USDJPY", price: 154.280, digits: 3 },
  { symbol: "XAUUSD", price: 2742.80, digits: 2 },
  { symbol: "BTCUSD", price: 91450.00, digits: 2 },
];

wss.on("connection", (ws: WebSocket) => {
  console.log("[THIRUFX Stream] Client connected to live tick stream.");

  ws.send(JSON.stringify({
    type: "WELCOME",
    message: "THIRUFX Institutional Market Data Stream Connected",
    symbols: symbols.map((s) => s.symbol),
  }));

  const interval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
      const delta = (Math.random() - 0.49) * 0.0004 * randomSymbol.price;
      randomSymbol.price = Number((randomSymbol.price + delta).toFixed(randomSymbol.digits));

      ws.send(JSON.stringify({
        type: "TICK",
        symbol: randomSymbol.symbol,
        price: randomSymbol.price,
        timestamp: Date.now(),
      }));
    }
  }, 1000);

  ws.on("close", () => {
    clearInterval(interval);
    console.log("[THIRUFX Stream] Client disconnected.");
  });
});
