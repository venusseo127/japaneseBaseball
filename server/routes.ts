import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupWebSocketServer } from "./websocket";
import { insertUserSchema, insertTeamSchema, insertPlayerSchema, insertGameSchema, insertMessageSchema, insertFanMessageSchema, insertGameStatusSchema, insertGameStatSchema } from "@shared/schema";
import { z } from "zod";
import { authenticateToken, AuthenticatedRequest } from "./middleware/auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Setup WebSocket server
  setupWebSocketServer(httpServer);

  // API Routes
  // ----- Users -----
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Don't return password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // ----- Teams -----
  app.post("/api/teams", async (req, res) => {
    try {
      const teamData = insertTeamSchema.parse(req.body);
      const team = await storage.createTeam(teamData);
      res.status(201).json(team);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to create team" });
    }
  });

  app.get("/api/teams", async (req, res) => {
    try {
      const teams = await storage.getTeams();
      res.json(teams);
    } catch (error) {
      res.status(500).json({ message: "Failed to get teams" });
    }
  });

  app.get("/api/teams/list", async (req, res) => {
    try {
      const teams = await storage.getTeams();
      const teamsList = teams.map(team => ({
        id: team.id,
        name: team.name
      }));
      res.json(teamsList);
    } catch (error) {
      res.status(500).json({ message: "Failed to get teams list" });
    }
  });

  app.get("/api/team/current", async (req, res) => {
    try {
      // For demo purposes, return the first team
      const teams = await storage.getTeams();
      if (teams.length > 0) {
        res.json(teams[0]);
      } else {
        // Create a default team if none exists
        const defaultTeam = await storage.createTeam({
          name: "東京イーグルス少年野球チーム",
          logo: ""
        });
        res.json(defaultTeam);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get current team" });
    }
  });

  // ----- Players -----
  app.post("/api/players", async (req, res) => {
    try {
      // For this demo, we'll assume we're adding players to the first team
      const teams = await storage.getTeams();
      if (teams.length === 0) {
        return res.status(404).json({ message: "No teams found" });
      }
      
      const teamId = teams[0].id;
      
      const playerData = {
        ...req.body,
        teamId,
      };
      
      const validatedPlayerData = insertPlayerSchema.parse(playerData);
      const player = await storage.createPlayer(validatedPlayerData);
      res.status(201).json(player);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to create player" });
    }
  });

  app.get("/api/players", async (req, res) => {
    try {
      const players = await storage.getPlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ message: "Failed to get players" });
    }
  });

  // ----- Games -----
  app.post("/api/games", async (req, res) => {
    try {
      // For this demo, we'll assume home team is always the first team
      const teams = await storage.getTeams();
      if (teams.length === 0) {
        return res.status(404).json({ message: "No teams found" });
      }
      
      const homeTeamId = teams[0].id;
      const homeTeamName = teams[0].name;
      
      // Find or create the away team
      const awayTeamName = req.body.awayTeam;
      let awayTeam = teams.find(team => team.name === awayTeamName);
      
      if (!awayTeam) {
        awayTeam = await storage.createTeam({
          name: awayTeamName,
          logo: ""
        });
      }
      
      const gameData = {
        homeTeamId,
        awayTeamId: awayTeam.id,
        homeTeamName,
        awayTeamName,
        date: req.body.date,
        time: req.body.time,
        location: req.body.location,
      };
      
      const validatedGameData = insertGameSchema.parse(gameData);
      const game = await storage.createGame(validatedGameData);
      res.status(201).json(game);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to create game" });
    }
  });

  app.get("/api/games/upcoming", async (req, res) => {
    try {
      const games = await storage.getUpcomingGames();
      res.json(games);
    } catch (error) {
      res.status(500).json({ message: "Failed to get upcoming games" });
    }
  });

  app.get("/api/games/recent", async (req, res) => {
    try {
      const games = await storage.getRecentGames();
      res.json(games);
    } catch (error) {
      res.status(500).json({ message: "Failed to get recent games" });
    }
  });

  // ----- Game Scorekeeping -----
  app.post("/api/games/:id/start-scoring", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const gameId = req.params.id;
      const game = await storage.getGame(gameId);
      
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      // If we're in practice mode
      if (req.params.id === "practice") {
        const gameStatus = await storage.createGameStatus({
          gameId: "practice",
          inning: 1,
          isTop: true,
          homeScore: 0,
          awayScore: 0,
          outs: 0,
          firstBase: false,
          secondBase: false,
          thirdBase: false,
        });
        return res.status(200).json(gameStatus);
      }
      
      // Check if game status already exists
      const existingStatus = await storage.getGameStatusByGameId(gameId);
      
      if (existingStatus) {
        return res.status(200).json(existingStatus);
      }
      
      // Create game status
      const gameStatus = await storage.createGameStatus({
        gameId,
        inning: 1,
        isTop: true,
        homeScore: 0,
        awayScore: 0,
        outs: 0,
        firstBase: false,
        secondBase: false,
        thirdBase: false,
      });
      
      // Update game status to live
      await storage.updateGameStatus(gameId, "live");
      
      res.status(200).json(gameStatus);
    } catch (error) {
      res.status(500).json({ message: "Failed to start scoring" });
    }
  });

  app.post("/api/games/:id/end-scoring", async (req, res) => {
    try {
      const gameId = parseInt(req.params.id);
      
      // If we're in practice mode
      if (gameId === 0 || req.params.id === "practice") {
        await storage.deleteGameStatus(0);
        return res.status(200).json({ message: "Scoring ended" });
      }
      
      const game = await storage.getGame(gameId);
      
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      // Get current game status
      const gameStatus = await storage.getGameStatusByGameId(gameId);
      
      if (!gameStatus) {
        return res.status(404).json({ message: "Game status not found" });
      }
      
      // Update game with final score
      await storage.updateGameScore(gameId, gameStatus.homeScore, gameStatus.awayScore);
      
      // Update game status to completed
      await storage.updateGameStatus(gameId, "completed");
      
      // Delete game status
      await storage.deleteGameStatus(gameId);
      
      res.status(200).json({ message: "Scoring ended" });
    } catch (error) {
      res.status(500).json({ message: "Failed to end scoring" });
    }
  });

  app.post("/api/games/:id/update-status", async (req, res) => {
    try {
      const gameId = parseInt(req.params.id);
      
      // If we're in practice mode
      if (gameId === 0 || req.params.id === "practice") {
        const gameStatusData = {
          gameId: 0,
          ...req.body
        };
        
        const validatedGameStatusData = insertGameStatusSchema.parse(gameStatusData);
        const gameStatus = await storage.updateGameStatusData(validatedGameStatusData);
        return res.status(200).json(gameStatus);
      }
      
      const game = await storage.getGame(gameId);
      
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      const gameStatusData = {
        gameId,
        ...req.body
      };
      
      const validatedGameStatusData = insertGameStatusSchema.parse(gameStatusData);
      const gameStatus = await storage.updateGameStatusData(validatedGameStatusData);
      
      res.status(200).json(gameStatus);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to update game status" });
    }
  });

  app.post("/api/games/:id/record-stat", async (req, res) => {
    try {
      const gameId = parseInt(req.params.id);
      
      // If we're in practice mode, don't record stats
      if (gameId === 0 || req.params.id === "practice") {
        return res.status(200).json({ message: "Stats not recorded in practice mode" });
      }
      
      const game = await storage.getGame(gameId);
      
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      const gameStatData = {
        gameId,
        ...req.body
      };
      
      const validatedGameStatData = insertGameStatSchema.parse(gameStatData);
      const gameStat = await storage.createGameStat(validatedGameStatData);
      
      res.status(201).json(gameStat);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to record game stat" });
    }
  });

  // ----- Messages -----
  app.post("/api/messages", async (req, res) => {
    try {
      // For this demo, we'll assume sender is the first user
      const users = await storage.getUsers();
      
      let senderId = 1;
      let senderName = "鈴木 コーチ";
      
      if (users.length > 0) {
        senderId = users[0].id;
        senderName = users[0].name;
      }
      
      const messageData = {
        senderId,
        senderName,
        content: req.body.content,
      };
      
      const validatedMessageData = insertMessageSchema.parse(messageData);
      const message = await storage.createMessage(validatedMessageData);
      
      // Update read count
      const totalRecipients = 25; // Mock value
      const readCount = Math.floor(Math.random() * (totalRecipients - 1)) + 1;
      
      await storage.updateMessageRecipients(message.id, readCount, totalRecipients);
      
      res.status(201).json({
        ...message,
        readCount,
        totalRecipients
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get("/api/messages", async (req, res) => {
    try {
      const messages = await storage.getMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  // ----- Fan Messages -----
  app.post("/api/fan-messages", async (req, res) => {
    try {
      // For this demo, we'll assume the fan is a random user
      const fanId = Math.floor(Math.random() * 100) + 1;
      const fanNames = ["佐々木 ファン", "渡辺 ファン", "鈴木 ファン", "田中 ファン", "山田 ファン"];
      const fanName = fanNames[Math.floor(Math.random() * fanNames.length)];
      
      const fanMessageData = {
        fanId,
        fanName,
        fanAvatar: "",
        content: req.body.content,
      };
      
      const validatedFanMessageData = insertFanMessageSchema.parse(fanMessageData);
      const fanMessage = await storage.createFanMessage(validatedFanMessageData);
      
      res.status(201).json(fanMessage);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Failed to create fan message" });
    }
  });

  app.get("/api/fan-messages", async (req, res) => {
    try {
      const fanMessages = await storage.getFanMessages();
      res.json(fanMessages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get fan messages" });
    }
  });
  
  return httpServer;
}
