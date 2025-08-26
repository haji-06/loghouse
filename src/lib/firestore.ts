import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// ユーザー関連の型定義
export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: Timestamp;
  followingCount: number;
  followersCount: number;
}

// 動画関連の型定義
export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  userId: string;
  username: string;
  isPublic: boolean;
  createdAt: Timestamp;
  viewCount: number;
  likesCount: number;
  fileSize: number;
}

// フォロー関連の型定義
export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: Timestamp;
}

// コメント関連の型定義
export interface Comment {
  id: string;
  videoId: string;
  userId: string;
  username: string;
  content: string;
  createdAt: Timestamp;
  likesCount: number;
}

// コメントいいね関連の型定義
export interface CommentLike {
  id: string;
  commentId: string;
  userId: string;
  createdAt: Timestamp;
}

// 動画いいね関連の型定義
export interface VideoLike {
  id: string;
  videoId: string;
  userId: string;
  createdAt: Timestamp;
}

// ユーザー操作
export const userService = {
  // ユーザー作成
  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'users'), {
      ...userData,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  },

  // 指定IDでユーザー作成
  async createUserWithId(userId: string, userData: Omit<User, 'id' | 'createdAt'>): Promise<void> {
    const docRef = doc(db, 'users', userId);
    await setDoc(docRef, {
      ...userData,
      createdAt: serverTimestamp(),
    });
  },

  // ユーザー取得
  async getUser(userId: string): Promise<User | null> {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as User;
    }
    return null;
  },

  // ユーザー名で検索
  async getUserByUsername(username: string): Promise<User | null> {
    const q = query(collection(db, 'users'), where('username', '==', username));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() } as User;
    }
    return null;
  },

  // ユーザー更新
  async updateUser(userId: string, data: Partial<User>): Promise<void> {
    const docRef = doc(db, 'users', userId);
    await updateDoc(docRef, data);
  },
};

