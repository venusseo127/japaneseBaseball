import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FanMessage } from "@/types";
import { useQuery } from "@tanstack/react-query";

export default function FanEngagement() {
  const { data: fanMessages, isLoading } = useQuery<FanMessage[]>({
    queryKey: ['/api/fan-messages'],
  });

  // Format timestamp to readable form
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return "今日";
    } else if (diffDays === 1) {
      return "昨日";
    } else if (diffDays < 7) {
      return `${diffDays}日前`;
    } else {
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 pt-6">
        <CardTitle className="text-lg font-bold">ファンの応援</CardTitle>
        <a href="#" className="text-primary text-sm hover:underline">すべて表示</a>
      </CardHeader>
      <CardContent className="pb-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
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
                      <span className="text-xs text-neutral-500">{formatTime(message.timestamp)}</span>
                    </div>
                    <p className="text-sm mt-1">{message.content}</p>
                    <div className="flex items-center space-x-3 mt-2">
                      <button className="text-xs flex items-center text-neutral-600 hover:text-primary">
                        <i className="ri-heart-line mr-1"></i> いいね ({message.likes})
                      </button>
                      <button className="text-xs flex items-center text-neutral-600 hover:text-primary">
                        <i className="ri-chat-1-line mr-1"></i> 返信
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
            <p>ファンからの応援メッセージがありません</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
