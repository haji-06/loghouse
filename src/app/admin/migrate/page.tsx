'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { videoLikeService } from '@/lib/firestore';
import { toast } from 'sonner';
import { ArrowLeft, Database } from 'lucide-react';
import Link from 'next/link';

export default function MigratePage() {
  return (
    <AuthGuard requireAuth={true}>
      <MigrateContent />
    </AuthGuard>
  );
}

function MigrateContent() {
  const [isLoading, setIsLoading] = useState(false);

  const handleMigration = async () => {
    setIsLoading(true);
    try {
      await videoLikeService.migrateVideosLikesCount();
      toast.success('マイグレーションが完了しました！既存の動画にlikesCountフィールドが追加されました。');
    } catch (error) {
      console.error('Migration failed:', error);
      toast.error('マイグレーションに失敗しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              ホームに戻る
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            <span className="font-medium">データベースマイグレーション</span>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">動画いいね機能マイグレーション</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                既存の動画データに <code className="bg-muted px-2 py-1 rounded">likesCount</code> フィールドを追加します。
              </p>
              <p className="text-sm text-orange-600">
                ⚠️ この操作は一度だけ実行してください。既にマイグレーション済みの場合は不要です。
              </p>
              <p className="text-sm text-muted-foreground">
                マイグレーション後は、いいね機能が正常に動作するようになります。
              </p>
            </div>

            <div className="flex justify-center">
              <Button 
                onClick={handleMigration}
                disabled={isLoading}
                size="lg"
                className="w-full max-w-sm"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    マイグレーション実行中...
                  </>
                ) : (
                  <>
                    <Database className="mr-2 h-4 w-4" />
                    マイグレーションを実行
                  </>
                )}
              </Button>
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-semibold mb-2">実行内容</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• 全ての動画ドキュメントをチェック</li>
                <li>• <code>likesCount</code> フィールドが存在しない動画に <code>0</code> を設定</li>
                <li>• 既存のフィールドは変更されません</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}



