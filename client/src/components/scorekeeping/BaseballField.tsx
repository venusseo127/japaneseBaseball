
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Player {
  name: string;
  number: string;
  position: { top?: string; bottom?: string; left?: string; right?: string };
  isBaseRunner?: boolean;
}

interface GameState {
  homeScore: number;
  awayScore: number;
  inning: number;
  isTop: boolean;
  balls: number;
  strikes: number;
  outs: number;
  atBat: { name: string; number: string; position: string };
  pitcher: { name: string; number: string; pitches: number };
}

export default function BaseballField() {
  const { t } = useLanguage();
  
  const [gameState, setGameState] = useState<GameState>({
    homeScore: 0,
    awayScore: 0,
    inning: 1,
    isTop: true,
    balls: 0,
    strikes: 0,
    outs: 0,
    atBat: { name: "Underwood", number: "#25", position: "2 of 9" },
    pitcher: { name: "Howton", number: "#34", pitches: 5 }
  });

  const players: Player[] = [
    { name: "A. Jackson", number: "#51", position: { top: "15%", left: "50%" } },
    { name: "D. Baxter", number: "#44", position: { top: "45%", left: "15%" } },
    { name: "B. Hernandez", number: "#12", position: { top: "45%", right: "15%" } },
    { name: "T. Smith", number: "#2", position: { top: "55%", left: "40%" } },
    { name: "C. Yang", number: "#10", position: { top: "55%", right: "40%" } },
    { name: "R. Howton", number: "#34", position: { top: "65%", left: "50%" } },
    { name: "J. Roberts", number: "#20", position: { top: "60%", left: "5%" } },
    { name: "D. Thompson", number: "#15", position: { top: "60%", right: "5%" } },
  ];

  const baseRunners: Player[] = [
    { name: "Reynolds", number: "#2", position: { bottom: "25%", left: "15%" }, isBaseRunner: true },
    { name: "T. Moore", number: "#7", position: { bottom: "15%", left: "50%" }, isBaseRunner: true },
  ];

  const handlePitchAction = (action: string) => {
    setGameState(prev => {
      const newState = { ...prev };
      
      switch (action) {
        case 'ball':
          newState.balls = Math.min(prev.balls + 1, 4);
          if (newState.balls === 4) {
            newState.balls = 0;
            newState.strikes = 0;
          }
          break;
        case 'strike':
        case 'swing_miss':
        case 'foul':
          newState.strikes = Math.min(prev.strikes + 1, 3);
          if (newState.strikes === 3 && action !== 'foul') {
            newState.balls = 0;
            newState.strikes = 0;
            newState.outs = Math.min(prev.outs + 1, 3);
          }
          break;
        case 'ball_in_play':
          newState.balls = 0;
          newState.strikes = 0;
          break;
      }
      
      newState.pitcher.pitches += 1;
      return newState;
    });
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Top Status Bar */}
      <div className="flex justify-between items-center p-4 text-white bg-black">
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-white hover:bg-gray-700 mr-2"
            onClick={() => window.history.back()}
          >
            ←
          </Button>
          <span className="text-lg">▲ 1st</span>
          <span className="text-lg font-bold">B {gameState.balls}</span>
          <span className="text-lg font-bold">S {gameState.strikes}</span>
          <span className="text-lg font-bold">O {gameState.outs}</span>
        </div>
        <div className="text-xl">⋮</div>
      </div>

      {/* Score Header */}
      <div className="flex justify-between items-center px-6 py-2 bg-white text-black border-b-2">
        <div className="text-center flex-1">
          <div className="font-semibold">Lions</div>
          <div className="text-2xl font-bold">{gameState.awayScore}</div>
        </div>
        <div className="text-center flex-1">
          <div className="text-lg font-bold">{gameState.inning}</div>
        </div>
        <div className="text-center flex-1">
          <div className="font-semibold">Tigers</div>
          <div className="text-2xl font-bold">{gameState.homeScore}</div>
        </div>
      </div>

      {/* Player Cards */}
      <div className="flex justify-between px-4 py-3 bg-white text-black">
        <div className="flex items-center bg-blue-500 text-white px-3 py-2 rounded">
          <div className="text-center">
            <div className="font-bold text-lg">AB</div>
          </div>
          <div className="ml-3">
            <div className="font-semibold">#{gameState.atBat.number}, {gameState.atBat.name}</div>
            <div className="text-sm">Batting {gameState.atBat.position}</div>
          </div>
        </div>
        
        <div className="flex items-center bg-blue-500 text-white px-3 py-2 rounded">
          <div className="text-center">
            <div className="font-bold text-lg">P</div>
          </div>
          <div className="ml-3">
            <div className="font-semibold">#{gameState.pitcher.number}, {gameState.pitcher.name}</div>
            <div className="text-sm">{gameState.pitcher.pitches} Pitches</div>
          </div>
        </div>
      </div>

      {/* Baseball Field */}
      <div className="flex-1 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Cdefs%3E%3Cpattern id='grass' patternUnits='userSpaceOnUse' width='20' height='20'%3E%3Crect width='20' height='20' fill='%2356a832'/%3E%3Crect x='0' width='10' height='20' fill='%2368b845'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23grass)'/%3E%3Cpath d='M200 50 L350 200 L200 350 L50 200 Z' fill='%23c4975e' stroke='white' stroke-width='3'/%3E%3Cpath d='M200 80 L320 200 L200 320 L80 200 Z' fill='%2356a832'/%3E%3Ccircle cx='200' cy='200' r='25' fill='%23c4975e'/%3E%3Crect x='190' y='340' width='20' height='20' fill='white'/%3E%3Crect x='340' y='190' width='20' height='20' fill='white'/%3E%3Crect x='190' y='60' width='20' height='20' fill='white'/%3E%3Crect x='60' y='190' width='20' height='20' fill='white'/%3E%3C/svg%3E")`
          }}
        >
          {/* Field Players */}
          {players.map((player, index) => (
            <motion.div
              key={index}
              className="absolute text-white px-1 py-0.5 rounded text-xs font-bold text-center shadow-lg border border-white"
              style={{
                ...player.position,
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                minWidth: 'fit-content',
                whiteSpace: 'nowrap'
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="text-xs leading-tight">{player.name.split(' ')[0]}. {player.name.split(' ')[1]}</div>
              <div className="text-xs leading-tight">{player.number}</div>
            </motion.div>
          ))}

          {/* Base Runners */}
          {baseRunners.map((runner, index) => (
            <motion.div
              key={`runner-${index}`}
              className="absolute bg-blue-500 text-white px-1 py-0.5 rounded text-xs font-bold text-center shadow-lg border border-white"
              style={{
                ...runner.position,
                transform: 'translate(-50%, -50%)',
                minWidth: 'fit-content',
                whiteSpace: 'nowrap'
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: (players.length + index) * 0.1 }}
            >
              <div className="text-xs leading-tight">{runner.name}</div>
              <div className="text-xs leading-tight">{runner.number}</div>
            </motion.div>
          ))}

          {/* Pitcher's Mound with Baseball */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
              <div className="w-12 h-12 bg-white rounded-full border-2 border-red-500 flex items-center justify-center relative">
                <div className="absolute w-8 h-1 bg-red-500 transform rotate-12"></div>
                <div className="absolute w-8 h-1 bg-red-500 transform -rotate-12"></div>
                <div className="text-red-500 font-bold text-xs">PITCH</div>
              </div>
            </div>
          </div>

          {/* Bases indicators */}
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45"></div>
          <div className="absolute top-1/2 right-16 transform -translate-y-1/2 w-4 h-4 bg-white rotate-45"></div>
          <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45"></div>
          <div className="absolute top-1/2 left-16 transform -translate-y-1/2 w-4 h-4 bg-white rotate-45"></div>
        </div>

        {/* UNDO/REDO buttons overlay */}
        <div className="absolute bottom-48 left-4 right-4 flex justify-between">
          <Button variant="secondary" className="bg-gray-700 text-white border-0 px-4 py-2 text-sm">
            UNDO
          </Button>
          <Button variant="secondary" className="bg-gray-600 text-gray-400 border-0 px-4 py-2 text-sm">
            REDO
          </Button>
        </div>
      </div>

      {/* Pitch Controls */}
      <div className="bg-black p-4">
        <div className="grid grid-cols-5 gap-2 mb-4">
          <Button
            variant="secondary"
            className="bg-gray-700 text-white border-0 py-3 text-sm"
            onClick={() => handlePitchAction('ball')}
          >
            Ball
          </Button>
          <Button
            variant="secondary"
            className="bg-gray-700 text-white border-0 py-3 text-sm"
            onClick={() => handlePitchAction('strike')}
          >
            Called Strike
          </Button>
          <Button
            variant="secondary"
            className="bg-gray-700 text-white border-0 py-3 text-sm"
            onClick={() => handlePitchAction('swing_miss')}
          >
            Swing & Miss
          </Button>
          <Button
            variant="secondary"
            className="bg-gray-700 text-white border-0 py-3 text-sm"
            onClick={() => handlePitchAction('foul')}
          >
            Foul Ball
          </Button>
          <Button
            variant="secondary"
            className="bg-gray-700 text-white border-0 py-3 text-sm"
            onClick={() => handlePitchAction('ball_in_play')}
          >
            Ball in Play
          </Button>
        </div>

        {/* Bottom Navigation */}
        <div className="flex justify-around pt-2">
          {[
            { key: 'score', label: '💎', title: 'Score', active: true },
            { key: 'myTeam', label: '👕', title: 'My Team' },
            { key: 'opponent', label: '👤', title: 'Opponent' },
            { key: 'plays', label: '📅', title: 'Plays' },
            { key: 'stats', label: '📊', title: 'Stats' }
          ].map((nav) => (
            <motion.button
              key={nav.key}
              className={`flex flex-col items-center space-y-1 p-2 ${nav.active ? 'text-blue-400' : 'text-gray-400'}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="text-xl">{nav.label}</div>
              <div className="text-xs">{nav.title}</div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
