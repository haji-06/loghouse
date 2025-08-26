'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { videoService, followService, type Video, type User } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Play, 
  Settings, 
  Trash2, 
  Eye, 
  EyeOff, 
  Upload, 
  Clock,
  Users,
  UserPlus 
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function MyPage() {
  return (
    <AuthGuard requireAuth={true}>
      <MyPageContent />
    </AuthGuard>
  );
}

function MyPageContent() {
  const { session } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [followStats, setFollowStats] = useState({ followingCount: 0, followersCount: 0 });

  useEffect(() => {
    const fetchUserData = async () => {
      if (!session?.user?.id) return;

      try {
        // 動画とフォロー統計を並行して取得
        const [userVideos, stats] = await Promise.all([
          videoService.getUserVideos(session.user.id, true),
          followService.getFollowStats(session.user.id)
        ]);
        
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
  }, [session]);

  const handleToggleVisibility = async (videoId: string, currentVisibility: boolean) => {
    try {
      await videoService.updateVideo(videoId, { isPublic: !currentVisibility });
      
      // ローカル状態を更新
      setVideos(prevVideos => 
        prevVideos.map(video => 
          video.id === videoId 
            ? { ...video, isPublic: !currentVisibility }
            : video
        )
      );

      toast.success(
        !currentVisibility ? '動画を公開しました' : '動画を非公開にしました'
      );
    } catch (error) {
      console.error('公開設定の変更に失敗しました:', error);
      toast.error('公開設定の変更に失敗しました');
    }
  };

  const handleDeleteVideo = async (videoId: string, title: string) => {
    if (!confirm(`「${title}」を削除しますか？この操作は取り消せません。`)) {
      return;
    }

    try {
      await videoService.deleteVideo(videoId);
      
      // ローカル状態から削除
      setVideos(prevVideos => prevVideos.filter(video => video.id !== videoId));
      
      toast.success('動画を削除しました');
    } catch (error) {
      console.error('動画の削除に失敗しました:', error);
      toast.error('動画の削除に失敗しました');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="h-8 bg-muted rounded animate-pulse w-48 mb-2" />
          <div className="h-4 bg-muted rounded animate-pulse w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-video bg-muted animate-pulse" />
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                <div className="h-3 bg-muted rounded animate-pulse w-2/3 mb-4" />
                <div className="flex gap-2">
                  <div className="h-8 bg-muted rounded animate-pulse flex-1" />
                  <div className="h-8 bg-muted rounded animate-pulse w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">マイページ</h1>
          <p className="text-muted-foreground mt-1">
            ようこそ、{session?.user?.username}さん
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {videos.length} 本の動画
          </span>
        </div>
      </div>

      {/* フォロー統計 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{followStats.followingCount}</p>
                <p className="text-sm text-muted-foreground">フォロー</p>
              </div>
              <UserPlus className="h-8 w-8 text-primary" />
            </div>
            <Button 
              variant="ghost" 
              className="w-full mt-4 justify-start p-0 h-auto text-primary hover:text-primary"
              asChild
            >
              <Link href="/mypage/following">
                フォロー中のユーザーを見る →
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{followStats.followersCount}</p>
                <p className="text-sm text-muted-foreground">フォロワー</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{videos.length}</p>
                <p className="text-sm text-muted-foreground">投稿動画</p>
              </div>
              <Play className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 動画一覧 */}
      {videos.length === 0 ? (
        <div className="text-center py-12">
          <div className="mb-4">
            <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold mb-2">まだ動画がありません</h2>
          <p className="text-muted-foreground mb-6">
            最初の動画をアップロードして始めましょう！
          </p>
          <Button size="lg" className="gap-2" asChild>
            <Link href="/mypage/upload">
              <Plus className="h-4 w-4" />
              動画をアップロード
            </Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <Card key={video.id} className="overflow-hidden group">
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
                  
                  {/* 公開状態バッジ */}
                  <div className="absolute top-2 left-2">
                    <Badge variant={video.isPublic ? 'default' : 'secondary'} className="gap-1">
                      {video.isPublic ? (
                        <>
                          <Eye className="h-3 w-3" />
                          公開
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" />
                          非公開
                        </>
                      )}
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

                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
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

                  {/* アクションボタン */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-1"
                      onClick={() => handleToggleVisibility(video.id, video.isPublic)}
                    >
                      {video.isPublic ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          非公開
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          公開
                        </>
                      )}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      asChild
                    >
                      <Link href={`/mypage/manage/${video.id}`}>
                        <Settings className="h-3 w-3" />
                      </Link>
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 text-destructive hover:text-destructive"
                      onClick={() => handleDeleteVideo(video.id, video.title)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* アップロードボタン（右下固定） */}
          <div className="fixed bottom-6 right-6">
            <Button size="lg" className="rounded-full shadow-lg gap-2" asChild>
              <Link href="/mypage/upload">
                <Plus className="h-5 w-5" />
                アップロード
              </Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
