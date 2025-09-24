import { adminDb } from "./lib/firebase-admin";
import { users, type User, type InsertUser, teams, type Team, type InsertTeam, players, type Player, type InsertPlayer, games, type Game, type InsertGame, gameStats, type GameStat, type InsertGameStat, messages, type Message, type InsertMessage, fanMessages, type FanMessage, type InsertFanMessage, gameStatus, type GameStatus, type InsertGameStatus } from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;

  // Team methods
  createTeam(team: InsertTeam): Promise<Team>;
  getTeam(id: string): Promise<Team | undefined>;
  getTeams(): Promise<Team[]>;
  updateTeam(id: string, data: Partial<Team>): Promise<Team>;

  // Player methods
  createPlayer(player: InsertPlayer): Promise<Player>;
  getPlayer(id: string): Promise<Player | undefined>;
  getPlayers(): Promise<Player[]>;
  getPlayersByTeam(teamId: string): Promise<Player[]>;
  updatePlayer(id: string, data: Partial<Player>): Promise<Player>;

  // Game methods
  createGame(game: InsertGame): Promise<Game>;
  getGame(id: string): Promise<Game | undefined>;
  getGames(): Promise<Game[]>;
  getUpcomingGames(): Promise<Game[]>;
  getRecentGames(): Promise<Game[]>;
  updateGameStatus(id: string, status: string): Promise<Game>;
  updateGameScore(id: string, homeScore: number, awayScore: number): Promise<Game>;

  // GameStat methods
  createGameStat(gameStat: InsertGameStat): Promise<GameStat>;
  getGameStatsByGame(gameId: string): Promise<GameStat[]>;

  // Message methods
  createMessage(message: InsertMessage): Promise<Message>;
  getMessage(id: string): Promise<Message | undefined>;
  getMessages(): Promise<Message[]>;
  updateMessageRecipients(id: string, readCount: number, totalRecipients: number): Promise<Message>;

  // FanMessage methods
  createFanMessage(fanMessage: InsertFanMessage): Promise<FanMessage>;
  getFanMessage(id: string): Promise<FanMessage | undefined>;
  getFanMessages(): Promise<FanMessage[]>;
  updateFanMessageLikes(id: string, likes: number): Promise<FanMessage>;

  // GameStatus methods
  createGameStatus(gameStatus: InsertGameStatus): Promise<GameStatus>;
  getGameStatus(id: string): Promise<GameStatus | undefined>;
  getGameStatusByGameId(gameId: string): Promise<GameStatus | undefined>;
  updateGameStatusData(gameStatus: InsertGameStatus): Promise<GameStatus>;
  deleteGameStatus(gameId: string): Promise<void>;
}

export class FirebaseStorage implements IStorage {
  constructor() {
    this.initializeDemoData();
  }

