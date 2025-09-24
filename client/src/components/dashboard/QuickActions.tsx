import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function QuickActions() {
  return (
    <Card>
      <CardHeader className="pb-2 pt-6">
        <CardTitle className="text-lg font-bold">クイックアクション</CardTitle>
      </CardHeader>
      <CardContent className="pb-6">
        <div className="space-y-3">
          <Link href="/scorekeeping">
            <Button className="w-full justify-start" variant="default">
              <i className="ri-baseball-line mr-2"></i> スコアキーピング開始
            </Button>
          </Link>
          <Link href="/schedule">
            <Button className="w-full justify-start" variant="outline">
              <i className="ri-calendar-2-line mr-2"></i> 試合を追加
            </Button>
          </Link>
          <Link href="/teams">
            <Button className="w-full justify-start" variant="outline">
              <i className="ri-group-line mr-2"></i> チーム練習計画
            </Button>
          </Link>
          <Link href="/messages">
            <Button className="w-full justify-start" variant="outline">
              <i className="ri-message-2-line mr-2"></i> チームに連絡
            </Button>
          </Link>
          <Link href="/statistics">
            <Button className="w-full justify-start" variant="outline">
              <i className="ri-file-chart-line mr-2"></i> 統計レポート出力
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
