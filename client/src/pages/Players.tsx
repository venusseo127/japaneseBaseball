import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Player } from "@/types";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

const playerFormSchema = z.object({
  number: z.string().min(1, { message: "Jersey number is required" }),
  name: z.string().min(1, { message: "Name is required" }),
  position: z.string().min(1, { message: "Position is required" }),
});

type PlayerFormValues = z.infer<typeof playerFormSchema>;

export default function Players() {
  const { t } = useLanguage();
  const { data: players, isLoading } = useQuery<Player[]>({
    queryKey: ['/api/players'],
  });
  
  const [isAddingPlayer, setIsAddingPlayer] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<PlayerFormValues>({
    resolver: zodResolver(playerFormSchema),
    defaultValues: {
      number: "",
      name: "",
      position: "",
    },
  });
  
  const onSubmit = async (values: PlayerFormValues) => {
    try {
      await apiRequest("POST", "/api/players", {
        number: parseInt(values.number),
        name: values.name,
        position: values.position,
        battingAvg: 0,
        homeRuns: 0,
        rbi: 0,
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/players'] });
      form.reset();
      setIsAddingPlayer(false);
      
      toast({
        title: "Player added successfully",
        description: `${values.name} has been registered`,
      });
    } catch (error) {
      toast({
        title: "Error occurred",
        description: "Failed to add player. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  const positions = [
    "Pitcher", "Catcher", "First Base", "Second Base", "Third Base", "Shortstop", "Outfield", "Designated Hitter"
  ];

  return (
    <>
      <div className="flex justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('players.title')}</h1>
          <p className="text-neutral-500">{t('players.subtitle')}</p>
        </div>
        <Dialog open={isAddingPlayer} onOpenChange={setIsAddingPlayer}>
          <DialogTrigger asChild>
            <Button>
              <i className="ri-add-line mr-1"></i> {t('players.addPlayer')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Player Registration</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('players.number')}</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('players.name')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('players.position')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select position" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {positions.map((position) => (
                            <SelectItem key={position} value={position}>
                              {position}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2 pt-2">
                  <Button variant="outline" type="button" onClick={() => setIsAddingPlayer(false)}>
                    {t('actions.cancel')}
                  </Button>
                  <Button type="submit">{t('actions.add')}</Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Player List</CardTitle>
              <div className="relative w-64">
                <Input type="text" placeholder="Search players..." className="pl-8" />
                <i className="ri-search-line absolute left-2.5 top-2.5 text-neutral-400"></i>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 flex justify-center">
                <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary rounded-full animate-spin"></div>
              </div>
            ) : players && players.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('players.number')}</TableHead>
                    <TableHead>{t('players.name')}</TableHead>
                    <TableHead>{t('players.position')}</TableHead>
                    <TableHead>{t('players.battingAvg')}</TableHead>
                    <TableHead>{t('players.homeRuns')}</TableHead>
                    <TableHead>{t('players.rbi')}</TableHead>
                    <TableHead>{t('players.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell>{player.number}</TableCell>
                      <TableCell className="font-medium">{player.name}</TableCell>
                      <TableCell>{player.position}</TableCell>
                      <TableCell>{player.battingAvg.toFixed(3)}</TableCell>
                      <TableCell>{player.homeRuns}</TableCell>
                      <TableCell>{player.rbi}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <i className="ri-pencil-line"></i>
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive">
                            <i className="ri-delete-bin-line"></i>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-8 text-center text-neutral-500">
                <i className="ri-user-line text-3xl mb-2"></i>
                <p>{t('players.noPlayers')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
