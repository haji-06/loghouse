import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { userService } from './firestore';

// 環境変数のチェック
if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  console.error('ERROR: Google OAuth credentials are not set!');
  console.error('Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local');
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  debug: true, // デバッグモードを有効化
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log('SignIn callback called:', { user, account, provider: account?.provider });
      
      if (account?.provider === 'google') {
        try {
          console.log('Processing Google sign in for user:', user.email);
          
          // GoogleのアカウントIDをFirebase UIDとして使用
          const firebaseUID = user.id;
          
          // Firestoreにユーザー情報を保存/更新
          try {
            let existingUser = await userService.getUser(firebaseUID);
            
            if (!existingUser) {
              console.log('Creating new user in Firestore with UID:', firebaseUID);
              await userService.createUserWithId(firebaseUID, {
                username: user.name || user.email?.split('@')[0] || 'ユーザー',
                email: user.email!,
                followingCount: 0,
                followersCount: 0,
              });
            }
            
            console.log('User processed successfully with UID:', firebaseUID);
          } catch (firestoreError) {
            console.error('Firestore operation failed:', firestoreError);
            // Firestoreの失敗もログインを阻止しない（後で再試行可能）
          }

          return true;
          
        } catch (error) {
          console.error('Failed to process Google sign in:', error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      console.log('JWT callback called:', { user: !!user, token: !!token });
      
      if (user) {
        token.id = user.id;
        token.email = user.email;
        // Firestoreからユーザー情報を取得
        try {
          const userDoc = await userService.getUser(user.id);
          if (userDoc) {
            token.username = userDoc.username;
          } else {
            token.username = user.name || user.email?.split('@')[0] || 'ユーザー';
          }
        } catch (error) {
          console.error('Failed to get user from Firestore:', error);
          token.username = user.name || user.email?.split('@')[0] || 'ユーザー';
        }
        
        console.log('JWT token updated with user info');
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.username = token.username as string;
        session.user.email = token.email as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
  secret: process.env.NEXTAUTH_SECRET,
};
