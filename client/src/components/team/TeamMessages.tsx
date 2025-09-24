import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Message } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const messageFormSchema = z.object({
  content: z.string().min(1, { message: "メッセージを入力してください" }),
});

type MessageFormValues = z.infer<typeof messageFormSchema>;

export default function TeamMessages() {
  const { data: messages, isLoading } = useQuery<Message[]>({
    queryKey: ['/api/messages'],
  });
  
  const [isAddingMessage, setIsAddingMessage] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<MessageFormValues>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: {
      content: "",
    },
  });
  
  const onSubmit = async (values: MessageFormValues) => {
    try {
      await apiRequest("POST", "/api/messages", {
        content: values.content,
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      form.reset();
      setIsAddingMessage(false);
      
      toast({
        title: "メッセージを送信しました",
        description: "チームメンバーに通知されます",
      });
    } catch (error) {
      toast({
        title: "エラーが発生しました",
        description: "メッセージの送信に失敗しました。再度お試しください。",
        variant: "destructive",
      });
    }
  };

  // Format timestamp to readable form
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === now.toDateString()) {
      return `今日 ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `昨日 ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    } else {
      return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 pt-6">
        <CardTitle className="text-lg font-bold">チームメッセージ</CardTitle>
        <Dialog open={isAddingMessage} onOpenChange={setIsAddingMessage}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <i className="ri-add-line mr-1"></i> 新規メッセージ
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>新規メッセージ</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>メッセージ内容</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="チームメンバーへのメッセージを入力してください" 
                          className="min-h-[100px]" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2 pt-2">
                  <Button variant="outline" type="button" onClick={() => setIsAddingMessage(false)}>
                    キャンセル
                  </Button>
                  <Button type="submit">送信</Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="pb-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 bg-neutral-100 animate-pulse rounded-md"></div>
            ))}
          </div>
        ) : messages && messages.length > 0 ? (
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="p-3 border rounded-md border-neutral-200 bg-white">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium">{message.senderName}</span>
                  <span className="text-xs text-neutral-500">{formatTime(message.timestamp)}</span>
                </div>
                <p className="text-sm mb-1">{message.content}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-neutral-500">
                    既読: {message.readCount}/{message.totalRecipients}
                  </span>
                  <button className="text-xs text-primary hover:underline">返信</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-neutral-500">
            <i className="ri-message-2-line text-3xl mb-2"></i>
            <p>メッセージがありません</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
