'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { videoService, commentService, type Video } from '@/lib/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  Trash2, 
  Clock, 
  MessageCircle,
  Settings,
  Heart
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { CommentList } from '@/components/comment/CommentList';

export default function VideoManagePage() {
  return (
    <AuthGuard requireAuth={true}>
      <VideoManageContent />
    </AuthGuard>
  );
}

function VideoManageContent() {
  const params = useParams();
  const router = useRouter();
  const { session } = useAuth();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [commentRefreshTrigger, setCommentRefreshTrigger] = useState(0);
  const videoId = params.videoId as string;

  useEffect(() => {
    const fetchVideo = async () => {
      if (!videoId || !session?.user?.id) return;

      try {
        const videoData = await videoService.getVideo(videoId);
        if (videoData) {
          // 動画の所有者チェック
          if (videoData.userId !== session.user.id) {
            toast.error('この動画を管理する権限がありません');
            router.push('/mypage');
            return;
          }
          setVideo(videoData);
        } else {
          toast.error('動画が見つかりません');
          router.push('/mypage');
        }
      } catch (error) {
        console.error('動画の取得に失敗しました:', error);
        toast.error('動画の取得に失敗しました');
        router.push('/mypage');
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId, session, router]);



  const handleToggleVisibility = async () => {
    if (!video) return;

    try {
      const newVisibility = !video.isPublic;
      await videoService.updateVideo(video.id, { isPublic: newVisibility });
      
      setVideo(prev => prev ? { ...prev, isPublic: newVisibility } : null);
      
      toast.success(
        newVisibility ? '動画を公開しました' : '動画を非公開にしました'
      );
    } catch (error) {
      console.error('公開設定の変更に失敗しました:', error);
      toast.error('公開設定の変更に失敗しました');
    }
  };

  const handleDeleteVideo = async () => {
    if (!video) return;

    try {
      // まずコメントをすべて削除
      await commentService.deleteVideoComments(video.id);
      
      // 次に動画を削除
      await videoService.deleteVideo(video.id);
      
      toast.success('動画を削除しました');
      router.push('/mypage');
    } catch (error) {
      console.error('動画の削除に失敗しました:', error);
      toast.error('動画の削除に失敗しました');
    }
  };



  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="h-8 bg-muted rounded animate-pulse w-48" />
          </div>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="aspect-video bg-muted rounded-lg animate-pulse mb-6" />
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-32 bg-muted rounded animate-pulse" />
              <div className="h-48 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">動画が見つかりません</h2>
          <p className="text-muted-foreground mb-4">
            指定された動画は存在しないか、削除された可能性があります。
          </p>
          <Button asChild>
            <Link href="/mypage">
              <ArrowLeft className="mr-2 h-4 w-4" />
              マイページに戻る
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" asChild>
            <Link href="/mypage">
              <ArrowLeft className="mr-2 h-4 w-4" />
              マイページに戻る
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            <span className="font-medium">動画管理</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* 左側: 動画プレイヤーとコメント */}
          <div className="lg:col-span-2 space-y-6">
            {/* 動画プレイヤー */}
            <Card>
              <div className="aspect-video bg-black rounded-lg overflow-hidden">
                {video.videoUrl ? (
                  <video
                    src={video.videoUrl}
                    controls
                    className="w-full h-full"
                    poster={video.thumbnailUrl}
                  >
                    お使いのブラウザは動画の再生をサポートしていません。
                  </video>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <div className="text-center">
                      <div className="text-lg mb-2">動画を読み込み中...</div>
                      <div className="text-sm text-gray-400">
                        しばらくお待ちください
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* 動画情報 */}
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold mb-2">{video.title}</h1>
                
                <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center">
                    <Eye className="h-4 w-4 mr-1" />
                    {video.viewCount} 回視聴
                  </span>
                  <span className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {video.createdAt && 
                      new Date(video.createdAt.toDate()).toLocaleDateString('ja-JP')
                    }
                  </span>
                  <Badge variant={video.isPublic ? 'default' : 'secondary'}>
                    {video.isPublic ? '公開' : '非公開'}
                  </Badge>
                </div>

                {video.description && (
                  <div className="prose max-w-none">
                    <p className="text-foreground whitespace-pre-wrap">
                      {video.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* コメント管理 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                <h3 className="font-semibold">コメント管理</h3>
              </div>
              <CommentList 
                videoId={videoId}
                mode="manage"
                refreshTrigger={commentRefreshTrigger}
              />
            </div>
          </div>

          {/* 右側: 管理機能 */}
          <div className="space-y-6">
            {/* 公開設定 */}
            <Card>
              <CardHeader>
                <CardTitle>公開設定</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">現在の状態</p>
                    <p className="text-sm text-muted-foreground">
                      {video.isPublic ? '動画一覧に表示されています' : '動画一覧に表示されていません'}
                    </p>
                  </div>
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
                
                <Button
                  onClick={handleToggleVisibility}
                  className="w-full"
                  variant={video.isPublic ? 'outline' : 'default'}
                >
                  {video.isPublic ? (
                    <>
                      <EyeOff className="h-4 w-4 mr-2" />
                      非公開にする
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      公開する
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* 動画削除 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-destructive">危険な操作</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="font-medium">動画を削除</p>
                    <p className="text-sm text-muted-foreground">
                      この操作は取り消すことができません。すべての画面で表示されなくなります。
                    </p>
                  </div>
                  
                  <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="destructive" className="w-full">
                        <Trash2 className="h-4 w-4 mr-2" />
                        動画を削除
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>動画を削除しますか？</DialogTitle>
                        <DialogDescription>
                          「{video.title}」を削除します。この操作は取り消すことができません。
                          動画ファイル、サムネイル、コメントもすべて削除されます。
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setDeleteDialogOpen(false)}
                        >
                          いいえ
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={handleDeleteVideo}
                        >
                          はい、削除します
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            {/* 統計情報 */}
            <Card>
              <CardHeader>
                <CardTitle>統計情報</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">視聴回数</span>
                  <span className="font-medium">{video.viewCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground flex items-center">
                    <Heart className="h-4 w-4 mr-1" />
                    いいね数
                  </span>
                  <span className="font-medium">{video.likesCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">投稿日</span>
                  <span className="font-medium">
                    {video.createdAt &&
                      new Date(video.createdAt.toDate()).toLocaleDateString('ja-JP')
                    }
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
