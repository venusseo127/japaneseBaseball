
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { BaseballGame, BaseballPlayer, PlayerStats } from "@/types";

interface StatsDisplayProps {
  game: BaseballGame;
  players: BaseballPlayer[];
}

export default function StatsDisplay({ game, players }: StatsDisplayProps) {
  const { t } = useLanguage();

  // Calculate stats from plays (simplified)
  const calculateBattingStats = (playerId: number) => {
    const playerPlays = game.plays.filter(play => play.batterId === playerId);
    const atBats = playerPlays.filter(play => 
      !['walk', 'hbp', 'sacrifice_fly', 'sacrifice_bunt'].includes(play.outcome.type)
    ).length;
    const hits = playerPlays.filter(play => 
      ['single', 'double', 'triple', 'homerun'].includes(play.outcome.type)
    ).length;
    const runs = playerPlays.reduce((sum, play) => 
      play.runners.filter(r => r.runnerId === playerId && r.toBase === 'home').length + sum, 0
    );
    const rbis = playerPlays.reduce((sum, play) => sum + play.outcome.rbis, 0);

    return {
      ab: atBats,
      h: hits,
      r: runs,
      rbi: rbis,
      avg: atBats > 0 ? (hits / atBats).toFixed(3) : '.000',
    };
  };

  const calculatePitchingStats = (playerId: number) => {
    const pitcherPlays = game.plays.filter(play => play.pitcherId === playerId);
    const innings = Math.floor(pitcherPlays.length / 3) + ((pitcherPlays.length % 3) / 3);
    const hits = pitcherPlays.filter(play => 
      ['single', 'double', 'triple', 'homerun'].includes(play.outcome.type)
    ).length;
    const strikeouts = pitcherPlays.filter(play => play.outcome.type === 'strikeout').length;
    const walks = pitcherPlays.filter(play => play.outcome.type === 'walk').length;
    const earnedRuns = pitcherPlays.reduce((sum, play) => sum + play.outcome.rbis, 0);

    return {
      ip: innings.toFixed(1),
      h: hits,
      r: earnedRuns,
      er: earnedRuns,
      bb: walks,
      so: strikeouts,
      era: innings > 0 ? ((earnedRuns * 9) / innings).toFixed(2) : '0.00',
    };
  };

  const teamStats = {
    runs: game.plays.reduce((sum, play) => sum + play.outcome.rbis, 0),
    hits: game.plays.filter(play => 
      ['single', 'double', 'triple', 'homerun'].includes(play.outcome.type)
    ).length,
    errors: game.plays.filter(play => play.outcome.type === 'error').length,
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t('scorekeeping.stats.boxScore')}</h1>
        <p className="text-neutral-500">Game statistics and box score</p>
      </div>

      {/* Game Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Game Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{game.finalScore?.home || 0}</div>
              <div className="text-sm text-neutral-500">Home</div>
            </div>
            <div>
              <div className="text-lg">vs</div>
              <div className="text-sm text-neutral-500">Final</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{game.finalScore?.away || 0}</div>
              <div className="text-sm text-neutral-500">Away</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <div className="font-semibold">{teamStats.runs}</div>
              <div className="text-neutral-500">Runs</div>
            </div>
            <div>
              <div className="font-semibold">{teamStats.hits}</div>
              <div className="text-neutral-500">Hits</div>
            </div>
            <div>
              <div className="font-semibold">{teamStats.errors}</div>
              <div className="text-neutral-500">Errors</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Tabs */}
      <Tabs defaultValue="batting">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="batting">{t('scorekeeping.stats.batting')}</TabsTrigger>
          <TabsTrigger value="pitching">{t('scorekeeping.stats.pitching')}</TabsTrigger>
          <TabsTrigger value="fielding">{t('scorekeeping.stats.fielding')}</TabsTrigger>
        </TabsList>

        {/* Batting Stats */}
        <TabsContent value="batting">
          <Card>
            <CardHeader>
              <CardTitle>{t('scorekeeping.stats.batting')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>AB</TableHead>
                    <TableHead>H</TableHead>
                    <TableHead>R</TableHead>
                    <TableHead>RBI</TableHead>
                    <TableHead>AVG</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map(player => {
                    const stats = calculateBattingStats(player.id);
                    return (
                      <TableRow key={player.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary">{player.jerseyNumber}</Badge>
                            <span className="font-medium">{player.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{stats.ab}</TableCell>
                        <TableCell>{stats.h}</TableCell>
                        <TableCell>{stats.r}</TableCell>
                        <TableCell>{stats.rbi}</TableCell>
                        <TableCell className="font-mono">{stats.avg}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pitching Stats */}
        <TabsContent value="pitching">
          <Card>
            <CardHeader>
              <CardTitle>{t('scorekeeping.stats.pitching')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>IP</TableHead>
                    <TableHead>H</TableHead>
                    <TableHead>R</TableHead>
                    <TableHead>ER</TableHead>
                    <TableHead>BB</TableHead>
                    <TableHead>SO</TableHead>
                    <TableHead>ERA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players
                    .filter(player => player.positions.includes('P'))
                    .map(player => {
                    const stats = calculatePitchingStats(player.id);
                    return (
                      <TableRow key={player.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary">{player.jerseyNumber}</Badge>
                            <span className="font-medium">{player.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{stats.ip}</TableCell>
                        <TableCell>{stats.h}</TableCell>
                        <TableCell>{stats.r}</TableCell>
                        <TableCell>{stats.er}</TableCell>
                        <TableCell>{stats.bb}</TableCell>
                        <TableCell>{stats.so}</TableCell>
                        <TableCell className="font-mono">{stats.era}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fielding Stats */}
        <TabsContent value="fielding">
          <Card>
            <CardHeader>
              <CardTitle>{t('scorekeeping.stats.fielding')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>PO</TableHead>
                    <TableHead>A</TableHead>
                    <TableHead>E</TableHead>
                    <TableHead>FPCT</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map(player => (
                    <TableRow key={player.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary">{player.jerseyNumber}</Badge>
                          <span className="font-medium">{player.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          {player.positions.map(pos => (
                            <Badge key={pos} variant="outline" className="text-xs">{pos}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>0</TableCell>
                      <TableCell>0</TableCell>
                      <TableCell>0</TableCell>
                      <TableCell className="font-mono">1.000</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
