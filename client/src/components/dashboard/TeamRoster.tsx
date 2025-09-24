import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Player } from "@/types";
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

const playerFormSchema = z.object({
  number: z.string().min(1, { message: "背番号は必須です" }),
  name: z.string().min(1, { message: "名前は必須です" }),
  position: z.string().min(1, { message: "ポジションは必須です" }),
});

type PlayerFormValues = z.infer<typeof playerFormSchema>;

export default function TeamRoster() {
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
        title: "選手を追加しました",
        description: `${values.name} を登録しました`,
      });
    } catch (error) {
      toast({
        title: "エラーが発生しました",
        description: "選手の追加に失敗しました。再度お試しください。",
        variant: "destructive",
      });
    }
  };
  
  const positions = [
    "投手", "捕手", "一塁手", "二塁手", "三塁手", "遊撃手", "外野手", "指名打者"
  ];

  return (
    <Card className="col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 pt-6">
        <CardTitle className="text-lg font-bold">チームメンバー</CardTitle>
        <Dialog open={isAddingPlayer} onOpenChange={setIsAddingPlayer}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <i className="ri-add-line mr-1"></i> 選手を追加
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>選手を追加</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>背番号</FormLabel>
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
                      <FormLabel>名前</FormLabel>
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
                      <FormLabel>ポジション</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="ポジションを選択" />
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
                    キャンセル
                  </Button>
                  <Button type="submit">追加</Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="pb-6">
        <div className="overflow-x-auto -mx-6">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200 text-left">
                <th className="pl-6 pr-2 py-3 text-sm font-medium text-neutral-500">背番号</th>
                <th className="px-2 py-3 text-sm font-medium text-neutral-500">名前</th>
                <th className="px-2 py-3 text-sm font-medium text-neutral-500">ポジション</th>
                <th className="px-2 py-3 text-sm font-medium text-neutral-500">打率</th>
                <th className="px-2 py-3 text-sm font-medium text-neutral-500">本塁打</th>
                <th className="px-2 py-3 text-sm font-medium text-neutral-500">打点</th>
                <th className="px-2 py-3 text-sm font-medium text-neutral-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    <div className="flex justify-center">
                      <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary rounded-full animate-spin"></div>
                    </div>
                  </td>
                </tr>
              ) : players && players.length > 0 ? (
                players.map((player) => (
                  <tr key={player.id} className="border-b border-neutral-100 hover:bg-neutral-50">
                    <td className="pl-6 pr-2 py-3 text-sm">{player.number}</td>
                    <td className="px-2 py-3 text-sm font-medium">{player.name}</td>
                    <td className="px-2 py-3 text-sm">{player.position}</td>
                    <td className="px-2 py-3 text-sm">{player.battingAvg.toFixed(3)}</td>
                    <td className="px-2 py-3 text-sm">{player.homeRuns}</td>
                    <td className="px-2 py-3 text-sm">{player.rbi}</td>
                    <td className="px-2 py-3 text-sm">
                      <div className="flex space-x-2">
                        <button className="text-neutral-500 hover:text-primary">
                          <i className="ri-pencil-line"></i>
                        </button>
                        <button className="text-neutral-500 hover:text-error">
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    選手が登録されていません
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
