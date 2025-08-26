'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Upload, FileVideo, X } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { uploadVideo, generateThumbnail, uploadThumbnail, validateVideoFile, formatFileSize, type UploadProgress } from '@/lib/storage';
import { videoService } from '@/lib/firestore';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function UploadPage() {
  return (
    <AuthGuard requireAuth={true}>
      <UploadContent />
    </AuthGuard>
  );
}

function UploadContent() {
  const { session } = useAuth();
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<any>(null);

  // Firebase認証状態の監視
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('Firebase Auth state in upload:', user?.uid);
      setFirebaseUser(user);
    });

    return () => unsubscribe();
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    const validation = validateVideoFile(file);
    if (!validation.isValid) {
      toast.error(validation.error);
      return;
    }

    setSelectedFile(file);
    if (!title) {
      // ファイル名から拡張子を除いてタイトルに設定
      const nameWithoutExtension = file.name.replace(/\.[^/.]+$/, '');
      setTitle(nameWithoutExtension);
    }
  }, [title]);

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);

    const files = event.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
  }, []);

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setUploadProgress(null);
  };

  const handleUpload = async () => {
    if (!selectedFile || !session?.user?.id || !title.trim()) {
      toast.error('ファイル、タイトルが必要です');
      return;
    }

    // Firebase認証状態の確認
    console.log('Upload attempt - Session user ID:', session.user.id);
    console.log('Upload attempt - Firebase user:', firebaseUser?.uid);
    
    if (!firebaseUser) {
      toast.error('Firebase認証が完了していません。再ログインしてください。');
      return;
    }

    setUploading(true);
    setUploadProgress(null);

    try {
      // 1. 動画ファイルをアップロード
      const videoUrl = await uploadVideo(
        selectedFile,
        firebaseUser.uid, // Firebase UIDを使用
        (progress) => setUploadProgress(progress)
      );

      // 2. サムネイルを自動生成してアップロード
      let thumbnailUrl = '';
      try {
        const thumbnailFile = await generateThumbnail(selectedFile);
        // 仮のvideoIdを生成（実際のIDは後でFirestoreから取得）
        const tempVideoId = Date.now().toString();
        thumbnailUrl = await uploadThumbnail(thumbnailFile, firebaseUser.uid, tempVideoId);
      } catch (thumbnailError) {
        console.warn('サムネイル生成に失敗しました:', thumbnailError);
        // サムネイル生成に失敗してもアップロードは続行
      }

      // 3. Firestoreに動画データを保存
      const videoData = {
        title: title.trim(),
        description: description.trim(),
        videoUrl,
        thumbnailUrl,
        userId: session.user.id,
        username: session.user.username || 'Unknown User',
        isPublic: false, // 初期状態は非公開
        fileSize: selectedFile.size,
        duration: 0, // 動画の長さは後で取得可能
        updatedAt: new Date(),
      };

      await videoService.createVideo(videoData);

      toast.success('動画のアップロードが完了しました！');
      router.push('/mypage');
    } catch (error) {
      console.error('アップロードに失敗しました:', error);
      toast.error('アップロードに失敗しました');
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" asChild>
            <Link href="/mypage">
              <ArrowLeft className="h-4 w-4 mr-2" />
              マイページに戻る
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">動画をアップロード</h1>
            <p className="text-muted-foreground">
              新しい動画をアップロードして共有しましょう
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* ファイル選択エリア */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileVideo className="h-5 w-5" />
                動画ファイル
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedFile ? (
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragOver
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/25 hover:border-primary/50'
                  }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <div className="space-y-2">
                    <p className="text-lg font-medium">
                      ファイルをドラッグ&ドロップ
                    </p>
                    <p className="text-sm text-muted-foreground">
                      または下のボタンからファイルを選択
                    </p>
                    <div className="pt-4">
                      <Button asChild>
                        <label className="cursor-pointer">
                          ファイルを選択
                          <input
                            type="file"
                            accept="video/*"
                            onChange={handleFileInputChange}
                            className="hidden"
                            disabled={uploading}
                          />
                        </label>
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 text-xs text-muted-foreground">
                    対応形式: MP4, WebM, AVI (最大500MB)
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileVideo className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">{selectedFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      </div>
                    </div>
                    {!uploading && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={removeSelectedFile}
                        className="text-destructive hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  {uploadProgress && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>アップロード中...</span>
                        <span>{Math.round(uploadProgress.progress)}%</span>
                      </div>
                      <Progress value={uploadProgress.progress} className="w-full" />
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(uploadProgress.bytesTransferred)} / {formatFileSize(uploadProgress.totalBytes)}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 動画情報入力 */}
          {selectedFile && (
            <Card>
              <CardHeader>
                <CardTitle>動画情報</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">タイトル *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="動画のタイトルを入力してください"
                    disabled={uploading}
                    maxLength={100}
                  />
                  <p className="text-xs text-muted-foreground">
                    {title.length}/100 文字
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">説明（任意）</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="動画の説明を入力してください"
                    disabled={uploading}
                    rows={4}
                    maxLength={1000}
                  />
                  <p className="text-xs text-muted-foreground">
                    {description.length}/1000 文字
                  </p>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm font-medium mb-1">公開設定</p>
                  <p className="text-sm text-muted-foreground">
                    アップロード後は「非公開」状態になります。
                    マイページから公開設定を変更できます。
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* アップロードボタン */}
          {selectedFile && (
            <div className="flex gap-4">
              <Button
                onClick={handleUpload}
                disabled={uploading || !title.trim()}
                className="flex-1"
                size="lg"
              >
                {uploading ? (
                  <>
                    <Upload className="h-4 w-4 mr-2 animate-pulse" />
                    アップロード中...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    アップロード開始
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                asChild
                disabled={uploading}
                size="lg"
              >
                <Link href="/mypage">キャンセル</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
