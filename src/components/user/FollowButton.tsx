'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { followService } from '@/lib/firestore';
import { UserPlus, UserMinus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface FollowButtonProps {
  targetUserId: string;
  targetUsername?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function FollowButton({ 
  targetUserId, 
  targetUsername, 
  variant = 'outline',
  size = 'default',
  className 
}: FollowButtonProps) {
  const { session } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const currentUserId = session?.user?.id;

  useEffect(() => {
    const checkFollowStatus = async () => {
      if (!currentUserId || currentUserId === targetUserId) {
        setLoading(false);
        return;
      }

      try {
        const followStatus = await followService.isFollowing(currentUserId, targetUserId);
        setIsFollowing(followStatus);
      } catch (error) {
        console.error('Failed to check follow status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkFollowStatus();
  }, [currentUserId, targetUserId]);

  const handleFollowToggle = async () => {
    if (!currentUserId) {
      toast.error('ログインが必要です');
      return;
    }

    if (currentUserId === targetUserId) {
      toast.error('自分自身をフォローすることはできません');
      return;
    }

    setActionLoading(true);

    try {
      if (isFollowing) {
        await followService.unfollowUser(currentUserId, targetUserId);
        setIsFollowing(false);
        toast.success(
          targetUsername 
            ? `${targetUsername}さんのフォローを解除しました` 
            : 'フォローを解除しました'
        );
      } else {
        await followService.followUser(currentUserId, targetUserId);
        setIsFollowing(true);
        toast.success(
          targetUsername 
            ? `${targetUsername}さんをフォローしました` 
            : 'フォローしました'
        );
      }
    } catch (error) {
      console.error('Follow action failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'フォロー操作に失敗しました';
      toast.error(errorMessage);
    } finally {
      setActionLoading(false);
    }
  };

  // 自分自身の場合は何も表示しない
  if (!currentUserId || currentUserId === targetUserId) {
    return null;
  }

  // ローディング中
  if (loading) {
    return (
      <Button 
        variant={variant} 
        size={size} 
        className={className}
        disabled
      >
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  return (
    <Button
      variant={isFollowing ? 'outline' : variant}
      size={size}
      className={className}
      onClick={handleFollowToggle}
      disabled={actionLoading}
    >
      {actionLoading ? (
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
      ) : isFollowing ? (
        <UserMinus className="h-4 w-4 mr-2" />
      ) : (
        <UserPlus className="h-4 w-4 mr-2" />
      )}
      {isFollowing ? 'フォロー中' : 'フォロー'}
    </Button>
  );
}
