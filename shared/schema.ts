import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("player"), // coach, player, parent, fan, admin
  teamId: integer("team_id"),
  avatar: text("avatar"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  role: true,
  teamId: true,
  avatar: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Teams table
export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logo: text("logo"),
  wins: integer("wins").notNull().default(0),
  losses: integer("losses").notNull().default(0),
  ties: integer("ties").notNull().default(0),
  battingAvg: real("batting_avg").notNull().default(0),
  era: real("era").notNull().default(0),
  leagueRankBatting: integer("league_rank_batting"),
  leagueRankEra: integer("league_rank_era"),
});

export const insertTeamSchema = createInsertSchema(teams).pick({
  name: true,
  logo: true,
});

export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Team = typeof teams.$inferSelect;

// Players table
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull(),
  number: integer("number").notNull(),
  name: text("name").notNull(),
  position: text("position").notNull(),
  battingAvg: real("batting_avg").notNull().default(0),
  homeRuns: integer("home_runs").notNull().default(0),
  rbi: integer("rbi").notNull().default(0),
});

export const insertPlayerSchema = createInsertSchema(players).pick({
  teamId: true,
  number: true,
  name: true,
  position: true,
});

export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;

// Games table
export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  homeTeamId: integer("home_team_id").notNull(),
  awayTeamId: integer("away_team_id").notNull(),
  homeTeamName: text("home_team_name").notNull(),
  awayTeamName: text("away_team_name").notNull(),
  homeTeamScore: integer("home_team_score"),
  awayTeamScore: integer("away_team_score"),
  date: text("date").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  status: text("status").notNull().default("scheduled"), // scheduled, live, completed, cancelled
});

export const insertGameSchema = createInsertSchema(games).pick({
  homeTeamId: true,
  awayTeamId: true,
  homeTeamName: true,
  awayTeamName: true,
  date: true,
  time: true,
  location: true,
});

export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;

// GameStats table for tracking events and stats during a game
export const gameStats = pgTable("game_stats", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  playerId: integer("player_id").notNull(),
  inning: integer("inning").notNull(),
  isTop: boolean("is_top").notNull(),
  eventType: text("event_type").notNull(), // hit, out, run, error, etc.
  eventDetail: text("event_detail"), // details about the event
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertGameStatSchema = createInsertSchema(gameStats).pick({
  gameId: true,
  playerId: true,
  inning: true,
  isTop: true,
  eventType: true,
  eventDetail: true,
});

export type InsertGameStat = z.infer<typeof insertGameStatSchema>;
export type GameStat = typeof gameStats.$inferSelect;

// Messages for team communication
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  senderName: text("sender_name").notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  readCount: integer("read_count").notNull().default(0),
  totalRecipients: integer("total_recipients").notNull().default(0),
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  senderId: true,
  senderName: true,
  content: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Fan messages for fan engagement
export const fanMessages = pgTable("fan_messages", {
  id: serial("id").primaryKey(),
  fanId: integer("fan_id").notNull(),
  fanName: text("fan_name").notNull(),
  fanAvatar: text("fan_avatar"),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  likes: integer("likes").notNull().default(0),
});

export const insertFanMessageSchema = createInsertSchema(fanMessages).pick({
  fanId: true,
  fanName: true,
  fanAvatar: true,
  content: true,
});

export type InsertFanMessage = z.infer<typeof insertFanMessageSchema>;
export type FanMessage = typeof fanMessages.$inferSelect;

// Game status for scorekeeping
export const gameStatus = pgTable("game_status", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull().unique(),
  inning: integer("inning").notNull().default(1),
  isTop: boolean("is_top").notNull().default(true),
  homeScore: integer("home_score").notNull().default(0),
  awayScore: integer("away_score").notNull().default(0),
  outs: integer("outs").notNull().default(0),
  firstBase: boolean("first_base").notNull().default(false),
  secondBase: boolean("second_base").notNull().default(false),
  thirdBase: boolean("third_base").notNull().default(false),
  lastUpdate: timestamp("last_update").notNull().defaultNow(),
});

export const insertGameStatusSchema = createInsertSchema(gameStatus).pick({
  gameId: true,
  inning: true,
  isTop: true,
  homeScore: true,
  awayScore: true,
  outs: true,
  firstBase: true,
  secondBase: true,
  thirdBase: true,
});

export type InsertGameStatus = z.infer<typeof insertGameStatusSchema>;
export type GameStatus = typeof gameStatus.$inferSelect;
