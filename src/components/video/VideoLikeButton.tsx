'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { videoLikeService } from '@/lib/firestore';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface VideoLikeButtonProps {
  videoId: string;
  initialLikesCount?: number;
  showCount?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function VideoLikeButton({ 
  videoId, 
  initialLikesCount = 0, 
  showCount = true,
  size = 'md',
  className 
}: VideoLikeButtonProps) {
  const { session } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // サイズ設定
  const sizeConfig = {
    sm: {
      button: 'h-8 px-2',
      icon: 'h-4 w-4',
      text: 'text-sm'
    },
    md: {
      button: 'h-9 px-3',
      icon: 'h-5 w-5',
      text: 'text-sm'
    },
    lg: {
      button: 'h-10 px-4',
      icon: 'h-6 w-6',
      text: 'text-base'
    }
  };

  const config = sizeConfig[size];

  // 初期化：ユーザーのいいね状態をチェック
  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!session?.user?.id) return;

      try {
        const hasLiked = await videoLikeService.hasUserLiked(videoId, session.user.id);
        setIsLiked(hasLiked);
      } catch (error) {
        console.error('いいね状態の取得に失敗しました:', error);
      }
    };

    checkLikeStatus();
  }, [videoId, session?.user?.id]);

  // いいねボタンのクリック処理
  const handleLikeToggle = async () => {
    if (!session?.user?.id) {
      toast.error('いいねするにはログインが必要です');
      return;
    }

    if (isLoading) return;

    setIsLoading(true);
    setIsAnimating(true);

    try {
      if (isLiked) {
        // いいね削除
        await videoLikeService.removeLike(videoId, session.user.id);
        setIsLiked(false);
        setLikesCount(prev => Math.max(0, prev - 1));
        toast.success('いいねを削除しました');
      } else {
        // いいね追加
        await videoLikeService.addLike(videoId, session.user.id);
        setIsLiked(true);
        setLikesCount(prev => prev + 1);
        toast.success('いいねしました');
      }
    } catch (error) {
      console.error('いいね操作に失敗しました:', error);
      console.error('Error details:', {
        code: (error as any)?.code,
        message: (error as any)?.message,
        videoId,
        userId: session.user.id,
        details: error
      });
      
      // エラーをより分かりやすく表示
      if ((error as any)?.code === 'permission-denied') {
        toast.error('いいね操作の権限がありません。Firestoreルールを確認してください。');
      } else if ((error as any)?.code === 'not-found') {
        toast.error('動画が見つかりません');
      } else {
        toast.error(`いいね操作に失敗しました: ${(error as any)?.message || '不明なエラー'}`);
      }
    } finally {
      setIsLoading(false);
      // アニメーション終了
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <Button
        variant={isLiked ? 'default' : 'outline'}
        size="sm"
        onClick={handleLikeToggle}
        disabled={isLoading || !session?.user?.id}
        className={cn(
          config.button,
          'transition-all duration-200',
          isLiked && 'bg-red-500 hover:bg-red-600 border-red-500',
          isAnimating && 'scale-110'
        )}
      >
        <Heart 
          className={cn(
            config.icon,
            'transition-all duration-200',
            isLiked ? 'fill-white text-white' : 'text-muted-foreground',
            isAnimating && 'animate-pulse'
          )} 
        />
        {showCount && (
          <span className={cn(config.text, 'ml-1 font-medium')}>
            {likesCount}
          </span>
        )}
      </Button>
    </div>
  );
}
