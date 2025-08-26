import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Firebase Admin SDKの初期化
const firebaseAdminConfig = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
  privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
};

// 既に初期化されているかチェック
const app = getApps().length === 0 ? initializeApp({
  credential: cert(firebaseAdminConfig),
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
}) : getApps()[0];

export const adminAuth = getAuth(app);

// カスタムトークンを生成する関数
export async function createCustomToken(uid: string): Promise<string> {
  try {
    return await adminAuth.createCustomToken(uid);
  } catch (error) {
    console.error('Error creating custom token:', error);
    throw error;
  }
}
