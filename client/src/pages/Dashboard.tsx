import StatsCard from "@/components/dashboard/StatsCard";
import UpcomingGames from "@/components/dashboard/UpcomingGames";
import RecentResults from "@/components/dashboard/RecentResults";
import TeamRoster from "@/components/dashboard/TeamRoster";
import QuickActions from "@/components/dashboard/QuickActions";
import TeamMessages from "@/components/team/TeamMessages";
import FanEngagement from "@/components/team/FanEngagement";
import { useQuery } from "@tanstack/react-query";
import { StatsCardData, Team } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Dashboard() {
  const { t } = useLanguage();
  const { data: team } = useQuery<Team>({
    queryKey: ['/api/team/current'],
  });

  // Stat cards data
  const statsData: StatsCardData[] = [
    {
      title: t('dashboard.nextGame'),
      value: t('dashboard.nextGameValue'),
      subtitle: t('dashboard.nextGameSubtitle'),
      icon: "calendar-event-line"
    },
    {
      title: t('dashboard.seasonRecord'),
      value: team ? t('dashboard.recordValue').replace('{wins}', team.wins.toString()).replace('{losses}', team.losses.toString()).replace('{ties}', team.ties.toString()) : t('dashboard.noRecord'),
      subtitle: team ? t('dashboard.winRate').replace('{rate}', (team.wins / (team.wins + team.losses)).toFixed(3)) : t('dashboard.noWinRate'),
      icon: "trophy-line"
    },
    {
      title: t('dashboard.teamBatting'),
      value: team ? team.battingAvg.toFixed(3) : ".000",
      subtitle: team && team.leagueRankBatting ? t('dashboard.leagueRank').replace('{rank}', team.leagueRankBatting.toString()) : "-",
      icon: "bar-chart-grouped-line"
    },
    {
      title: t('dashboard.teamERA'),
      value: team ? team.era.toFixed(2) : "0.00",
      subtitle: team && team.leagueRankEra ? t('dashboard.leagueRank').replace('{rank}', team.leagueRankEra.toString()) : "-",
      icon: "bubble-chart-line"
    }
  ];

  return (
    <>
      {/* Dashboard Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t('dashboard.title')}</h1>
        <p className="text-neutral-500">{t('dashboard.teamName')}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statsData.map((stat, index) => (
          <StatsCard key={index} data={stat} />
        ))}
      </div>

      {/* Upcoming Games & Recent Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <UpcomingGames />
        <RecentResults />
      </div>

      {/* Team Management & Scorekeeping Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <TeamRoster />
        <QuickActions />
      </div>

      {/* Team Communication Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TeamMessages />
        <FanEngagement />
      </div>
    </>
  );
}
