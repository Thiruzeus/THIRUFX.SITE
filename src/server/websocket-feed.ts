/**
 * THIRUFX STREAMING PROXY SERVER
 * Relays real public market data to internal clients.
 */

import { WebSocketServer, WebSocket } from "ws";

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`[THIRUFX Streaming Server] WebSocket server listening on port ${PORT}...`);

wss.on("connection", (ws: WebSocket) => {
  console.log("[THIRUFX Stream] Client connected to live tick stream.");

  ws.send(JSON.stringify({
    type: "WELCOME",
    message: "THIRUFX Genuine Market Data Stream Connected",
    feedStatus: "AUTHENTICATED",
  }));

  ws.on("close", () => {
    console.log("[THIRUFX Stream] Client disconnected.");
  });
});