  private async initializeDemoData() {
    // Check if demo data already exists
    const teamsSnapshot = await adminDb.collection('teams').limit(1).get();
    if (!teamsSnapshot.empty) return;

    // Create default team
    const teamRef = adminDb.collection('teams').doc();
    const team = {
      id: teamRef.id,
      name: "Tokyo Eagles Youth Baseball Team",
      logo: "",
      wins: 16,
      losses: 8,
      ties: 2,
      battingAvg: 0.285,
      era: 2.45,
      leagueRankBatting: 2,
      leagueRankEra: 1
    };
    await teamRef.set(team);

    // Create some players
    const players = [
      { number: 7, name: "Tanaka Yamato", position: "Shortstop", battingAvg: 0.320, homeRuns: 5, rbi: 18 },
      { number: 12, name: "Sato Hiroshi", position: "Pitcher", battingAvg: 0.125, homeRuns: 0, rbi: 2 },
      { number: 23, name: "Yamada Taro", position: "Third Base", battingAvg: 0.285, homeRuns: 7, rbi: 25 },
      { number: 9, name: "Suzuki Ichiro", position: "Outfield", battingAvg: 0.310, homeRuns: 3, rbi: 12 }
    ];

    for (const player of players) {
      const playerRef = adminDb.collection('players').doc();
      await playerRef.set({
        id: playerRef.id,
        teamId: team.id,
        number: player.number,
        name: player.name,
        position: player.position,
        battingAvg: player.battingAvg,
        homeRuns: player.homeRuns,
        rbi: player.rbi
      });
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const doc = await adminDb.collection('users').doc(id).get();
    //return doc.exists ? { id: doc.id, ...doc.data() } as User : undefined;
    return doc.exists
      ? { id: Number(doc.id), ...doc.data() } as User
      : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const snapshot = await adminDb.collection('users').where('username', '==', username).limit(1).get();
    if (snapshot.empty) return undefined;
    const doc = snapshot.docs[0];
    //return { id: doc.id, ...doc.data() } as User;
    const id = Number(doc.id);
    if (isNaN(id)) return undefined;
    return { id, ...doc.data() } as User;
            
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const userRef = adminDb.collection('users').doc();
    const user = { id: userRef.id, ...insertUser };
    await userRef.set(user);
    return user;
    
  }


  async getUsers(): Promise<User[]> {
    const snapshot = await adminDb.collection('users').get();
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as User;
      }).filter(Boolean) as User[];

  }

  // Team methods
  async createTeam(insertTeam: InsertTeam): Promise<Team> {
    const teamRef = adminDb.collection('teams').doc();
    const team = { 
      id: teamRef.id,
      ...insertTeam, 
      wins: 0,
      losses: 0,
      ties: 0,
      battingAvg: 0,
      era: 0
    };
    await teamRef.set(team);
    return team;
  }

  async getTeam(id: string): Promise<Team | undefined> {
    const doc = await adminDb.collection('teams').doc(id).get();
    return doc.exists
      ? { id: Number(doc.id), ...doc.data() } as Team
      : undefined;
  }

  async getTeams(): Promise<Team[]> {
    const snapshot = await adminDb.collection('teams').get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
      return { id, ...data } as Team;
    }).filter(Boolean) as Team[];
  }

  async updateTeam(id: string, data: Partial<Team>): Promise<Team> {
    await adminDb.collection('teams').doc(id).update(data);
    const updatedDoc = await adminDb.collection('teams').doc(id).get();
    return { id: updatedDoc.id, ...updatedDoc.data() } as Team;
  }

  // Player methods
  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const playerRef = adminDb.collection('players').doc();
    const player = { 
      id: playerRef.id,
      ...insertPlayer, 
      battingAvg: 0,
      homeRuns: 0,
      rbi: 0
    };
    await playerRef.set(player);
    return player;
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    const doc = await adminDb.collection('players').doc(id).get();
    //return doc.exists ? { id: doc.id, ...doc.data() } as Player : undefined;
    return doc.exists
      ? { id: Number(doc.id), ...doc.data() } as Player
      : undefined;
  }

  async getPlayers(): Promise<Player[]> {
    const snapshot = await adminDb.collection('players').get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Player));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as Player;
      }).filter(Boolean) as Player[];
  }

  async getPlayersByTeam(teamId: string): Promise<Player[]> {
    const snapshot = await adminDb.collection('players').where('teamId', '==', teamId).get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Player));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as Player;
      }).filter(Boolean) as Player[];
  }

  async updatePlayer(id: string, data: Partial<Player>): Promise<Player> {
    await adminDb.collection('players').doc(id).update(data);
    const updatedDoc = await adminDb.collection('players').doc(id).get();
    return { id: updatedDoc.id, ...updatedDoc.data() } as Player;
  }

  // Game methods
  async createGame(insertGame: InsertGame): Promise<Game> {
    const gameRef = adminDb.collection('games').doc();
    const game = { 
      id: gameRef.id,
      ...insertGame, 
      status: "scheduled"
    };
    await gameRef.set(game);
    return game;
  }

  async getGame(id: string): Promise<Game | undefined> {
    const doc = await adminDb.collection('games').doc(id).get();
    //return doc.exists ? { id: doc.id, ...doc.data() } as Game : undefined;
    return doc.exists
      ? { id: Number(doc.id), ...doc.data() } as Game
      : undefined;
  }

  async getGames(): Promise<Game[]> {
    const snapshot = await adminDb.collection('games').get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Game));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as Game;
      }).filter(Boolean) as Game[];
  }

  async getUpcomingGames(): Promise<Game[]> {
    const snapshot = await adminDb.collection('games').where('status', '==', 'scheduled').get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Game));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as Game;
      }).filter(Boolean) as Game[];
  }

  async getRecentGames(): Promise<Game[]> {
    const snapshot = await adminDb.collection('games').where('status', '==', 'completed').get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Game));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as Game;
      }).filter(Boolean) as Game[];
  }

  async updateGameStatus(id: string, status: string): Promise<Game> {
    await adminDb.collection('games').doc(id).update({ status });
    const updatedDoc = await adminDb.collection('games').doc(id).get();
    return { id: updatedDoc.id, ...updatedDoc.data() } as Game;
  }

  async updateGameScore(id: string, homeScore: number, awayScore: number): Promise<Game> {
    await adminDb.collection('games').doc(id).update({ homeTeamScore: homeScore, awayTeamScore: awayScore });
    const updatedDoc = await adminDb.collection('games').doc(id).get();
    return { id: updatedDoc.id, ...updatedDoc.data() } as Game;
  }

  // GameStat methods
  async createGameStat(insertGameStat: InsertGameStat): Promise<GameStat> {
    const gameStatRef = adminDb.collection('gameStats').doc();
    const gameStat = { 
      id: gameStatRef.id,
      ...insertGameStat, 
      timestamp: new Date()
    };
    await gameStatRef.set(gameStat);
    return gameStat;
  }

  async getGameStatsByGame(gameId: string): Promise<GameStat[]> {
    const snapshot = await adminDb.collection('gameStats').where('gameId', '==', gameId).get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GameStat));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as GameStat;
      }).filter(Boolean) as GameStat[];
  }

  // Message methods
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const messageRef = adminDb.collection('messages').doc();
    const message = { 
      id: messageRef.id,
      ...insertMessage, 
      timestamp: new Date(),
      readCount: 0,
      totalRecipients: 0
    };
    await messageRef.set(message);
    return message;
  }

  async getMessage(id: string): Promise<Message | undefined> {
    const doc = await adminDb.collection('messages').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } as Message : undefined;
  }

  async getMessages(): Promise<Message[]> {
    const snapshot = await adminDb.collection('messages').orderBy('timestamp', 'desc').get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as Message;
      }).filter(Boolean) as Message[];
  }

  async updateMessageRecipients(id: string, readCount: number, totalRecipients: number): Promise<Message> {
    await adminDb.collection('messages').doc(id).update({ readCount, totalRecipients });
    const updatedDoc = await adminDb.collection('messages').doc(id).get();
    return { id: updatedDoc.id, ...updatedDoc.data() } as Message;
  }

  // FanMessage methods
  async createFanMessage(insertFanMessage: InsertFanMessage): Promise<FanMessage> {
    const fanMessageRef = adminDb.collection('fanMessages').doc();
    const fanMessage = { 
      id: fanMessageRef.id,
      ...insertFanMessage, 
      timestamp: new Date(),
      likes: 0
    };
    await fanMessageRef.set(fanMessage);
    return fanMessage;
  }

  async getFanMessage(id: string): Promise<FanMessage | undefined> {
    const doc = await adminDb.collection('fanMessages').doc(id).get();
    //return doc.exists ? { id: doc.id, ...doc.data() } as FanMessage : undefined;
    return doc.exists
      ? { id: Number(doc.id), ...doc.data() } as FanMessage
      : undefined;
  }

  async getFanMessages(): Promise<FanMessage[]> {
    const snapshot = await adminDb.collection('fanMessages').orderBy('timestamp', 'desc').get();
    //return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FanMessage));
    return snapshot.docs.map(doc => {
      const id = Number(doc.id);
      const data = doc.data();
      if (isNaN(id) || !data) return undefined;
        return { id, ...data } as FanMessage;
      }).filter(Boolean) as FanMessage[];
  }

  async updateFanMessageLikes(id: string, likes: number): Promise<FanMessage> {
    await adminDb.collection('fanMessages').doc(id).update({ likes });
    const updatedDoc = await adminDb.collection('fanMessages').doc(id).get();
    return { id: updatedDoc.id, ...updatedDoc.data() } as FanMessage;
  }

  // GameStatus methods
  async createGameStatus(insertGameStatus: InsertGameStatus): Promise<GameStatus> {
    const gameStatusRef = adminDb.collection('gameStatuses').doc();
    const gameStatus = { 
      id: gameStatusRef.id,
      ...insertGameStatus, 
      lastUpdate: new Date()
    };
    await gameStatusRef.set(gameStatus);
    return gameStatus;
  }

  async getGameStatus(id: string): Promise<GameStatus | undefined> {
    const doc = await adminDb.collection('gameStatuses').doc(id).get();
    //return doc.exists ? { id: doc.id, ...doc.data() } as GameStatus : undefined;
    return doc.exists
      ? { id: Number(doc.id), ...doc.data() } as GameStatus
      : undefined;
  }

  async getGameStatusByGameId(gameId: string): Promise<GameStatus | undefined> {
    const snapshot = await adminDb.collection('gameStatuses').where('gameId', '==', gameId).limit(1).get();
    if (snapshot.empty) return undefined;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as GameStatus;
  }

  async updateGameStatusData(insertGameStatus: InsertGameStatus): Promise<GameStatus> {
    const existingStatus = await this.getGameStatusByGameId(insertGameStatus.gameId);

    if (existingStatus) {
      const updatedData = { 
        ...insertGameStatus,
        lastUpdate: new Date()
      };
      await adminDb.collection('gameStatuses').doc(existingStatus.id).update(updatedData);
      return { id: existingStatus.id, ...updatedData } as GameStatus;
    } else {
      return this.createGameStatus(insertGameStatus);
    }
  }

  async deleteGameStatus(gameId: string): Promise<void> {
    const snapshot = await adminDb.collection('gameStatuses').where('gameId', '==', gameId).get();
    const batch = adminDb.batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }
}

export const storage = new FirebaseStorage();