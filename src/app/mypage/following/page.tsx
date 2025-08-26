'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { followService, type User } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Users, Play } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { FollowButton } from '@/components/user/FollowButton';

export default function FollowingPage() {
  return (
    <AuthGuard requireAuth={true}>
      <FollowingContent />
    </AuthGuard>
  );
}

function FollowingContent() {
  const { session } = useAuth();
  const [followingUsers, setFollowingUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFollowingUsers = async () => {
      if (!session?.user?.id) return;

      try {
        const users = await followService.getFollowing(session.user.id);
        setFollowingUsers(users);
      } catch (error) {
        console.error('フォロー中ユーザーの取得に失敗しました:', error);
        toast.error('フォロー中ユーザーの取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchFollowingUsers();
  }, [session]);

  const handleUnfollow = (userId: string) => {
    // フォロー解除後、リストから削除
    setFollowingUsers(prev => prev.filter(user => user.id !== userId));
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="h-8 bg-muted rounded animate-pulse w-48 mb-2" />
            <div className="h-4 bg-muted rounded animate-pulse w-96" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-muted rounded-full animate-pulse" />
                    <div className="flex-1">
                      <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                      <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-8 bg-muted rounded animate-pulse" />
                    <div className="h-8 bg-muted rounded animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" asChild>
              <Link href="/mypage">
                <ArrowLeft className="mr-2 h-4 w-4" />
                マイページに戻る
              </Link>
            </Button>
          </div>
          
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">フォロー中</h1>
              <p className="text-muted-foreground">
                {followingUsers.length} 人のユーザーをフォローしています
              </p>
            </div>
          </div>
        </div>

        {/* フォロー中ユーザー一覧 */}
        {followingUsers.length === 0 ? (
          <div className="text-center py-12">
            <div className="mb-4">
              <Users className="mx-auto h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">フォロー中のユーザーはいません</h2>
            <p className="text-muted-foreground mb-6">
              興味のあるユーザーをフォローして、最新の動画をチェックしましょう！
            </p>
            <Button asChild>
              <Link href="/">
                動画を探す
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {followingUsers.map((user) => (
              <Card key={user.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-semibold text-lg">
                        {user.username?.[0]?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{user.username}</h3>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <span>{user.followersCount || 0} フォロワー</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full gap-2"
                      asChild
                    >
                      <Link href={`/user/${user.id}/videos`}>
                        <Play className="h-4 w-4" />
                        動画を見る
                      </Link>
                    </Button>
                    
                    <div className="flex justify-center">
                      <FollowButton 
                        targetUserId={user.id}
                        targetUsername={user.username}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
