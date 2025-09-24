import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Message, FanMessage } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

const messageFormSchema = z.object({
  content: z.string().min(1, { message: "Please enter a message" }),
});

type MessageFormValues = z.infer<typeof messageFormSchema>;

export default function Messages() {
  const { t } = useLanguage();
  const { data: teamMessages, isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ['/api/messages'],
  });
  
  const { data: fanMessages, isLoading: fanMessagesLoading } = useQuery<FanMessage[]>({
    queryKey: ['/api/fan-messages'],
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
        title: "Message sent successfully",
        description: "Team members will be notified",
      });
    } catch (error) {
      toast({
        title: "Error occurred",
        description: "Failed to send message. Please try again.",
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
      return `${t('messages.today')} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `${t('messages.yesterday')} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    } else {
      return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    }
  };

  // Format fan message timestamp
  const formatFanTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return t('messages.today');
    } else if (diffDays === 1) {
      return t('messages.yesterday');
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return `${date.getMonth() + 1}/${date.getDate()}`;
    }
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('messages.title')}</h1>
          <p className="text-neutral-500">{t('messages.subtitle')}</p>
        </div>
        <Dialog open={isAddingMessage} onOpenChange={setIsAddingMessage}>
          <DialogTrigger asChild>
            <Button>
              <i className="ri-add-line mr-1"></i> {t('messages.addMessage')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('messages.addMessage')}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('messages.content')}</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter message for team members" 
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
                    {t('actions.cancel')}
                  </Button>
                  <Button type="submit">Send</Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Input 
            type="text" 
            placeholder="Search messages..." 
            className="pl-10"
          />
          <i className="ri-search-line absolute left-3 top-2.5 text-neutral-400"></i>
        </div>
      </div>

      <Tabs defaultValue="team" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="team">{t('messages.teamMessages')}</TabsTrigger>
          <TabsTrigger value="fan">{t('messages.fanMessages')}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle>{t('messages.teamMessages')}</CardTitle>
            </CardHeader>
            <CardContent>
              {messagesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-neutral-100 animate-pulse rounded-md"></div>
                  ))}
                </div>
              ) : teamMessages && teamMessages.length > 0 ? (
                <div className="space-y-4">
                  {teamMessages.map((message) => (
                    <div key={message.id} className="p-3 border rounded-md border-neutral-200 bg-white">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium">{message.senderName}</span>
                        <span className="text-xs text-neutral-500">{formatTime(message.timestamp)}</span>
                      </div>
                      <p className="text-sm mb-1">{message.content}</p>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-neutral-500">
                          Read: {message.readCount}/{message.totalRecipients}
                        </span>
                        <button className="text-xs text-primary hover:underline">{t('messages.reply')}</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-neutral-500">
                  <i className="ri-message-2-line text-3xl mb-2"></i>
                  <p>{t('messages.noMessages')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="fan">
          <Card>
            <CardHeader>
              <CardTitle>Fan Messages</CardTitle>
            </CardHeader>
            <CardContent>
              {fanMessagesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-neutral-100 animate-pulse rounded-md"></div>
                  ))}
                </div>
              ) : fanMessages && fanMessages.length > 0 ? (
                <div className="space-y-4">
                  {fanMessages.map((message) => (
                    <div key={message.id} className="p-3 border rounded-md border-neutral-200 bg-white">
                      <div className="flex items-start space-x-3">
                        {message.fanAvatar ? (
                          <img src={message.fanAvatar} alt={message.fanName} className="w-8 h-8 rounded-full" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-neutral-300 flex items-center justify-center">
                            <i className="ri-user-line text-neutral-600"></i>
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <span className="font-medium">{message.fanName}</span>
                            <span className="text-xs text-neutral-500">{formatFanTime(message.timestamp)}</span>
                          </div>
                          <p className="text-sm mt-1">{message.content}</p>
                          <div className="flex items-center space-x-3 mt-2">
                            <button className="text-xs flex items-center text-neutral-600 hover:text-primary">
                              <i className="ri-heart-line mr-1"></i> {t('messages.likes')} ({message.likes})
                            </button>
                            <button className="text-xs flex items-center text-neutral-600 hover:text-primary">
                              <i className="ri-chat-1-line mr-1"></i> {t('messages.reply')}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-neutral-500">
                  <i className="ri-user-heart-line text-3xl mb-2"></i>
                  <p>No fan messages available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
