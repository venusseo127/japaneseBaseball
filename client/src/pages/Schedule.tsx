import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Game } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

const gameFormSchema = z.object({
  awayTeam: z.string().min(1, { message: "Please select visiting team" }),
  date: z.string().min(1, { message: "Please enter date" }),
  time: z.string().min(1, { message: "Please enter time" }),
  location: z.string().min(1, { message: "Please enter location" }),
});

type GameFormValues = z.infer<typeof gameFormSchema>;

export default function Schedule() {
  const { t } = useLanguage();
  const { data: upcomingGames, isLoading: upcomingLoading } = useQuery<Game[]>({
    queryKey: ['/api/games/upcoming'],
  });
  
  const { data: recentGames, isLoading: recentLoading } = useQuery<Game[]>({
    queryKey: ['/api/games/recent'],
  });
  
  const { data: teams } = useQuery<{id: number, name: string}[]>({
    queryKey: ['/api/teams/list'],
  });
  
  const [isAddingGame, setIsAddingGame] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<GameFormValues>({
    resolver: zodResolver(gameFormSchema),
    defaultValues: {
      awayTeam: "",
      date: "",
      time: "",
      location: "",
    },
  });
  
  const onSubmit = async (values: GameFormValues) => {
    try {
      await apiRequest("POST", "/api/games", {
        awayTeam: values.awayTeam,
        date: values.date,
        time: values.time,
        location: values.location,
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/games/upcoming'] });
      form.reset();
      setIsAddingGame(false);
      
      toast({
        title: "Game added successfully",
        description: `Opponent: ${values.awayTeam}, Date: ${values.date} ${values.time}`,
      });
    } catch (error) {
      toast({
        title: "Error occurred",
        description: "Failed to add game. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('schedule.title')}</h1>
          <p className="text-neutral-500">{t('schedule.subtitle')}</p>
        </div>
        <Dialog open={isAddingGame} onOpenChange={setIsAddingGame}>
          <DialogTrigger asChild>
            <Button>
              <i className="ri-add-line mr-1"></i> {t('schedule.addGame')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('schedule.addGame')}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="awayTeam"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('schedule.opponent')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select team" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teams && teams.map((team) => (
                            <SelectItem key={team.id} value={team.name}>
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('schedule.date')}</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('schedule.time')}</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('schedule.location')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2 pt-2">
                  <Button variant="outline" type="button" onClick={() => setIsAddingGame(false)}>
                    {t('actions.cancel')}
                  </Button>
                  <Button type="submit">{t('actions.add')}</Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="upcoming">{t('schedule.upcoming')}</TabsTrigger>
          <TabsTrigger value="recent">{t('schedule.recent')}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>{t('schedule.upcoming')}</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingLoading ? (
                <div className="py-8 flex justify-center">
                  <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary rounded-full animate-spin"></div>
                </div>
              ) : upcomingGames && upcomingGames.length > 0 ? (
                <div className="space-y-4">
                  {upcomingGames.map((game) => (
                    <div key={game.id} className="p-4 border rounded-md flex items-center justify-between">
                      <div className="flex flex-col">
                        <div className="font-medium">{game.date} {game.time}</div>
                        <div className="text-neutral-500">{game.location}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold">vs {game.isHome ? game.awayTeamName : game.homeTeamName}</div>
                        <Badge variant={game.isHome ? "default" : "secondary"}>
                          {game.isHome ? t('schedule.home') : t('schedule.away')}
                        </Badge>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <i className="ri-pencil-line mr-1"></i> {t('actions.edit')}
                        </Button>
                        <Button variant="default" size="sm">
                          <i className="ri-record-circle-line mr-1"></i> Record
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-neutral-500">
                  <i className="ri-calendar-line text-3xl mb-2"></i>
                  <p>{t('schedule.noUpcoming')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="recent">
          <Card>
            <CardHeader>
              <CardTitle>{t('schedule.recent')}</CardTitle>
            </CardHeader>
            <CardContent>
              {recentLoading ? (
                <div className="py-8 flex justify-center">
                  <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary rounded-full animate-spin"></div>
                </div>
              ) : recentGames && recentGames.length > 0 ? (
                <div className="space-y-4">
                  {recentGames.map((game) => (
                    <div key={game.id} className="p-4 border rounded-md flex items-center justify-between">
                      <div className="flex flex-col">
                        <div className="font-medium">{game.date}</div>
                        <div className="text-neutral-500">{game.location}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold">
                          {game.homeTeamName} {game.homeTeamScore} - {game.awayTeamScore} {game.awayTeamName}
                        </div>
                        <Badge 
                          variant="outline" 
                          className={`
                            ${game.isHome && game.homeTeamScore! > game.awayTeamScore! ? "bg-success" : ""}
                            ${game.isHome && game.homeTeamScore! < game.awayTeamScore! ? "bg-error" : ""}
                            ${!game.isHome && game.homeTeamScore! < game.awayTeamScore! ? "bg-success" : ""}
                            ${!game.isHome && game.homeTeamScore! > game.awayTeamScore! ? "bg-error" : ""}
                            ${game.homeTeamScore === game.awayTeamScore ? "bg-neutral-500" : ""}
                            text-white border-transparent
                          `}
                        >
                          {game.homeTeamScore === game.awayTeamScore && "Tie"}
                          {game.isHome && game.homeTeamScore! > game.awayTeamScore! && "Win"}
                          {game.isHome && game.homeTeamScore! < game.awayTeamScore! && "Loss"}
                          {!game.isHome && game.homeTeamScore! < game.awayTeamScore! && "Win"}
                          {!game.isHome && game.homeTeamScore! > game.awayTeamScore! && "Loss"}
                        </Badge>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <i className="ri-file-list-line mr-1"></i> Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-neutral-500">
                  <i className="ri-baseball-line text-3xl mb-2"></i>
                  <p>{t('schedule.noRecent')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
