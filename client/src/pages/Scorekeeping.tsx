import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ScoreKeeper from "@/components/scorekeeping/ScoreKeeper";
import BaseballDiamond from "@/components/scorekeeping/BaseballDiamond";
import BaseballField from "@/components/scorekeeping/BaseballField";
import PreGameSetup from "@/components/scorekeeping/PreGameSetup";
import PitchByPitch from "@/components/scorekeeping/PitchByPitch";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { Game, BaseballGame, BaseballPlayer, GameSettings, GameLineup, Play } from "@/types";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const gameSelectionSchema = z.object({
  gameId: z.string().min(1, { message: "試合を選択してください" }),
});

type GameSelectionValues = z.infer<typeof gameSelectionSchema>;

export default function Scorekeeping() {
  const { t } = useLanguage();
  const [selectedGameId, setSelectedGameId] = useState<number | null>(null);
  const [isSelectingGame, setIsSelectingGame] = useState(false);
  const [activeMode, setActiveMode] = useState<'enhanced' | 'classic' | 'gameChanger'>('gameChanger');
  const [gamePhase, setGamePhase] = useState<'setup' | 'pregame' | 'inprogress' | 'completed'>('setup');
  const [currentGame, setCurrentGame] = useState<BaseballGame | null>(null);
  const { toast } = useToast();

  // Mock players data - replace with actual API call
  const [players] = useState<BaseballPlayer[]>([
    {
      id: 1,
      teamId: 1,
      name: "Tanaka Yamato",
      jerseyNumber: "7",
      positions: ["SS", "2B"],
      battingHand: "right",
      throwingHand: "right",
    },
    {
      id: 2,
      teamId: 1,
      name: "Sato Hiroshi",
      jerseyNumber: "12",
      positions: ["P", "1B"],
      battingHand: "left",
      throwingHand: "left",
    },
    {
      id: 3,
      teamId: 1,
      name: "Suzuki Kenji",
      jerseyNumber: "3",
      positions: ["C"],
      battingHand: "right",
      throwingHand: "right",
    },
    {
      id: 4,
      teamId: 1,
      name: "Watanabe Taro",
      jerseyNumber: "15",
      positions: ["1B", "3B"],
      battingHand: "left",
      throwingHand: "left",
    },
    {
      id: 5,
      teamId: 1,
      name: "Yamamoto Jiro",
      jerseyNumber: "9",
      positions: ["2B", "SS"],
      battingHand: "right",
      throwingHand: "right",
    },
    {
      id: 6,
      teamId: 1,
      name: "Ito Saburo",
      jerseyNumber: "21",
      positions: ["3B"],
      battingHand: "right",
      throwingHand: "right",
    },
    {
      id: 7,
      teamId: 1,
      name: "Nakamura Shiro",
      jerseyNumber: "8",
      positions: ["LF", "CF"],
      battingHand: "left",
      throwingHand: "left",
    },
    {
      id: 8,
      teamId: 1,
      name: "Kobayashi Goro",
      jerseyNumber: "11",
      positions: ["CF", "RF"],
      battingHand: "right",
      throwingHand: "right",
    },
    {
      id: 9,
      teamId: 1,
      name: "Kato Rokuro",
      jerseyNumber: "19",
      positions: ["RF", "LF"],
      battingHand: "right",
      throwingHand: "right",
    },
  ]);

  const { data: upcomingGames, isLoading } = useQuery<Game[]>({
    queryKey: ['/api/games/upcoming'],
  });

  const form = useForm<GameSelectionValues>({
    resolver: zodResolver(gameSelectionSchema),
    defaultValues: {
      gameId: "",
    },
  });

  const onSubmit = async (values: GameSelectionValues) => {
    try {
      const gameId = parseInt(values.gameId);
      setSelectedGameId(gameId);

      await apiRequest("POST", `/api/games/${gameId}/start-scoring`, {});

      toast({
        title: "スコアキーピングを開始",
        description: "試合のスコアキーピングを開始しました",
      });

      setIsSelectingGame(false);
    } catch (error) {
      toast({
        title: "エラーが発生しました",
        description: "スコアキーピングの開始に失敗しました。再度お試しください。",
        variant: "destructive",
      });
    }
  };

  const handleEndScoring = async () => {
    if (!selectedGameId) return;

    try {
      await apiRequest("POST", `/api/games/${selectedGameId}/end-scoring`, {});

      toast({
        title: "スコアキーピングを終了",
        description: "試合のスコアキーピングを終了しました",
      });

      setSelectedGameId(null);
      setGamePhase('setup');
      setCurrentGame(null);
    } catch (error) {
      toast({
        title: "エラーが発生しました",
        description: "スコアキーピングの終了に失敗しました。再度お試しください。",
        variant: "destructive",
      });
    }
  };

  const handleGameStart = (lineup: GameLineup, settings: GameSettings) => {
    const newGame: BaseballGame = {
      id: selectedGameId || Date.now(),
      teamId: 1,
      opponent: "Opponent Team",
      dateTime: new Date(),
      location: "Home Field",
      isHome: true,
      settings,
      lineup,
      plays: [],
      status: 'in_progress',
      gamecast: [],
    };

    setCurrentGame(newGame);
    setGamePhase('inprogress');

    toast({
      title: "Game Started",
      description: "The game has begun. Good luck!",
    });
  };

  const handlePlayRecorded = (play: Play) => {
    if (!currentGame) return;

    const updatedGame = {
      ...currentGame,
      plays: [...currentGame.plays, play],
    };

    setCurrentGame(updatedGame);

    // Create gamecast event
    const gamecastEvent = {
      id: Date.now(),
      gameId: currentGame.id,
      inning: play.inning,
      isTop: play.isTop,
      timestamp: new Date(),
      type: 'play' as const,
      description: play.outcome.description || play.outcome.type,
      playId: play.id,
    };

    updatedGame.gamecast.push(gamecastEvent);
  };

  const handleGameEnd = () => {
    if (currentGame) {
      const finalGame = {
        ...currentGame,
        status: 'completed' as const,
      };
      setCurrentGame(finalGame);
      setGamePhase('completed');
      
      toast({
        title: "Game Completed",
        description: "The game has been finalized.",
      });
    }
  };

  // GameChanger Mode - Full Screen Experience
  if (activeMode === 'gameChanger') {
    if (gamePhase === 'pregame' && currentGame) {
      return <PreGameSetup players={players} onGameStart={handleGameStart} />;
    }
    
    if (gamePhase === 'inprogress' && currentGame) {
      return (
        <PitchByPitch 
          game={currentGame} 
          onPlayRecorded={handlePlayRecorded}
          onGameEnd={handleGameEnd}
        />
      );
    }
    
    // Setup phase for GameChanger mode
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">{t('scorekeeping.title')}</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full mx-auto flex items-center justify-center">
              <i className="ri-baseball-line text-4xl text-primary"></i>
            </div>
            <p className="text-neutral-500">
              Ready to start a new game with GameChanger-style scoring
            </p>
            <div className="space-y-2">
              <Button 
                onClick={() => {
                  setSelectedGameId(Date.now());
                  setGamePhase('pregame');
                }}
                className="w-full"
              >
                <i className="ri-play-line mr-2"></i>
                Start Practice Game
              </Button>
              <Button variant="outline" onClick={() => setIsSelectingGame(true)} className="w-full">
                <i className="ri-calendar-line mr-2"></i>
                Select Scheduled Game
              </Button>
            </div>
            <div className="pt-4 border-t">
              <Button 
                variant="ghost" 
                onClick={() => setActiveMode('classic')}
                className="text-sm"
              >
                Switch to Classic Mode
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={activeMode === 'enhanced' ? 'fixed inset-0 bg-black z-50' : ''}>
      {activeMode === 'enhanced' ? (
        <BaseballField />
      ) : (
        <>
          {/* Page Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold">{t('scorekeeping.title')}</h1>
            <p className="text-neutral-500">{t('scorekeeping.subtitle')}</p>

            {/* Mode Toggle */}
            <div className="flex gap-2 mt-4">
              <Button 
                variant={activeMode === 'gameChanger' ? 'default' : 'outline'}
                onClick={() => setActiveMode('gameChanger')}
              >
                GameChanger Mode
              </Button>
              <Button 
                variant={activeMode === 'enhanced' ? 'default' : 'outline'}
                onClick={() => setActiveMode('enhanced')}
              >
                Enhanced Scoring
              </Button>
              <Button 
                variant={activeMode === 'classic' ? 'default' : 'outline'}
                onClick={() => setActiveMode('classic')}
              >
                Classic View
              </Button>
            </div>
          </div>

          {/* Scorekeeping Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ScoreKeeper />
            <div className="flex justify-center items-center">
              <BaseballDiamond bases={{ first: false, second: false, third: false }} />
            </div>
          </div>
        </>
      )}

      {activeMode === 'classic' && (
        <>
          {/* Mode Toggle for Classic Mode */}
          <div className="flex gap-2 mb-4">
            <Button 
              variant={activeMode === 'enhanced' ? 'default' : 'outline'}
              onClick={() => setActiveMode('enhanced')}
            >
              Enhanced Scoring
            </Button>
            <Button 
              variant={activeMode === 'classic' ? 'default' : 'outline'}
              onClick={() => setActiveMode('classic')}
            >
              Classic View
            </Button>
          </div>

      {!selectedGameId && upcomingGames?.length !== 0 && (
            <Card>
              <CardHeader>
                <CardTitle>スコアキーピング</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-neutral-100 rounded-full mx-auto flex items-center justify-center mb-4">
                    <i className="ri-baseball-line text-4xl text-primary"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">スコアキーピングを開始</h3>
                  <p className="text-neutral-500 max-w-md mx-auto mb-6">
                    試合のスコアキーピングを開始するには、上の「スコアキーピング開始」ボタンをクリックして試合を選択してください。
                  </p>
                  <Button onClick={() => setIsSelectingGame(true)}>
                    <i className="ri-baseball-line mr-1"></i> スコアキーピング開始
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>スコアキーピングガイド</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-record-circle-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">ヒット入力</h4>
                      <p className="text-sm text-neutral-500">「ヒット」ボタンをクリックして、ヒットの種類を選択します。</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-run-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">走塁操作</h4>
                      <p className="text-sm text-neutral-500">「走塁」ボタンを使用して、走者の進塁や盗塁を記録します。</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-chat-delete-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">アウト記録</h4>
                      <p className="text-sm text-neutral-500">「アウト」ボタンをクリックして、アウトのタイプと詳細を記録します。</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-exchange-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">選手交代</h4>
                      <p className="text-sm text-neutral-500">「選手交代」ボタンで投手交代や打順変更を記録できます。</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>日本式記録のヒント</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-information-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">犠打の記録</h4>
                      <p className="text-sm text-neutral-500">日本式では犠打（バント）の統計を重視します。専用ボタンで記録してください。</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-information-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">引き分けルール</h4>
                      <p className="text-sm text-neutral-500">12回終了時点で同点の場合は引き分けとして記録します。</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-information-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">エラーの記録</h4>
                      <p className="text-sm text-neutral-500">エラーの判断と記録は日本式の基準に従ってください。</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <i className="ri-information-line text-primary"></i>
                    </div>
                    <div>
                      <h4 className="font-medium">チーム統計の重視</h4>
                      <p className="text-sm text-neutral-500">個人成績と同様にチーム全体の統計も詳細に記録します。</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Start Game Dialog */}
      <Dialog open={isSelectingGame} onOpenChange={setIsSelectingGame}>
        <DialogTrigger asChild>
          <Button className="hidden">
            <i className="ri-baseball-line mr-1"></i> スコアキーピング開始
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>スコアキーピングを開始</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="gameId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>試合を選択</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="試合を選択" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {upcomingGames && upcomingGames.map((game) => (
                          <SelectItem key={game.id} value={game.id.toString()}>
                            {game.date} {game.time} - vs {game.isHome ? game.awayTeamName : game.homeTeamName}
                          </SelectItem>
                        ))}
                        <SelectItem value="practice">練習モード</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2 pt-2">
                <Button variant="outline" type="button" onClick={() => setIsSelectingGame(false)}>
                  キャンセル
                </Button>
                <Button type="submit">開始</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* End Scoring Button */}
      {selectedGameId && activeMode === 'classic' && (
        <div className="flex justify-center mt-6">
          <Button variant="outline" onClick={handleEndScoring}>
            <i className="ri-stop-circle-line mr-1"></i> スコアキーピング終了
          </Button>
        </div>
      )}
    </div>
  );
}