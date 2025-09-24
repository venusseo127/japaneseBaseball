import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Player, Team } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Statistics() {
  const { t } = useLanguage();
  const [statType, setStatType] = useState("batting");
  
  const { data: team } = useQuery<Team>({
    queryKey: ['/api/team/current'],
  });
  
  const { data: players, isLoading: playersLoading } = useQuery<Player[]>({
    queryKey: ['/api/players'],
  });
  
  // Colors for charts
  const COLORS = ['#E60012', '#003DA5', '#FFC629', '#10B981', '#6C757D'];
  
  // Transform player data for batting stats chart
  const getBattingData = () => {
    if (!players) return [];
    
    return players
      .filter(player => player.battingAvg > 0)
      .sort((a, b) => b.battingAvg - a.battingAvg)
      .slice(0, 5)
      .map(player => ({
        name: player.name,
        value: player.battingAvg
      }));
  };
  
  // Transform player data for home runs chart
  const getHomeRunData = () => {
    if (!players) return [];
    
    return players
      .filter(player => player.homeRuns > 0)
      .sort((a, b) => b.homeRuns - a.homeRuns)
      .slice(0, 10)
      .map(player => ({
        name: player.name,
        本塁打: player.homeRuns
      }));
  };
  
  // Transform player data for RBI chart
  const getRbiData = () => {
    if (!players) return [];
    
    return players
      .filter(player => player.rbi > 0)
      .sort((a, b) => b.rbi - a.rbi)
      .slice(0, 10)
      .map(player => ({
        name: player.name,
        打点: player.rbi
      }));
  };

  const battingData = getBattingData();
  const homeRunData = getHomeRunData();
  const rbiData = getRbiData();

  return (
    <>
      <div className="flex justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('statistics.title')}</h1>
          <p className="text-neutral-500">{t('statistics.subtitle')}</p>
        </div>
        <div className="w-48">
          <Select value={statType} onValueChange={setStatType}>
            <SelectTrigger>
              <SelectValue placeholder="Statistics Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="batting">Batting Stats</SelectItem>
              <SelectItem value="pitching">Pitching Stats</SelectItem>
              <SelectItem value="team">Team Stats</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="charts" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="charts">{t('statistics.charts')}</TabsTrigger>
          <TabsTrigger value="tables">{t('statistics.tables')}</TabsTrigger>
          <TabsTrigger value="export">{t('statistics.export')}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="charts">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Batting Average Chart */}
            <Card>
              <CardHeader>
                <CardTitle>{t('statistics.battingTop')}</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                {playersLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary rounded-full animate-spin"></div>
                  </div>
                ) : battingData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={battingData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, value }) => `${name}: ${value.toFixed(3)}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {battingData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => value.toFixed(3)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-neutral-500">
                    {t('statistics.noData')}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Home Runs Chart */}
            <Card>
              <CardHeader>
                <CardTitle>{t('statistics.hrRanking')}</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                {playersLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary rounded-full animate-spin"></div>
                  </div>
                ) : homeRunData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={homeRunData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={80} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="本塁打" fill="#E60012" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-neutral-500">
                    {t('statistics.noData')}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* RBI Chart */}
            <Card>
              <CardHeader>
                <CardTitle>{t('statistics.rbiRanking')}</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                {playersLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary rounded-full animate-spin"></div>
                  </div>
                ) : rbiData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={rbiData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={80} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="打点" fill="#003DA5" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-neutral-500">
                    {t('statistics.noData')}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Team Performance */}
            <Card>
              <CardHeader>
                <CardTitle>{t('statistics.teamPerformance')}</CardTitle>
              </CardHeader>
              <CardContent>
                {team ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center border rounded-lg p-4">
                        <div className="text-2xl font-bold">{team.wins}</div>
                        <div className="text-neutral-500">Wins</div>
                      </div>
                      <div className="text-center border rounded-lg p-4">
                        <div className="text-2xl font-bold">{team.losses}</div>
                        <div className="text-neutral-500">Losses</div>
                      </div>
                      <div className="text-center border rounded-lg p-4">
                        <div className="text-2xl font-bold">{team.ties}</div>
                        <div className="text-neutral-500">Ties</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center border rounded-lg p-4">
                        <div className="text-2xl font-bold">{team.battingAvg.toFixed(3)}</div>
                        <div className="text-neutral-500">Team Batting Avg</div>
                      </div>
                      <div className="text-center border rounded-lg p-4">
                        <div className="text-2xl font-bold">{team.era.toFixed(2)}</div>
                        <div className="text-neutral-500">ERA</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-neutral-500">
                    {t('statistics.noData')}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="tables">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center p-8">
                <i className="ri-file-chart-line text-5xl text-neutral-300 mb-2"></i>
                <p className="text-neutral-500">Detailed statistics tables will be added in future updates</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="export">
          <Card>
            <CardHeader>
              <CardTitle>Data Export</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center p-8">
                <i className="ri-file-download-line text-5xl text-neutral-300 mb-2"></i>
                <p className="text-neutral-500">Export functionality will be added in future updates</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
