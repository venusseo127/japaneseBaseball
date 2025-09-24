
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BaseballPlayer, TeamRole } from "@/types";
import { useToast } from "@/hooks/use-toast";

const teamSchema = z.object({
  name: z.string().min(1, "Team name is required"),
  season: z.string().min(1, "Season is required"),
  ageGroup: z.string().optional(),
  league: z.string().optional(),
  division: z.string().optional(),
});

const playerSchema = z.object({
  name: z.string().min(1, "Player name is required"),
  jerseyNumber: z.string().min(1, "Jersey number is required"),
  positions: z.array(z.string()).min(1, "At least one position is required"),
  battingHand: z.enum(['left', 'right', 'switch']),
  throwingHand: z.enum(['left', 'right']),
  dateOfBirth: z.string().optional(),
  contactInfo: z.string().optional(),
});

type TeamFormValues = z.infer<typeof teamSchema>;
type PlayerFormValues = z.infer<typeof playerSchema>;

export default function Teams() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("roster");
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);

  // Mock data - replace with actual API calls
  const [team] = useState({
    id: 1,
    name: "Tokyo Eagles",
    season: "2025 Spring",
    ageGroup: "12U",
    league: "Tokyo Youth League",
    division: "Division A",
    logo: "",
  });

  const [players, setPlayers] = useState<BaseballPlayer[]>([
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
  ]);

  const [staff, setStaff] = useState<TeamRole[]>([
    {
      id: 1,
      teamId: 1,
      userId: 1,
      role: "admin",
      permissions: ["manage_team", "schedule_games", "score_games"],
    },
    {
      id: 2,
      teamId: 1,
      userId: 2,
      role: "coach",
      permissions: ["score_games", "manage_roster"],
    },
  ]);

  const teamForm = useForm<TeamFormValues>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: "",
      season: "",
      ageGroup: "",
      league: "",
      division: "",
    },
  });

  const playerForm = useForm<PlayerFormValues>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      name: "",
      jerseyNumber: "",
      positions: [],
      battingHand: "right",
      throwingHand: "right",
      dateOfBirth: "",
      contactInfo: "",
    },
  });

  const onCreateTeam = async (values: TeamFormValues) => {
    try {
      // API call to create team
      toast({
        title: "Team created successfully",
        description: `${values.name} has been created for ${values.season}`,
      });
      setShowCreateTeam(false);
      teamForm.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create team. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onAddPlayer = async (values: PlayerFormValues) => {
    try {
      const newPlayer: BaseballPlayer = {
        id: Date.now(),
        teamId: team.id,
        ...values,
      };
      setPlayers(prev => [...prev, newPlayer]);
      
      toast({
        title: "Player added successfully",
        description: `${values.name} (#${values.jerseyNumber}) has been added to the roster`,
      });
      setShowAddPlayer(false);
      playerForm.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add player. Please try again.",
        variant: "destructive",
      });
    }
  };

  const positions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "DH"];

  return (
    <>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t('team.management')}</h1>
        <p className="text-neutral-500">Manage your team roster, staff, and settings</p>
      </div>

      {/* Team Info Card */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="w-16 h-16">
                <AvatarImage src={team.logo} alt={team.name} />
                <AvatarFallback>{team.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{team.name}</CardTitle>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant="secondary">{team.season}</Badge>
                  {team.ageGroup && <Badge variant="outline">{team.ageGroup}</Badge>}
                  {team.league && <Badge variant="outline">{team.league}</Badge>}
                </div>
              </div>
            </div>
            <Button variant="outline">
              <i className="ri-settings-line mr-1"></i>
              Team Settings
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Team Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="roster">{t('team.roster')}</TabsTrigger>
          <TabsTrigger value="staff">{t('team.staff')}</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Roster Tab */}
        <TabsContent value="roster">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Team Roster ({players.length} players)</CardTitle>
              <div className="flex space-x-2">
                <Dialog open={showAddPlayer} onOpenChange={setShowAddPlayer}>
                  <DialogTrigger asChild>
                    <Button>
                      <i className="ri-user-add-line mr-1"></i>
                      {t('team.addPlayer')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('team.addPlayer')}</DialogTitle>
                    </DialogHeader>
                    <Form {...playerForm}>
                      <form onSubmit={playerForm.handleSubmit(onAddPlayer)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={playerForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t('player.name')}</FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={playerForm.control}
                            name="jerseyNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t('player.jerseyNumber')}</FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={playerForm.control}
                            name="battingHand"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t('player.battingHand')}</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="left">{t('player.left')}</SelectItem>
                                    <SelectItem value="right">{t('player.right')}</SelectItem>
                                    <SelectItem value="switch">{t('player.switch')}</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={playerForm.control}
                            name="throwingHand"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t('player.throwingHand')}</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="left">{t('player.left')}</SelectItem>
                                    <SelectItem value="right">{t('player.right')}</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="flex justify-end space-x-2 pt-4">
                          <Button variant="outline" type="button" onClick={() => setShowAddPlayer(false)}>
                            Cancel
                          </Button>
                          <Button type="submit">Add Player</Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
                <Button variant="outline">
                  <i className="ri-upload-line mr-1"></i>
                  {t('team.importPlayers')}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Positions</TableHead>
                    <TableHead>B/T</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell className="font-mono">{player.jerseyNumber}</TableCell>
                      <TableCell className="font-medium">{player.name}</TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          {player.positions.map(pos => (
                            <Badge key={pos} variant="secondary" className="text-xs">{pos}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">
                        {player.battingHand.charAt(0).toUpperCase()}/{player.throwingHand.charAt(0).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <i className="ri-edit-line"></i>
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive">
                          <i className="ri-delete-bin-line"></i>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Staff Tab */}
        <TabsContent value="staff">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Team Staff ({staff.length} members)</CardTitle>
              <Button>
                <i className="ri-user-add-line mr-1"></i>
                {t('team.addStaff')}
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staff.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">Staff Member {member.id}</TableCell>
                      <TableCell>
                        <Badge variant={member.role === 'admin' ? 'default' : 'secondary'}>
                          {member.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {member.permissions.map(permission => (
                            <Badge key={permission} variant="outline" className="text-xs">
                              {permission.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <i className="ri-edit-line"></i>
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive">
                          <i className="ri-delete-bin-line"></i>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Team Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="teamName">{t('team.teamName')}</Label>
                  <Input id="teamName" value={team.name} className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="season">{t('team.season')}</Label>
                    <Input id="season" value={team.season} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="ageGroup">{t('team.ageGroup')}</Label>
                    <Input id="ageGroup" value={team.ageGroup} className="mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="league">{t('team.league')}</Label>
                    <Input id="league" value={team.league} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="division">{t('team.division')}</Label>
                    <Input id="division" value={team.division} className="mt-1" />
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <Button>Save Changes</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Team Dialog */}
      <Dialog open={showCreateTeam} onOpenChange={setShowCreateTeam}>
        <DialogTrigger asChild>
          <Button className="hidden">
            {t('team.createTeam')}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('team.createTeam')}</DialogTitle>
          </DialogHeader>
          <Form {...teamForm}>
            <form onSubmit={teamForm.handleSubmit(onCreateTeam)} className="space-y-4">
              <FormField
                control={teamForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('team.teamName')}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" type="button" onClick={() => setShowCreateTeam(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Team</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
