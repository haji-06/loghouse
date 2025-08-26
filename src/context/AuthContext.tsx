'use client';

import { createContext, useContext, ReactNode, useEffect } from 'react';
import { SessionProvider, useSession } from 'next-auth/react';
import type { Session } from 'next-auth';
import { signInToFirebase } from '@/lib/firebase-auth-client';

interface AuthContextType {
  session: Session | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  status: 'loading',
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
  session?: Session | null;
}

const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, status } = useSession();

  // セッションが確立されたらFirebase Authにサインイン
  useEffect(() => {
    console.log('AuthContext effect triggered:', { 
      session: !!session, 
      userId: session?.user?.id, 
      status 
    });
    
    if (session?.user?.id && status === 'authenticated') {
      console.log('Attempting Firebase sign in for user:', session.user.id);
      signInToFirebase(session.user.id).then((firebaseUser) => {
        if (firebaseUser) {
          console.log('Firebase sign in successful in AuthContext:', firebaseUser.uid);
        } else {
          console.error('Firebase sign in failed in AuthContext');
        }
      }).catch((error) => {
        console.error('Firebase sign in error in AuthContext:', error);
      });
    }
  }, [session, status]);

  return (
    <AuthContext.Provider value={{ session, status }}>
      {children}
    </AuthContext.Provider>
  );
};

export const AuthProvider = ({ children, session }: AuthProviderProps) => {
  return (
    <SessionProvider session={session}>
      <AuthContextProvider>{children}</AuthContextProvider>
    </SessionProvider>
  );
};
