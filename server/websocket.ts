import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import { storage } from "./storage";
import { log } from "./vite";

let wss: WebSocketServer;

// Object to store active connections and their metadata
const clients: Map<WebSocket, { userId?: number, isScorekeeping?: boolean }> = new Map();

export function setupWebSocketServer(server: Server) {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    log("WebSocket client connected", "ws");
    
    // Initialize client metadata
    clients.set(ws, {});

    // Handle messages from client
    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        switch (data.type) {
          case "IDENTIFY":
            // Client identifying itself
            clients.set(ws, { 
              userId: data.userId,
              isScorekeeping: data.isScorekeeping 
            });
            log(`Client identified: userId=${data.userId}, isScorekeeping=${data.isScorekeeping}`, "ws");
            break;
            
          case "SCOREKEEPING_UPDATE":
            // Update game status
            if (data.gameStatus) {
              const updatedStatus = await storage.updateGameStatusData({
                gameId: data.gameStatus.gameId,
                inning: data.gameStatus.inning,
                isTop: data.gameStatus.isTop,
                homeScore: data.gameStatus.homeScore,
                awayScore: data.gameStatus.awayScore,
                outs: data.gameStatus.outs,
                firstBase: data.gameStatus.bases?.first || false,
                secondBase: data.gameStatus.bases?.second || false,
                thirdBase: data.gameStatus.bases?.third || false,
              });
              
              // Broadcast update to all clients
              broadcastGameUpdate({
                type: "GAME_UPDATE",
                gameStatus: {
                  gameId: updatedStatus.gameId,
                  inning: updatedStatus.inning,
                  isTop: updatedStatus.isTop,
                  homeTeam: data.gameStatus.homeTeam,
                  awayTeam: data.gameStatus.awayTeam,
                  homeScore: updatedStatus.homeScore,
                  awayScore: updatedStatus.awayScore,
                  outs: updatedStatus.outs,
                  bases: {
                    first: updatedStatus.firstBase,
                    second: updatedStatus.secondBase,
                    third: updatedStatus.thirdBase
                  }
                }
              });
            }
            break;
            
          case "GAME_EVENT":
            // Record a game event
            if (data.gameId && data.playerId && data.eventType) {
              await storage.createGameStat({
                gameId: data.gameId,
                playerId: data.playerId,
                inning: data.inning,
                isTop: data.isTop,
                eventType: data.eventType,
                eventDetail: data.eventDetail
              });
              
              // Broadcast event to all clients
              broadcastToAll({
                type: "GAME_EVENT_RECORDED",
                gameId: data.gameId,
                eventType: data.eventType,
                timestamp: new Date()
              });
            }
            break;
            
          case "NEW_MESSAGE":
            // New team message
            if (data.content && data.senderId) {
              const sender = await storage.getUser(data.senderId);
              if (sender) {
                const message = await storage.createMessage({
                  senderId: sender.id,
                  senderName: sender.name,
                  content: data.content
                });
                
                // Update read count (mock for demo purposes)
                const totalRecipients = 25;
                const readCount = 1; // Just the sender has read it
                
                await storage.updateMessageRecipients(message.id, readCount, totalRecipients);
                
                // Broadcast message to all clients
                broadcastToAll({
                  type: "NEW_MESSAGE",
                  message: {
                    ...message,
                    readCount,
                    totalRecipients
                  }
                });
              }
            }
            break;
        }
      } catch (error) {
        log(`WebSocket error: ${error}`, "ws");
      }
    });

    // Handle disconnection
    ws.on("close", () => {
      log("WebSocket client disconnected", "ws");
      clients.delete(ws);
    });
    
    // Send initial connection confirmation
    ws.send(JSON.stringify({ 
      type: "CONNECTED",
      timestamp: new Date()
    }));
  });

  log("WebSocket server initialized", "ws");
  return wss;
}

// Broadcast a message to all connected clients
function broadcastToAll(message: any) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  });
}

// Broadcast game updates only to clients that are interested in them
function broadcastGameUpdate(gameUpdate: any) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      // Always send to scorekeeping clients
      const metadata = clients.get(client);
      client.send(JSON.stringify(gameUpdate));
    }
  });
}

// Get the WebSocket server instance
export function getWebSocketServer() {
  return wss;
}
