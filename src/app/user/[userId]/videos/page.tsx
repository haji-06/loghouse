'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { videoService, userService, followService, type Video, type User } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, Eye, Clock, Users, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { FollowButton } from '@/components/user/FollowButton';

export default function UserVideosPage() {
  return (
    <AuthGuard requireAuth={true}>
      <UserVideosContent />
    </AuthGuard>
  );
}

function UserVideosContent() {
  const params = useParams();
  const { session } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [followStats, setFollowStats] = useState({ followingCount: 0, followersCount: 0 });
  
  const userId = params.userId as string;
  const currentUserId = session?.user?.id;

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;

      try {
        // ユーザー情報、動画、フォロー統計を並行して取得
        const [userData, userVideos, stats] = await Promise.all([
          userService.getUser(userId),
          videoService.getUserVideos(userId, false), // 公開動画のみ
          followService.getFollowStats(userId)
        ]);

        if (!userData) {
          toast.error('ユーザーが見つかりません');
          return;
        }

        setUser(userData);
        setVideos(userVideos);
        setFollowStats(stats);
      } catch (error) {
        console.error('データの取得に失敗しました:', error);
        toast.error('データの取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* ヘッダースケルトン */}
          <div className="mb-8">
            <div className="h-8 bg-muted rounded animate-pulse w-48 mb-4" />
            <div className="flex items-center space-x-6 mb-6">
              <div className="w-20 h-20 bg-muted rounded-full animate-pulse" />
              <div className="flex-1">
                <div className="h-8 bg-muted rounded animate-pulse w-48 mb-2" />
                <div className="h-4 bg-muted rounded animate-pulse w-32 mb-4" />
                <div className="flex gap-4">
                  <div className="h-6 bg-muted rounded animate-pulse w-24" />
                  <div className="h-6 bg-muted rounded animate-pulse w-24" />
                </div>
              </div>
              <div className="h-10 bg-muted rounded animate-pulse w-24" />
            </div>
          </div>
          
          {/* 動画一覧スケルトン */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <div className="aspect-video bg-muted animate-pulse" />
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                  <div className="h-3 bg-muted rounded animate-pulse w-2/3 mb-4" />
                  <div className="flex justify-between text-xs">
                    <div className="h-3 bg-muted rounded animate-pulse w-16" />
                    <div className="h-3 bg-muted rounded animate-pulse w-20" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">ユーザーが見つかりません</h2>
          <p className="text-muted-foreground mb-4">
            指定されたユーザーは存在しないか、削除された可能性があります。
          </p>
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              ホームに戻る
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* 戻るボタン */}
        <div className="mb-8">
          <Button variant="ghost" asChild>
            <Link href="/mypage/following">
              <ArrowLeft className="mr-2 h-4 w-4" />
              フォロー一覧に戻る
            </Link>
          </Button>
        </div>

        {/* ユーザー情報ヘッダー */}
        <div className="flex items-center space-x-6 mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-primary font-bold text-2xl">
              {user.username?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
          
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{user.username}</h1>
            <p className="text-muted-foreground mb-4">
              投稿者の動画一覧
            </p>
            
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-1">
                <UserPlus className="h-4 w-4" />
                <span>{followStats.followingCount} フォロー</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{followStats.followersCount} フォロワー</span>
              </div>
              <div className="flex items-center gap-1">
                <Play className="h-4 w-4" />
                <span>{videos.length} 本の公開動画</span>
              </div>
            </div>
          </div>

          <FollowButton 
            targetUserId={userId}
            targetUsername={user.username}
            variant="default"
            size="lg"
          />
        </div>

        {/* 動画一覧 */}
        {videos.length === 0 ? (
          <div className="text-center py-12">
            <div className="mb-4">
              <Play className="mx-auto h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">公開動画がありません</h2>
            <p className="text-muted-foreground">
              このユーザーはまだ公開動画を投稿していません
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <Card key={video.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-muted relative">
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  
                  {/* 公開バッジ */}
                  <div className="absolute top-2 left-2">
                    <Badge variant="default" className="gap-1">
                      <Eye className="h-3 w-3" />
                      公開
                    </Badge>
                  </div>

                  {/* 視聴ボタン（ホバー時表示） */}
                  <Link 
                    href={`/watch/${video.id}`}
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center"
                  >
                    <Play className="h-8 w-8 text-white opacity-0 group-hover:opacity-80 transition-opacity" />
                  </Link>
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold line-clamp-2 mb-2">{video.title}</h3>
                  
                  {video.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {video.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center">
                      <Eye className="h-3 w-3 mr-1" />
                      {video.viewCount} 回視聴
                    </span>
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {video.createdAt && 
                        new Date(video.createdAt.toDate()).toLocaleDateString('ja-JP')
                      }
                    </span>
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
