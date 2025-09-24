import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Game } from "@/types";
import { useQuery } from "@tanstack/react-query";

export default function RecentResults() {
  const { data: recentGames, isLoading } = useQuery<Game[]>({
    queryKey: ['/api/games/recent'],
  });

  // Function to determine game result status badge
  const getResultBadge = (game: Game) => {
    if (!game.homeTeamScore || !game.awayTeamScore) return null;
    
    const isHomeTeam = game.isHome;
    const homeScore = game.homeTeamScore;
    const awayScore = game.awayTeamScore;
    
    if (homeScore === awayScore) {
      return <Badge variant="outline" className="bg-neutral-500 text-white border-transparent">引分</Badge>;
    }
    
    if ((isHomeTeam && homeScore > awayScore) || (!isHomeTeam && awayScore > homeScore)) {
      return <Badge variant="outline" className="bg-success text-white border-transparent">勝利</Badge>;
    }
    
    return <Badge variant="outline" className="bg-error text-white border-transparent">敗北</Badge>;
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 pt-6">
        <CardTitle className="text-lg font-bold">最近の結果</CardTitle>
        <a href="#" className="text-primary text-sm hover:underline">すべて表示</a>
      </CardHeader>
      <CardContent className="pb-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-neutral-100 animate-pulse rounded-md"></div>
            ))}
          </div>
        ) : recentGames && recentGames.length > 0 ? (
          <div className="space-y-4">
            {recentGames.map((game) => (
              <div key={game.id} className="flex items-center p-3 border rounded-md border-neutral-200 bg-white">
                <div className="flex-1">
                  <p className="font-medium">vs {game.isHome ? game.awayTeamName : game.homeTeamName}</p>
                  <p className="text-sm text-neutral-600">{game.date}</p>
                </div>
                <div className="text-right flex items-center space-x-2">
                  {getResultBadge(game)}
                  <span className="font-medium">
                    {game.homeTeamScore} - {game.awayTeamScore}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-neutral-500">
            <i className="ri-baseball-line text-3xl mb-2"></i>
            <p>最近の試合結果はありません</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
