import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  UploadTaskSnapshot,
} from 'firebase/storage';
import { storage } from './firebase';

// 動画アップロード用の型定義
export interface UploadProgress {
  progress: number;
  bytesTransferred: number;
  totalBytes: number;
}

// サポートされる動画形式
export const SUPPORTED_VIDEO_FORMATS = ['video/mp4', 'video/webm', 'video/avi'];

// 最大ファイルサイズ（500MB）
export const MAX_FILE_SIZE = 500 * 1024 * 1024;

// ファイルバリデーション
export const validateVideoFile = (file: File): { isValid: boolean; error?: string } => {
  // ファイルサイズチェック
  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: `ファイルサイズが${MAX_FILE_SIZE / (1024 * 1024)}MBを超えています。現在のサイズ: ${(file.size / (1024 * 1024)).toFixed(2)}MB`,
    };
  }

  // ファイル形式チェック
  if (!SUPPORTED_VIDEO_FORMATS.includes(file.type)) {
    return {
      isValid: false,
      error: `サポートされていないファイル形式です。対応形式: MP4, WebM, AVI`,
    };
  }

  return { isValid: true };
};

// 動画ファイルのアップロード
export const uploadVideo = async (
  file: File,
  userId: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<string> => {
  // ファイルバリデーション
  const validation = validateVideoFile(file);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  // ファイル名を生成（タイムスタンプ + オリジナル名）
  const timestamp = Date.now();
  const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const fileName = `${timestamp}_${sanitizedFileName}`;
  
  // Storage参照を作成
  const storageRef = ref(storage, `${userId}/videos/${fileName}`);
  
  // アップロードタスクを作成
  const uploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot: UploadTaskSnapshot) => {
        // 進捗を計算
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        
        // 進捗コールバックを呼び出し
        if (onProgress) {
          onProgress({
            progress,
            bytesTransferred: snapshot.bytesTransferred,
            totalBytes: snapshot.totalBytes,
          });
        }
      },
      (error) => {
        // エラーハンドリング
        console.error('Upload failed:', error);
        reject(error);
      },
      async () => {
        try {
          // アップロード完了時にダウンロードURLを取得
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (error) {
          reject(error);
        }
      }
    );
  });
};

// サムネイル画像のアップロード
export const uploadThumbnail = async (
  file: File,
  userId: string,
  videoId: string
): Promise<string> => {
  // ファイル名を生成
  const fileName = `thumbnail_${videoId}.jpg`;
  
  // Storage参照を作成
  const storageRef = ref(storage, `${userId}/thumbnails/${fileName}`);
  
  // アップロード
  const uploadTask = uploadBytesResumable(storageRef, file);
  
  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      null,
      reject,
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (error) {
          reject(error);
        }
      }
    );
  });
};

// 動画からサムネイルを生成
export const generateThumbnail = (videoFile: File): Promise<File> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) {
      reject(new Error('Canvas context not available'));
      return;
    }

    video.addEventListener('loadedmetadata', () => {
      // キャンバスサイズを設定
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // 最初のフレームをキャプチャ
      video.currentTime = 1; // 1秒目のフレーム
    });

    video.addEventListener('seeked', () => {
      // 動画フレームをキャンバスに描画
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // キャンバスからBlobを生成
      canvas.toBlob((blob) => {
        if (blob) {
          const thumbnailFile = new File([blob], 'thumbnail.jpg', {
            type: 'image/jpeg',
          });
          resolve(thumbnailFile);
        } else {
          reject(new Error('Failed to generate thumbnail'));
        }
      }, 'image/jpeg', 0.8);
    });

    video.addEventListener('error', reject);

    // 動画ファイルを読み込み
    video.src = URL.createObjectURL(videoFile);
    video.load();
  });
};

// ファイル削除
export const deleteFile = async (fileUrl: string): Promise<void> => {
  try {
    const fileRef = ref(storage, fileUrl);
    await deleteObject(fileRef);
  } catch (error) {
    console.error('Failed to delete file:', error);
    throw error;
  }
};

// ユーザーのファイル削除（userIdベースのパス用）
export const deleteUserFile = async (userId: string, filePath: string): Promise<void> => {
  try {
    const fileRef = ref(storage, `${userId}/${filePath}`);
    await deleteObject(fileRef);
  } catch (error) {
    console.error('Failed to delete user file:', error);
    throw error;
  }
};

// ファイルサイズをフォーマット
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
