import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createCustomToken } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  try {
    console.log('Firebase token API called');
    
    // セッションを確認
    const session = await getServerSession(authOptions);
    
    console.log('Session in token API:', {
      hasSession: !!session,
      userId: session?.user?.id,
    });
    
    if (!session?.user?.id) {
      console.log('No session or user ID found');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { uid } = await request.json();
    
    console.log('Requested UID:', uid, 'Session UID:', session.user.id);
    
    // セッションのユーザーIDと一致するかチェック
    if (uid !== session.user.id) {
      console.log('UID mismatch');
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // カスタムトークンを生成
    console.log('Generating custom token for UID:', uid);
    const customToken = await createCustomToken(uid);
    
    console.log('Custom token generated successfully');
    return NextResponse.json({ customToken });
  } catch (error) {
    console.error('Error creating custom token:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: (error as any).message },
      { status: 500 }
    );
  }
}
