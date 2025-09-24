import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import BaseballDiamond from "./BaseballDiamond";
import { useState, useEffect } from "react";
import { GameStatus } from "@/types";
import { useToast } from "@/hooks/use-toast";

export default function ScoreKeeper() {
  const { toast } = useToast();
  const [gameStatus, setGameStatus] = useState<GameStatus>({
    inning: 6,
    isTop: true,
    homeTeam: "東京イーグルス",
    awayTeam: "横浜シーガルス",
    homeScore: 3,
    awayScore: 1,
    outs: 2,
    bases: {
      first: true,
      second: false,
      third: false
    }
  });

  // WebSocket connection for real-time updates
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);
    
    socket.onopen = () => {
      console.log("WebSocket connected for scorekeeping");
    };
    
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "GAME_UPDATE") {
          setGameStatus(data.gameStatus);
        }
      } catch (error) {
        console.error("Error processing WebSocket message:", error);
      }
    };
    
    return () => {
      socket.close();
    };
  }, []);

  const handleHit = () => {
    toast({
      title: "Hit",
      description: "Batter reached first base",
    });
    
    // Update bases (simplified logic)
    const newBases = {
      first: true,
      second: gameStatus.bases.first,
      third: gameStatus.bases.second
    };
    
    // If third base was occupied, increment score
    if (gameStatus.bases.third) {
      const newHomeScore = gameStatus.isTop 
        ? gameStatus.homeScore 
        : gameStatus.homeScore + 1;
      
      const newAwayScore = gameStatus.isTop 
        ? gameStatus.awayScore + 1 
        : gameStatus.awayScore;
        
      setGameStatus({
        ...gameStatus,
        homeScore: newHomeScore,
        awayScore: newAwayScore,
        bases: newBases
      });
    } else {
      setGameStatus({
        ...gameStatus,
        bases: newBases
      });
    }
  };

  const handleOut = () => {
    toast({
      title: "Out",
      description: "Batter is out",
    });
    
    if (gameStatus.outs < 2) {
      setGameStatus({
        ...gameStatus,
        outs: gameStatus.outs + 1
      });
    } else {
      // End of half inning
      const newInning = gameStatus.isTop ? gameStatus.inning : gameStatus.inning + 1;
      const newIsTop = !gameStatus.isTop;
      
      toast({
        title: "Inning Over",
        description: `${newIsTop ? "Top" : "Bottom"} ${newInning}`,
      });
      
      setGameStatus({
        ...gameStatus,
        inning: newInning,
        isTop: newIsTop,
        outs: 0,
        bases: {
          first: false,
          second: false,
          third: false
        }
      });
    }
  };

  const handleBaseRunning = () => {
    toast({
      title: "Base Running",
      description: "Runner advanced",
    });
  };

  const handleNextBatter = () => {
    toast({
      title: "Next Batter",
      description: "Next batter comes to the plate",
    });
  };

  const handlePlayerSubstitution = () => {
    toast({
      title: "Player Substitution",
      description: "Player substitution dialog will open",
    });
  };

  const handleEndInning = () => {
    const newInning = gameStatus.isTop ? gameStatus.inning : gameStatus.inning + 1;
    const newIsTop = !gameStatus.isTop;
    
    toast({
      title: "Inning Over",
      description: `${newIsTop ? "Top" : "Bottom"} ${newInning}`,
    });
    
    setGameStatus({
      ...gameStatus,
      inning: newInning,
      isTop: newIsTop,
      outs: 0,
      bases: {
        first: false,
        second: false,
        third: false
      }
    });
  };

  return (
    <Card className="mb-6">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 pt-6">
        <CardTitle className="text-lg font-bold">Scorekeeping</CardTitle>
        <div className="flex space-x-2">
          <Badge variant="secondary">Practice Mode</Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-6">
        {/* Game Information */}
        <div className="flex flex-wrap items-center mb-6 gap-y-4">
          <div className="w-full sm:w-auto mr-6">
            <label className="text-sm text-neutral-500 block mb-1">Home Team</label>
            <div className="flex items-center">
              <span className="font-medium">{gameStatus.homeTeam}</span>
              <span className="ml-2 text-lg font-bold">{gameStatus.homeScore}</span>
            </div>
          </div>
          <div className="w-full sm:w-auto mr-6">
            <label className="text-sm text-neutral-500 block mb-1">Away Team</label>
            <div className="flex items-center">
              <span className="font-medium">{gameStatus.awayTeam}</span>
              <span className="ml-2 text-lg font-bold">{gameStatus.awayScore}</span>
            </div>
          </div>
          <div className="w-full sm:w-auto mr-6">
            <label className="text-sm text-neutral-500 block mb-1">Inning</label>
            <div className="flex items-center">
              <span className="font-medium">{gameStatus.isTop ? "Top" : "Bottom"} {gameStatus.inning}</span>
              <span className="ml-2 px-2 py-1 bg-primary text-white text-xs rounded-full">
                {gameStatus.isTop ? "Batting" : "Fielding"}
              </span>
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <label className="text-sm text-neutral-500 block mb-1">Outs</label>
            <div className="flex space-x-1">
              <span className={`w-4 h-4 rounded-full ${gameStatus.outs >= 1 ? "bg-error" : "bg-neutral-200"}`}></span>
              <span className={`w-4 h-4 rounded-full ${gameStatus.outs >= 2 ? "bg-error" : "bg-neutral-200"}`}></span>
              <span className={`w-4 h-4 rounded-full ${gameStatus.outs >= 3 ? "bg-error" : "bg-neutral-200"}`}></span>
            </div>
          </div>
        </div>

        {/* Baseball Diamond */}
        <BaseballDiamond bases={gameStatus.bases} />

        {/* Action Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <Button onClick={handleHit}>
            <i className="ri-record-circle-line mr-1"></i> Hit
          </Button>
          <Button variant="outline" onClick={handleBaseRunning}>
            <i className="ri-run-line mr-1"></i> Base Run
          </Button>
          <Button variant="outline" onClick={handleOut}>
            <i className="ri-chat-delete-line mr-1"></i> Out
          </Button>
          <Button variant="outline" onClick={handleNextBatter}>
            <i className="ri-arrow-right-circle-line mr-1"></i> Next Batter
          </Button>
          <Button variant="outline" onClick={handlePlayerSubstitution}>
            <i className="ri-exchange-line mr-1"></i> Substitution
          </Button>
          <Button variant="outline" onClick={handleEndInning}>
            <i className="ri-restart-line mr-1"></i> End Inning
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
