'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { commentService } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';

interface CommentFormProps {
  videoId: string;
  onCommentAdded?: () => void;
}

export function CommentForm({ videoId, onCommentAdded }: CommentFormProps) {
  const { session } = useAuth();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const maxLength = 500;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session?.user) {
      toast.error('コメントするにはログインが必要です');
      return;
    }

    if (!content.trim()) {
      toast.error('コメント内容を入力してください');
      return;
    }

    if (content.length > maxLength) {
      toast.error(`コメントは${maxLength}文字以内で入力してください`);
      return;
    }

    setIsSubmitting(true);

    try {
      await commentService.createComment({
        videoId,
        userId: session.user.id,
        username: session.user.username || session.user.email || 'Unknown User',
        content: content.trim(),
      });

      setContent('');
      toast.success('コメントを投稿しました');
      
      // 親コンポーネントに通知
      if (onCommentAdded) {
        onCommentAdded();
      }
    } catch (error) {
      console.error('コメントの投稿に失敗しました:', error);
      toast.error('コメントの投稿に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!session?.user) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-4">
            <MessageSquare className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-muted-foreground">
              コメントするにはログインが必要です
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-primary font-semibold text-sm">
                {session.user.username?.[0]?.toUpperCase() || 
                 session.user.email?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">
                {session.user.username || session.user.email || 'Unknown User'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Textarea
              placeholder="コメントを入力してください..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[100px] resize-none"
              disabled={isSubmitting}
              maxLength={maxLength}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {content.length}/{maxLength}文字
              </span>
              <Button 
                type="submit" 
                disabled={isSubmitting || !content.trim()}
                size="sm"
                className="gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    投稿中...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    投稿
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
