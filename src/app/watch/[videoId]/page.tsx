'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { videoService, type Video } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Clock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { CommentForm } from '@/components/comment/CommentForm';
import { CommentList } from '@/components/comment/CommentList';
import { VideoLikeButton } from '@/components/video/VideoLikeButton';
import { FollowButton } from '@/components/user/FollowButton';

export default function WatchPage() {
  return (
    <AuthGuard requireAuth={true}>
      <WatchContent />
    </AuthGuard>
  );
}

function WatchContent() {
  const params = useParams();
  const { session } = useAuth();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentRefreshTrigger, setCommentRefreshTrigger] = useState(0);
  const videoId = params.videoId as string;

  useEffect(() => {
    const fetchVideo = async () => {
      if (!videoId) return;

      try {
        const videoData = await videoService.getVideo(videoId);
        if (videoData) {
          setVideo(videoData);
          // 視聴回数を増加
          await videoService.incrementViewCount(videoId);
        } else {
          toast.error('動画が見つかりません');
        }
      } catch (error) {
        console.error('動画の取得に失敗しました:', error);
        toast.error('動画の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="aspect-video bg-muted rounded-lg animate-pulse mb-6" />
          <div className="space-y-4">
            <div className="h-8 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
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
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              動画一覧に戻る
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* 戻るボタン */}
        <div className="mb-4">
          <Button variant="ghost" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              動画一覧に戻る
            </Link>
          </Button>
        </div>

        {/* 動画プレイヤー */}
        <Card className="mb-6">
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
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-bold">{video.title}</h1>
              <VideoLikeButton 
                videoId={videoId}
                initialLikesCount={video.likesCount || 0}
                size="lg"
              />
            </div>
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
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
              </div>

              <div className="flex items-center space-x-2">
                <Badge variant={video.isPublic ? 'default' : 'secondary'}>
                  {video.isPublic ? '公開' : '非公開'}
                </Badge>
              </div>
            </div>

            {video.description && (
              <div className="prose max-w-none">
                <p className="text-foreground whitespace-pre-wrap">
                  {video.description}
                </p>
              </div>
            )}
          </div>

          {/* 投稿者情報 */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-primary font-semibold">
                      {video.username?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold">{video.username}</h3>
                    <p className="text-sm text-muted-foreground">投稿者</p>
                  </div>
                </div>

                <FollowButton 
                  targetUserId={video.userId}
                  targetUsername={video.username}
                  variant="default"
                />
              </div>
            </CardContent>
          </Card>

          {/* コメント機能 */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">コメント</h3>
            
            {/* コメント投稿フォーム */}
            <CommentForm 
              videoId={videoId}
              onCommentAdded={() => setCommentRefreshTrigger(prev => prev + 1)}
            />
            
            {/* コメント一覧 */}
            <CommentList 
              videoId={videoId}
              mode="view"
              refreshTrigger={commentRefreshTrigger}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
