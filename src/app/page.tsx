'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { videoService, type Video } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Clock, Eye } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <AuthGuard requireAuth={true}>
      <HomeContent />
    </AuthGuard>
  );
}

function HomeContent() {
  const { session } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      console.log('Fetching videos for user:', session?.user?.id);
      
      try {
        const publicVideos = await videoService.getPublicVideos(20);
        console.log('Fetched videos:', publicVideos.length);
        setVideos(publicVideos);
      } catch (error) {
        console.error('動画の取得に失敗しました:', error);
        console.error('Error details:', {
          code: (error as any)?.code,
          message: (error as any)?.message,
          details: error
        });
        
        // エラーをより分かりやすく表示
        if ((error as any)?.code === 'permission-denied') {
          console.error('Firestore permission denied - check security rules and auth state');
        }
      } finally {
        setLoading(false);
      }
    };

    // 認証状態が確定してからデータを取得
    if (session) {
      fetchVideos();
    }
  }, [session]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">動画一覧</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-video bg-muted animate-pulse" />
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">動画一覧</h1>
      </div>

      {videos.length === 0 ? (
        <div className="text-center py-12">
          <div className="mb-4">
            <Play className="mx-auto h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold mb-2">まだ動画がありません</h2>
          <p className="text-muted-foreground mb-4">
            最初の動画をアップロードしてコミュニティを始めましょう！
          </p>
          <Link
            href="/mypage"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            動画をアップロード
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {videos.map((video) => (
            <Link key={video.id} href={`/watch/${video.id}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                <div className="aspect-video bg-muted relative group">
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
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <Play className="h-12 w-12 text-white opacity-0 group-hover:opacity-80 transition-opacity" />
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold line-clamp-2 mb-2">{video.title}</h3>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                    <span className="flex items-center">
                      投稿者: {video.username}
                    </span>
                  </div>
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
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
