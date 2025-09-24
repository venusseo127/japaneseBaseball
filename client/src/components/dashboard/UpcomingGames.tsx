import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Game } from "@/types";
import { useQuery } from "@tanstack/react-query";

export default function UpcomingGames() {
  const { data: upcomingGames, isLoading } = useQuery<Game[]>({
    queryKey: ['/api/games/upcoming'],
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 pt-6">
        <CardTitle className="text-lg font-bold">今後の試合</CardTitle>
        <a href="#" className="text-primary text-sm hover:underline">すべて表示</a>
      </CardHeader>
      <CardContent className="pb-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-neutral-100 animate-pulse rounded-md"></div>
            ))}
          </div>
        ) : upcomingGames && upcomingGames.length > 0 ? (
          <div className="space-y-4">
            {upcomingGames.map((game) => (
              <div key={game.id} className="flex items-center p-3 border rounded-md border-neutral-200 bg-white">
                <div className="flex-1">
                  <p className="font-medium">vs {game.isHome ? game.awayTeamName : game.homeTeamName}</p>
                  <p className="text-sm text-neutral-600">{game.date} {game.time}</p>
                </div>
                <div className="text-right">
                  <Badge variant={game.isHome ? "default" : "secondary"}>
                    {game.isHome ? "ホーム" : "アウェイ"}
                  </Badge>
                  <p className="text-sm text-neutral-600 mt-1">{game.location}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-neutral-500">
            <i className="ri-calendar-line text-3xl mb-2"></i>
            <p>今後の試合はありません</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
