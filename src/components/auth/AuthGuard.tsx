'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export function AuthGuard({ 
  children, 
  requireAuth = true, 
  redirectTo = '/auth/signin' 
}: AuthGuardProps) {
  const { session, status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;

    if (requireAuth && !session) {
      router.push(redirectTo);
    } else if (!requireAuth && session) {
      router.push('/');
    }
  }, [session, status, requireAuth, redirectTo, router]);

  // ロード中の表示
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">読み込み中...</p>
        </div>
      </div>
    );
  }

  // 認証が必要だが未認証の場合
  if (requireAuth && !session) {
    return null; // リダイレクト処理中
  }

  // 認証不要だが認証済みの場合（ログインページなど）
  if (!requireAuth && session) {
    return null; // リダイレクト処理中
  }

  return <>{children}</>;
}
