
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { BaseballPlayer, GameSettings, GameLineup } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface PreGameSetupProps {
  players: BaseballPlayer[];
  onGameStart: (lineup: GameLineup, settings: GameSettings) => void;
}

export default function PreGameSetup({ players, onGameStart }: PreGameSetupProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const [battingOrder, setBattingOrder] = useState<BaseballPlayer[]>([]);
  const [positions, setPositions] = useState<Record<string, BaseballPlayer>>({});
  const [startingPitcher, setStartingPitcher] = useState<BaseballPlayer | null>(null);
  const [catcher, setCatcher] = useState<BaseballPlayer | null>(null);
  
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    innings: 7,
    mercyRule: 10,
    pitchCountLimit: 85,
    dhRule: false,
    gameType: 'game',
  });

  const positionsList = [
    { key: 'P', name: 'Pitcher' },
    { key: 'C', name: 'Catcher' },
    { key: '1B', name: '1st Base' },
    { key: '2B', name: '2nd Base' },
    { key: '3B', name: '3rd Base' },
    { key: 'SS', name: 'Shortstop' },
    { key: 'LF', name: 'Left Field' },
    { key: 'CF', name: 'Center Field' },
    { key: 'RF', name: 'Right Field' },
  ];

  const handleAddToBattingOrder = (player: BaseballPlayer) => {
    if (battingOrder.length >= 9) {
      toast({
        title: "Batting order full",
        description: "Maximum 9 batters in the lineup",
        variant: "destructive",
      });
      return;
    }
    
    if (!battingOrder.find(p => p.id === player.id)) {
      setBattingOrder([...battingOrder, player]);
    }
  };

  const handleRemoveFromBattingOrder = (playerId: number) => {
    setBattingOrder(battingOrder.filter(p => p.id !== playerId));
  };

  const handlePositionAssignment = (position: string, player: BaseballPlayer) => {
    setPositions({ ...positions, [position]: player });
    
    if (position === 'P') {
      setStartingPitcher(player);
    } else if (position === 'C') {
      setCatcher(player);
    }
  };

  const handleStartGame = () => {
    if (battingOrder.length !== 9) {
      toast({
        title: "Incomplete batting order",
        description: "Please set all 9 batting positions",
        variant: "destructive",
      });
      return;
    }

    if (Object.keys(positions).length !== 9) {
      toast({
        title: "Incomplete positions",
        description: "Please assign all 9 field positions",
        variant: "destructive",
      });
      return;
    }

    if (!startingPitcher || !catcher) {
      toast({
        title: "Missing key positions",
        description: "Please assign pitcher and catcher",
        variant: "destructive",
      });
      return;
    }

    const lineup: GameLineup = {
      gameId: 0, // Will be set by parent
      battingOrder,
      positions,
      startingPitcher,
      catcher,
    };

    onGameStart(lineup, gameSettings);
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t('scorekeeping.preGame.title')}</h1>
        <p className="text-neutral-500">Set up your lineup and game settings before starting</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Batting Order */}
        <Card>
          <CardHeader>
            <CardTitle>{t('scorekeeping.preGame.setBattingOrder')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Available Players */}
              <div>
                <Label>Available Players</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {players
                    .filter(player => !battingOrder.find(p => p.id === player.id))
                    .map(player => (
                    <Button
                      key={player.id}
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddToBattingOrder(player)}
                      className="justify-start"
                    >
                      <Badge variant="secondary" className="mr-2">{player.jerseyNumber}</Badge>
                      {player.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Batting Order List */}
              <div>
                <Label>Batting Order ({battingOrder.length}/9)</Label>
                <div className="space-y-2 mt-2">
                  {battingOrder.map((player, index) => (
                    <div key={player.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center space-x-2">
                        <Badge>{index + 1}</Badge>
                        <Badge variant="secondary">{player.jerseyNumber}</Badge>
                        <span className="font-medium">{player.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveFromBattingOrder(player.id)}
                      >
                        <i className="ri-close-line"></i>
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Position Assignment */}
        <Card>
          <CardHeader>
            <CardTitle>{t('scorekeeping.preGame.assignPositions')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {positionsList.map(position => (
                <div key={position.key} className="flex items-center justify-between">
                  <Label className="min-w-0 flex-1">{position.name} ({position.key})</Label>
                  <Select onValueChange={(value) => {
                    const player = players.find(p => p.id === parseInt(value));
                    if (player) handlePositionAssignment(position.key, player);
                  }}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select player" />
                    </SelectTrigger>
                    <SelectContent>
                      {players.map(player => (
                        <SelectItem key={player.id} value={player.id.toString()}>
                          #{player.jerseyNumber} {player.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Game Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t('scorekeeping.preGame.gameSettings')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="innings">Innings</Label>
              <Input
                id="innings"
                type="number"
                value={gameSettings.innings}
                onChange={(e) => setGameSettings({
                  ...gameSettings,
                  innings: parseInt(e.target.value) || 7
                })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="mercyRule">Mercy Rule</Label>
              <Input
                id="mercyRule"
                type="number"
                value={gameSettings.mercyRule}
                onChange={(e) => setGameSettings({
                  ...gameSettings,
                  mercyRule: parseInt(e.target.value) || 10
                })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="pitchLimit">Pitch Count Limit</Label>
              <Input
                id="pitchLimit"
                type="number"
                value={gameSettings.pitchCountLimit}
                onChange={(e) => setGameSettings({
                  ...gameSettings,
                  pitchCountLimit: parseInt(e.target.value) || 85
                })}
                className="mt-1"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="dhRule"
                checked={gameSettings.dhRule}
                onCheckedChange={(checked) => setGameSettings({
                  ...gameSettings,
                  dhRule: checked
                })}
              />
              <Label htmlFor="dhRule">Designated Hitter</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Start Game Button */}
      <div className="flex justify-center pt-4">
        <Button 
          onClick={handleStartGame} 
          size="lg"
          className="px-8"
        >
          <i className="ri-play-line mr-2"></i>
          {t('scorekeeping.preGame.startGame')}
        </Button>
      </div>
    </div>
  );
}
