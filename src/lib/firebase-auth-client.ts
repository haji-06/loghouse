import { signInWithCustomToken, User } from 'firebase/auth';
import { auth } from './firebase';

// Firebase Authenticationにカスタムトークンでサインイン
export async function signInToFirebase(uid: string): Promise<User | null> {
  try {
    // カスタムトークンを取得するAPIを呼び出し
    const response = await fetch('/api/auth/firebase-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ uid }),
    });

    if (!response.ok) {
      throw new Error('Failed to get custom token');
    }

    const { customToken } = await response.json();
    
    // Firebase Authにサインイン
    const userCredential = await signInWithCustomToken(auth, customToken);
    console.log('Firebase Auth sign in successful:', userCredential.user.uid);
    
    return userCredential.user;
  } catch (error) {
    console.error('Firebase Auth sign in failed:', error);
    return null;
  }
}
