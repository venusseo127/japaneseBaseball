// User types
export type UserRole = "coach" | "player" | "parent" | "fan" | "admin";

export interface User {
  id: number;
  name: string;
  role: UserRole;
  team: string;
  avatar: string;
}

// Team types
export interface Team {
  id: number;
  name: string;
  logo?: string;
  wins: number;
  losses: number;
  ties: number;
  battingAvg: number;
  era: number;
  leagueRankBatting?: number;
  leagueRankEra?: number;
}

// Player types
export interface Player {
  id: number;
  teamId: number;
  number: number;
  name: string;
  position: string;
  battingAvg: number;
  homeRuns: number;
  rbi: number;
}

// Game types
export interface Game {
  id: number;
  homeTeamId: number;
  awayTeamId: number;
  homeTeamName: string;
  awayTeamName: string;
  homeTeamScore?: number;
  awayTeamScore?: number;
  date: string;
  time: string;
  location: string;
  status: "scheduled" | "live" | "completed" | "cancelled";
  isHome: boolean;
}

// Message types
export interface Message {
  id: number;
  senderId: number;
  senderName: string;
  content: string;
  timestamp: string;
  readCount?: number;
  totalRecipients?: number;
}

// Fan Message types
export interface FanMessage {
  id: number;
  fanId: number;
  fanName: string;
  fanAvatar?: string;
  content: string;
  timestamp: string;
  likes: number;
}

// Stats Card Data
export interface StatsCardData {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
}

// Game Status for Scorekeeping
export interface GameStatus {
  inning: number;
  isTop: boolean;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  outs: number;
  bases: {
    first: boolean;
    second: boolean;
    third: boolean;
  };
}

// GameChanger-style Baseball Types
export interface GameSettings {
  innings: number;
  mercyRule?: number;
  pitchCountLimit?: number;
  dhRule: boolean;
  gameType: 'game' | 'practice' | 'scrimmage';
}

export interface BaseballPlayer {
  id: number;
  teamId: number;
  name: string;
  jerseyNumber: string;
  positions: string[];
  battingHand: 'left' | 'right' | 'switch';
  throwingHand: 'left' | 'right';
  dateOfBirth?: string;
  contactInfo?: string;
  stats?: PlayerStats;
}

export interface PlayerStats {
  batting: {
    ab: number;
    h: number;
    r: number;
    rbi: number;
    bb: number;
    so: number;
    avg: number;
    obp: number;
    slg: number;
    doubles: number;
    triples: number;
    homeRuns: number;
  };
  pitching?: {
    ip: number;
    h: number;
    r: number;
    er: number;
    bb: number;
    so: number;
    era: number;
    whip: number;
    pitchCount: number;
  };
  fielding: {
    putouts: number;
    assists: number;
    errors: number;
    fpct: number;
  };
}

export interface GameLineup {
  gameId: number;
  battingOrder: BaseballPlayer[];
  positions: Record<string, BaseballPlayer>;
  startingPitcher: BaseballPlayer;
  catcher: BaseballPlayer;
}

export interface PitchResult {
  type: 'ball' | 'strike_looking' | 'strike_swinging' | 'foul' | 'in_play';
  count: { balls: number; strikes: number };
  pitchCount: number;
  velocity?: number;
  pitchType?: string;
}

export interface Play {
  id: number;
  gameId: number;
  inning: number;
  isTop: boolean;
  batterId: number;
  pitcherId: number;
  pitchSequence: PitchResult[];
  outcome: BatterOutcome;
  runners: RunnerAdvancement[];
  fielding?: FieldingPlay[];
  timestamp: Date;
}

export interface BatterOutcome {
  type: 'walk' | 'hbp' | 'strikeout' | 'single' | 'double' | 'triple' | 'homerun' | 'sacrifice_fly' | 'sacrifice_bunt' | 'error' | 'fielders_choice' | 'ground_out' | 'fly_out' | 'line_out';
  description?: string;
  rbis: number;
}

export interface RunnerAdvancement {
  runnerId: number;
  fromBase: number | 'home';
  toBase: number | 'home' | 'out';
  how: 'batted_ball' | 'steal' | 'passed_ball' | 'wild_pitch' | 'error' | 'fielders_choice';
}

export interface FieldingPlay {
  playerId: number;
  type: 'putout' | 'assist' | 'error';
  position: string;
}

export interface BaseballGame {
  id: number;
  teamId: number;
  opponent: string;
  dateTime: Date;
  location: string;
  isHome: boolean;
  settings: GameSettings;
  lineup?: GameLineup;
  plays: Play[];
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  finalScore?: { home: number; away: number };
  gamecast: GamecastEvent[];
}

export interface GamecastEvent {
  id: number;
  gameId: number;
  inning: number;
  isTop: boolean;
  timestamp: Date;
  type: 'pitch' | 'play' | 'substitution' | 'inning_change' | 'game_start' | 'game_end';
  description: string;
  playId?: number;
}

export interface TeamRole {
  id: number;
  teamId: number;
  userId: number;
  role: 'admin' | 'coach' | 'assistant' | 'scorekeeper' | 'player' | 'fan';
  permissions: string[];
}
