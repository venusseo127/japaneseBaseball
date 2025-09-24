
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { BaseballGame, Play, PitchResult, BatterOutcome, BaseballPlayer } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface PitchByPitchProps {
  game: BaseballGame;
  onPlayRecorded: (play: Play) => void;
  onGameEnd: () => void;
}

export default function PitchByPitch({ game, onPlayRecorded, onGameEnd }: PitchByPitchProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const [gameState, setGameState] = useState({
    inning: 1,
    isTop: true,
    outs: 0,
    balls: 0,
    strikes: 0,
    homeScore: 0,
    awayScore: 0,
    bases: { first: false, second: false, third: false },
    currentBatter: 0,
    pitchCount: 0,
  });

  const [currentPitchSequence, setCurrentPitchSequence] = useState<PitchResult[]>([]);
  const [showOutcomeDialog, setShowOutcomeDialog] = useState(false);
  const [showFieldingDialog, setShowFieldingDialog] = useState(false);

  const currentBatterData = game.lineup?.battingOrder[gameState.currentBatter % 9];
  const currentPitcher = game.lineup?.startingPitcher;

  const handlePitch = (pitchType: PitchResult['type']) => {
    const newPitch: PitchResult = {
      type: pitchType,
      count: { balls: gameState.balls, strikes: gameState.strikes },
      pitchCount: gameState.pitchCount + 1,
    };

    setCurrentPitchSequence([...currentPitchSequence, newPitch]);
    setGameState(prev => ({ ...prev, pitchCount: prev.pitchCount + 1 }));

    let newBalls = gameState.balls;
    let newStrikes = gameState.strikes;

    switch (pitchType) {
      case 'ball':
        newBalls++;
        break;
      case 'strike_looking':
      case 'strike_swinging':
        newStrikes++;
        break;
      case 'foul':
        if (newStrikes < 2) newStrikes++;
        break;
      case 'in_play':
        setShowOutcomeDialog(true);
        return;
    }

    // Walk
    if (newBalls === 4) {
      handleBatterOutcome({
        type: 'walk',
        description: 'Base on balls',
        rbis: 0,
      });
      return;
    }

    // Strikeout
    if (newStrikes === 3) {
      handleBatterOutcome({
        type: 'strikeout',
        description: pitchType === 'strike_swinging' ? 'Struck out swinging' : 'Struck out looking',
        rbis: 0,
      });
      return;
    }

    setGameState(prev => ({
      ...prev,
      balls: newBalls,
      strikes: newStrikes,
    }));
  };

  const handleBatterOutcome = (outcome: BatterOutcome) => {
    if (!currentBatterData || !currentPitcher) return;

    const play: Play = {
      id: Date.now(),
      gameId: game.id,
      inning: gameState.inning,
      isTop: gameState.isTop,
      batterId: currentBatterData.id,
      pitcherId: currentPitcher.id,
      pitchSequence: currentPitchSequence,
      outcome,
      runners: [], // Will be calculated based on outcome
      timestamp: new Date(),
    };

    // Reset count and pitch sequence
    setCurrentPitchSequence([]);
    setGameState(prev => ({
      ...prev,
      balls: 0,
      strikes: 0,
      currentBatter: prev.currentBatter + 1,
    }));

    // Handle outs
    if (['strikeout', 'ground_out', 'fly_out', 'line_out'].includes(outcome.type)) {
      const newOuts = gameState.outs + 1;
      if (newOuts >= 3) {
        // End of half inning
        setGameState(prev => ({
          ...prev,
          outs: 0,
          inning: prev.isTop ? prev.inning : prev.inning + 1,
          isTop: !prev.isTop,
          bases: { first: false, second: false, third: false },
        }));
        
        toast({
          title: "Inning Change",
          description: `${gameState.isTop ? 'Bottom' : 'Top'} of ${gameState.isTop ? gameState.inning : gameState.inning + 1}`,
        });
      } else {
        setGameState(prev => ({ ...prev, outs: newOuts }));
      }
    }

    // Handle scoring and base running (simplified)
    if (['single', 'double', 'triple', 'homerun', 'walk'].includes(outcome.type)) {
      const newBases = { ...gameState.bases };
      let runsScored = outcome.rbis;

      if (outcome.type === 'homerun') {
        runsScored = 1;
        if (gameState.bases.first) runsScored++;
        if (gameState.bases.second) runsScored++;
        if (gameState.bases.third) runsScored++;
        newBases.first = newBases.second = newBases.third = false;
      } else if (outcome.type === 'triple') {
        newBases.third = true;
        newBases.first = newBases.second = false;
      } else if (outcome.type === 'double') {
        newBases.second = true;
        newBases.first = false;
      } else if (['single', 'walk'].includes(outcome.type)) {
        newBases.first = true;
      }

      setGameState(prev => ({
        ...prev,
        bases: newBases,
        [gameState.isTop ? 'awayScore' : 'homeScore']: 
          prev[gameState.isTop ? 'awayScore' : 'homeScore'] + runsScored,
      }));
    }

    onPlayRecorded(play);
    setShowOutcomeDialog(false);
  };

  const pitchButtons = [
    { type: 'ball' as const, label: t('scorekeeping.inGame.pitch.ball'), variant: 'secondary' as const },
    { type: 'strike_looking' as const, label: t('scorekeeping.inGame.pitch.calledStrike'), variant: 'secondary' as const },
    { type: 'strike_swinging' as const, label: t('scorekeeping.inGame.pitch.swingingStrike'), variant: 'secondary' as const },
    { type: 'foul' as const, label: t('scorekeeping.inGame.pitch.foulBall'), variant: 'outline' as const },
    { type: 'in_play' as const, label: t('scorekeeping.inGame.pitch.inPlay'), variant: 'default' as const },
  ];

  const outcomeButtons = [
    { type: 'single' as const, label: t('scorekeeping.inGame.outcome.single') },
    { type: 'double' as const, label: t('scorekeeping.inGame.outcome.double') },
    { type: 'triple' as const, label: t('scorekeeping.inGame.outcome.triple') },
    { type: 'homerun' as const, label: t('scorekeeping.inGame.outcome.homerun') },
    { type: 'ground_out' as const, label: t('scorekeeping.inGame.outcome.groundOut') },
    { type: 'fly_out' as const, label: t('scorekeeping.inGame.outcome.flyOut') },
    { type: 'sacrifice' as const, label: t('scorekeeping.inGame.outcome.sacrifice') },
    { type: 'error' as const, label: t('scorekeeping.inGame.outcome.error') },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 bg-gray-900">
        <Button variant="ghost" onClick={onGameEnd}>
          <i className="ri-arrow-left-line mr-1"></i>
          Exit
        </Button>
        <div className="flex items-center space-x-4">
          <Badge variant="outline">
            {gameState.isTop ? 'Top' : 'Bottom'} {gameState.inning}
          </Badge>
          <div className="text-lg">
            B: {gameState.balls} S: {gameState.strikes} O: {gameState.outs}
          </div>
        </div>
        <Button variant="ghost">
          <i className="ri-more-line"></i>
        </Button>
      </div>

      {/* Score Header */}
      <div className="bg-white text-black p-4">
        <div className="flex justify-between items-center">
          <div className="text-center">
            <div className="font-semibold">Away</div>
            <div className="text-3xl font-bold">{gameState.awayScore}</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{gameState.inning}</div>
            <div className="text-sm">{gameState.isTop ? '▲' : '▼'}</div>
          </div>
          <div className="text-center">
            <div className="font-semibold">Home</div>
            <div className="text-3xl font-bold">{gameState.homeScore}</div>
          </div>
        </div>
      </div>

      {/* Player Cards */}
      <div className="p-4 bg-gray-800">
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-blue-600 text-white">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold">AB</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">
                    #{currentBatterData?.jerseyNumber} {currentBatterData?.name}
                  </div>
                  <div className="text-sm opacity-75">
                    Batting {(gameState.currentBatter % 9) + 1}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-red-600 text-white">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold">P</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">
                    #{currentPitcher?.jerseyNumber} {currentPitcher?.name}
                  </div>
                  <div className="text-sm opacity-75">
                    {gameState.pitchCount} Pitches
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Count Display */}
      <div className="p-4">
        <div className="text-center">
          <div className="text-4xl font-bold mb-2">
            {gameState.balls}-{gameState.strikes}
          </div>
          {gameState.pitchCount > 0 && (
            <Progress 
              value={(gameState.pitchCount / (game.settings?.pitchCountLimit || 100)) * 100} 
              className="w-32 mx-auto" 
            />
          )}
        </div>
      </div>

      {/* Baseball Diamond (Simplified) */}
      <div className="p-4 flex justify-center">
        <div className="relative w-32 h-32 border-2 border-white rounded-lg rotate-45">
          <div className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded ${gameState.bases.second ? 'bg-yellow-400' : 'bg-gray-400'}`}></div>
          <div className={`absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded ${gameState.bases.third ? 'bg-yellow-400' : 'bg-gray-400'}`}></div>
          <div className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-3 h-3 rounded ${gameState.bases.first ? 'bg-yellow-400' : 'bg-gray-400'}`}></div>
          <div className="absolute left-0 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded"></div>
        </div>
      </div>

      {/* Pitch Sequence */}
      {currentPitchSequence.length > 0 && (
        <div className="p-4">
          <div className="flex flex-wrap gap-1 justify-center">
            {currentPitchSequence.map((pitch, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {pitch.type === 'ball' ? 'B' :
                 pitch.type === 'strike_looking' ? 'K' :
                 pitch.type === 'strike_swinging' ? 'S' :
                 pitch.type === 'foul' ? 'F' : 'X'}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Pitch Controls */}
      <div className="fixed bottom-0 left-0 right-0 bg-black p-4">
        <div className="grid grid-cols-5 gap-2 mb-4">
          {pitchButtons.map(button => (
            <Button
              key={button.type}
              variant={button.variant}
              onClick={() => handlePitch(button.type)}
              className="py-3 text-xs"
            >
              {button.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Outcome Dialog */}
      <Dialog open={showOutcomeDialog} onOpenChange={setShowOutcomeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Batter Outcome</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            {outcomeButtons.map(outcome => (
              <Button
                key={outcome.type}
                variant="outline"
                onClick={() => handleBatterOutcome({
                  type: outcome.type,
                  description: outcome.label,
                  rbis: 0, // This should be calculated or input by user
                })}
              >
                {outcome.label}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
