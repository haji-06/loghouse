'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { commentService, commentLikeService, type Comment } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Trash2, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface CommentListProps {
  videoId: string;
  mode: 'view' | 'manage'; // 視聴モードか管理モードか
  refreshTrigger?: number; // コメント更新のトリガー
}

interface CommentWithLikeStatus extends Comment {
  isLikedByUser: boolean;
}

export function CommentList({ videoId, mode, refreshTrigger }: CommentListProps) {
  const { session } = useAuth();
  const [comments, setComments] = useState<CommentWithLikeStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [likingComments, setLikingComments] = useState<Set<string>>(new Set());

  const fetchComments = async () => {
    try {
      const commentsData = await commentService.getComments(videoId);
      
      // ユーザーのいいね状態を取得
      const commentsWithLikeStatus: CommentWithLikeStatus[] = [];
      
      for (const comment of commentsData) {
        let isLikedByUser = false;
        if (session?.user?.id) {
          isLikedByUser = await commentLikeService.hasUserLiked(comment.id, session.user.id);
        }
        
        commentsWithLikeStatus.push({
          ...comment,
          isLikedByUser,
        });
      }
      
      setComments(commentsWithLikeStatus);
    } catch (error) {
      console.error('コメントの取得に失敗しました:', error);
      toast.error('コメントの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [videoId, session, refreshTrigger]);

  const handleLike = async (commentId: string, isCurrentlyLiked: boolean) => {
    if (!session?.user) {
      toast.error('いいねするにはログインが必要です');
      return;
    }

    if (likingComments.has(commentId)) {
      return; // 既に処理中
    }

    setLikingComments(prev => new Set(prev).add(commentId));

    try {
      if (isCurrentlyLiked) {
        await commentLikeService.removeLike(commentId, session.user.id);
      } else {
        await commentLikeService.addLike(commentId, session.user.id);
      }

      // ローカル状態を更新
      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            isLikedByUser: !isCurrentlyLiked,
            likesCount: isCurrentlyLiked ? comment.likesCount - 1 : comment.likesCount + 1,
          };
        }
        return comment;
      }));

    } catch (error) {
      console.error('いいねの処理に失敗しました:', error);
      toast.error('いいねの処理に失敗しました');
    } finally {
      setLikingComments(prev => {
        const newSet = new Set(prev);
        newSet.delete(commentId);
        return newSet;
      });
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await commentService.deleteComment(commentId);
      setComments(prev => prev.filter(comment => comment.id !== commentId));
      toast.success('コメントを削除しました');
    } catch (error) {
      console.error('コメントの削除に失敗しました:', error);
      toast.error('コメントの削除に失敗しました');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex space-x-3">
                <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse w-1/4" />
                  <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (comments.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>まだコメントがありません</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {comments.map((comment) => (
            <div key={comment.id} className="flex items-start justify-between space-x-3 p-3 rounded-lg border">
              <div className="flex items-start space-x-3 flex-1 min-w-0">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-semibold text-xs">
                    {comment.username?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-sm">
                      {comment.username || 'Unknown User'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {comment.createdAt &&
                        new Date(comment.createdAt.toDate()).toLocaleDateString('ja-JP', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      }
                    </span>
                  </div>
                  <p className="text-sm break-words whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                {mode === 'view' ? (
                  // 視聴モード: いいねボタン
                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(comment.id, comment.isLikedByUser)}
                      disabled={likingComments.has(comment.id)}
                      className={`p-2 ${
                        comment.isLikedByUser
                          ? 'text-red-500 hover:text-red-600'
                          : 'text-muted-foreground hover:text-red-500'
                      }`}
                    >
                      <Heart 
                        className={`h-4 w-4 ${
                          comment.isLikedByUser ? 'fill-current' : ''
                        }`} 
                      />
                    </Button>
                    <span className="text-xs text-muted-foreground min-w-[1rem] text-center">
                      {comment.likesCount > 0 ? comment.likesCount : ''}
                    </span>
                  </div>
                ) : (
                  // 管理モード: 削除ボタン
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(comment.id)}
                    className="text-destructive hover:text-destructive p-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}