// 動画操作
export const videoService = {
  // 動画作成
  async createVideo(videoData: Omit<Video, 'id' | 'createdAt' | 'viewCount' | 'likesCount'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'videos'), {
      ...videoData,
      createdAt: serverTimestamp(),
      viewCount: 0,
      likesCount: 0,
    });
    return docRef.id;
  },

  // 動画取得
  async getVideo(videoId: string): Promise<Video | null> {
    const docRef = doc(db, 'videos', videoId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Video;
    }
    return null;
  },

  // 公開動画一覧取得
  async getPublicVideos(limitCount = 20): Promise<Video[]> {
    const q = query(
      collection(db, 'videos'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
  },

  // ユーザーの動画一覧取得
  async getUserVideos(userId: string, includePrivate = false): Promise<Video[]> {
    let q;
    if (includePrivate) {
      q = query(
        collection(db, 'videos'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(
        collection(db, 'videos'),
        where('userId', '==', userId),
        where('isPublic', '==', true),
        orderBy('createdAt', 'desc')
      );
    }
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
  },

  // 動画更新
  async updateVideo(videoId: string, data: Partial<Video>): Promise<void> {
    const docRef = doc(db, 'videos', videoId);
    await updateDoc(docRef, data);
  },

  // 動画削除
  async deleteVideo(videoId: string): Promise<void> {
    // まず動画のいいねを削除
    await videoLikeService.deleteVideoLikes(videoId);
    
    // 次に動画を削除
    const docRef = doc(db, 'videos', videoId);
    await deleteDoc(docRef);
  },

  // 視聴回数増加
  async incrementViewCount(videoId: string): Promise<void> {
    const docRef = doc(db, 'videos', videoId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const currentViewCount = docSnap.data().viewCount || 0;
      await updateDoc(docRef, { viewCount: currentViewCount + 1 });
    }
  },
};

// コメント操作
export const commentService = {
  // コメント作成
  async createComment(commentData: Omit<Comment, 'id' | 'createdAt' | 'likesCount'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'comments'), {
      ...commentData,
      createdAt: serverTimestamp(),
      likesCount: 0,
    });
    return docRef.id;
  },

  // 動画のコメント取得
  async getComments(videoId: string): Promise<Comment[]> {
    const q = query(
      collection(db, 'comments'),
      where('videoId', '==', videoId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Comment));
  },

  // コメント削除
  async deleteComment(commentId: string): Promise<void> {
    // まずいいねを削除
    await commentLikeService.deleteCommentLikes(commentId);
    
    // 次にコメントを削除
    const docRef = doc(db, 'comments', commentId);
    await deleteDoc(docRef);
  },

  // 動画のすべてのコメント削除（動画削除時に使用）
  async deleteVideoComments(videoId: string): Promise<void> {
    const q = query(collection(db, 'comments'), where('videoId', '==', videoId));
    const querySnapshot = await getDocs(q);
    
    // 各コメントのいいねも削除
    const deleteCommentsPromises = querySnapshot.docs.map(async (commentDoc) => {
      await commentLikeService.deleteCommentLikes(commentDoc.id);
      await deleteDoc(commentDoc.ref);
    });
    
    await Promise.all(deleteCommentsPromises);
  },
};

// コメントいいね操作
export const commentLikeService = {
  // いいね追加
  async addLike(commentId: string, userId: string): Promise<string> {
    const docRef = await addDoc(collection(db, 'commentLikes'), {
      commentId,
      userId,
      createdAt: serverTimestamp(),
    });
    
    // コメントのいいね数を増加
    await this.updateCommentLikesCount(commentId);
    
    return docRef.id;
  },

  // いいね削除
  async removeLike(commentId: string, userId: string): Promise<void> {
    const q = query(
      collection(db, 'commentLikes'),
      where('commentId', '==', commentId),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
    
    // コメントのいいね数を更新
    await this.updateCommentLikesCount(commentId);
  },

  // ユーザーがいいねしているかチェック
  async hasUserLiked(commentId: string, userId: string): Promise<boolean> {
    const q = query(
      collection(db, 'commentLikes'),
      where('commentId', '==', commentId),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  },

  // コメントのいいね数を更新
  async updateCommentLikesCount(commentId: string): Promise<void> {
    const q = query(
      collection(db, 'commentLikes'),
      where('commentId', '==', commentId)
    );
    const querySnapshot = await getDocs(q);
    const likesCount = querySnapshot.size;
    
    const commentRef = doc(db, 'comments', commentId);
    await updateDoc(commentRef, { likesCount });
  },

  // コメントのいいね一覧取得
  async getCommentLikes(commentId: string): Promise<CommentLike[]> {
    const q = query(
      collection(db, 'commentLikes'),
      where('commentId', '==', commentId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as CommentLike));
  },

  // コメント削除時にいいねも削除
  async deleteCommentLikes(commentId: string): Promise<void> {
    const q = query(
      collection(db, 'commentLikes'),
      where('commentId', '==', commentId)
    );
    const querySnapshot = await getDocs(q);
    
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
  },
};

// 動画いいね操作
export const videoLikeService = {
  // いいね追加
  async addLike(videoId: string, userId: string): Promise<string> {
    const docRef = await addDoc(collection(db, 'videoLikes'), {
      videoId,
      userId,
      createdAt: serverTimestamp(),
    });
    
    // 動画のいいね数を増加
    await this.updateVideoLikesCount(videoId);
    
    return docRef.id;
  },

  // いいね削除
  async removeLike(videoId: string, userId: string): Promise<void> {
    const q = query(
      collection(db, 'videoLikes'),
      where('videoId', '==', videoId),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
    
    // 動画のいいね数を更新
    await this.updateVideoLikesCount(videoId);
  },

  // ユーザーがいいねしているかチェック
  async hasUserLiked(videoId: string, userId: string): Promise<boolean> {
    const q = query(
      collection(db, 'videoLikes'),
      where('videoId', '==', videoId),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  },

  // 動画のいいね数を更新
  async updateVideoLikesCount(videoId: string): Promise<void> {
    try {
      const q = query(
        collection(db, 'videoLikes'),
        where('videoId', '==', videoId)
      );
      const querySnapshot = await getDocs(q);
      const likesCount = querySnapshot.size;
      
      const videoRef = doc(db, 'videos', videoId);
      
      // 動画が存在するかチェック
      const videoDoc = await getDoc(videoRef);
      if (!videoDoc.exists()) {
        throw new Error(`Video with ID ${videoId} does not exist`);
      }
      
      await updateDoc(videoRef, { likesCount });
    } catch (error) {
      console.error('Failed to update video likes count:', error);
      throw error;
    }
  },

  // 動画のいいね一覧取得
  async getVideoLikes(videoId: string): Promise<VideoLike[]> {
    const q = query(
      collection(db, 'videoLikes'),
      where('videoId', '==', videoId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as VideoLike));
  },

  // 動画削除時にいいねも削除
  async deleteVideoLikes(videoId: string): Promise<void> {
    const q = query(
      collection(db, 'videoLikes'),
      where('videoId', '==', videoId)
    );
    const querySnapshot = await getDocs(q);
    
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
  },

  // 既存動画にlikesCountフィールドを追加するマイグレーション関数
  async migrateVideosLikesCount(): Promise<void> {
    try {
      const q = query(collection(db, 'videos'));
      const querySnapshot = await getDocs(q);
      
      const updatePromises = querySnapshot.docs.map(async (videoDoc) => {
        const videoData = videoDoc.data();
        if (!videoData.hasOwnProperty('likesCount')) {
          // likesCountフィールドが存在しない場合は0で初期化
          await updateDoc(videoDoc.ref, { likesCount: 0 });
          console.log(`Updated video ${videoDoc.id} with likesCount: 0`);
        }
      });
      
      await Promise.all(updatePromises);
      console.log('Video likes count migration completed');
    } catch (error) {
      console.error('Failed to migrate video likes count:', error);
      throw error;
    }
  },
};

// フォロー操作
export const followService = {
  // フォローする
  async followUser(followerId: string, followingId: string): Promise<string> {
    // 自分自身をフォローすることを防ぐ
    if (followerId === followingId) {
      throw new Error('自分自身をフォローすることはできません');
    }

    // 既にフォローしているかチェック
    const isAlreadyFollowing = await this.isFollowing(followerId, followingId);
    if (isAlreadyFollowing) {
      throw new Error('既にフォローしています');
    }

    // フォロー関係を作成
    const docRef = await addDoc(collection(db, 'follows'), {
      followerId,
      followingId,
      createdAt: serverTimestamp(),
    });

    // フォロー数・フォロワー数を更新
    await this.updateFollowCounts(followerId, followingId, 1);

    return docRef.id;
  },

  // アンフォローする
  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const q = query(
      collection(db, 'follows'),
      where('followerId', '==', followerId),
      where('followingId', '==', followingId)
    );
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('フォロー関係が見つかりません');
    }

    // フォロー関係を削除
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);

    // フォロー数・フォロワー数を更新
    await this.updateFollowCounts(followerId, followingId, -1);
  },

  // フォロー状態をチェック
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const q = query(
      collection(db, 'follows'),
      where('followerId', '==', followerId),
      where('followingId', '==', followingId)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  },

  // フォロー中のユーザー一覧を取得
  async getFollowing(userId: string): Promise<User[]> {
    const q = query(
      collection(db, 'follows'),
      where('followerId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    // フォローしているユーザーのIDを取得
    const followingIds = querySnapshot.docs.map(doc => doc.data().followingId);

    if (followingIds.length === 0) {
      return [];
    }

    // ユーザー情報を取得
    const userPromises = followingIds.map(async (id) => {
      const user = await userService.getUser(id);
      return user;
    });

    const users = await Promise.all(userPromises);
    return users.filter(user => user !== null) as User[];
  },

  // フォロワー一覧を取得
  async getFollowers(userId: string): Promise<User[]> {
    const q = query(
      collection(db, 'follows'),
      where('followingId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    // フォロワーのユーザーIDを取得
    const followerIds = querySnapshot.docs.map(doc => doc.data().followerId);

    if (followerIds.length === 0) {
      return [];
    }

    // ユーザー情報を取得
    const userPromises = followerIds.map(async (id) => {
      const user = await userService.getUser(id);
      return user;
    });

    const users = await Promise.all(userPromises);
    return users.filter(user => user !== null) as User[];
  },

  // フォロー数・フォロワー数を更新
  async updateFollowCounts(followerId: string, followingId: string, increment: number): Promise<void> {
    try {
      // フォローする人のフォロー数を更新
      const followerUser = await userService.getUser(followerId);
      if (followerUser) {
        const newFollowingCount = Math.max(0, (followerUser.followingCount || 0) + increment);
        await userService.updateUser(followerId, { followingCount: newFollowingCount });
      }

      // フォローされる人のフォロワー数を更新
      const followingUser = await userService.getUser(followingId);
      if (followingUser) {
        const newFollowersCount = Math.max(0, (followingUser.followersCount || 0) + increment);
        await userService.updateUser(followingId, { followersCount: newFollowersCount });
      }
    } catch (error) {
      console.error('Failed to update follow counts:', error);
      throw error;
    }
  },

  // フォロー関係を取得（詳細情報付き）
  async getFollowRelationship(followerId: string, followingId: string): Promise<Follow | null> {
    const q = query(
      collection(db, 'follows'),
      where('followerId', '==', followerId),
      where('followingId', '==', followingId)
    );
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Follow;
  },

  // ユーザーのフォロー統計を取得
  async getFollowStats(userId: string): Promise<{ followingCount: number; followersCount: number }> {
    const user = await userService.getUser(userId);
    if (!user) {
      return { followingCount: 0, followersCount: 0 };
    }

    return {
      followingCount: user.followingCount || 0,
      followersCount: user.followersCount || 0,
    };
  },
};