# YouTube風動画共有サイト実装タスク

## 📋 プロジェクト概要
Next.js + TypeScript + Firebase + Auth.js + shadcn/uiを使用したYouTube風動画共有サイトの実装

## 🛠️ 技術スタック
- **フロントエンド**: Next.js 14 (App Router), TypeScript, shadcn/ui, Tailwind CSS
- **認証**: Auth.js (NextAuth.js) + Firebase Authentication
- **データベース**: Firestore
- **ストレージ**: Firebase Storage
- **UI**: shadcn/ui + Radix UI + Tailwind CSS

---

## 🚀 フェーズ1: 基盤設定 (1-2週間)

### 1.1 環境構築
- [ ] Next.js 14プロジェクトの初期化
  ```bash
  npx create-next-app@latest loghouse --typescript --tailwind --eslint --app
  ```
- [ ] 必要なパッケージのインストール
  ```bash
  npm install next-auth firebase firebase-admin
  npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
  npm install react-hook-form @hookform/resolvers zod
  npm install lucide-react class-variance-authority clsx tailwind-merge
  ```
- [ ] shadcn/uiの初期化
  ```bash
  npx shadcn-ui@latest init
  ```
- [ ] 基本的なshadcn/uiコンポーネントのインストール
  ```bash
  npx shadcn-ui@latest add button
  npx shadcn-ui@latest add input
  npx shadcn-ui@latest add form
  npx shadcn-ui@latest add card
  npx shadcn-ui@latest add dialog
  npx shadcn-ui@latest add dropdown-menu
  npx shadcn-ui@latest add avatar
  npx shadcn-ui@latest add badge
  npx shadcn-ui@latest add progress
  npx shadcn-ui@latest add toast
  npx shadcn-ui@latest add sheet
  ```

### 1.2 Firebase設定
- [ ] Firebaseプロジェクトの作成
- [ ] Firebase設定ファイルの作成 (`lib/firebase.ts`)
  ```typescript
  import { initializeApp } from 'firebase/app';
  import { getAuth } from 'firebase/auth';
  import { getFirestore } from 'firebase/firestore';
  import { getStorage } from 'firebase/storage';
  ```
- [ ] 環境変数の設定 (`.env.local`)
  ```
  FIREBASE_API_KEY=
  FIREBASE_AUTH_DOMAIN=
  FIREBASE_PROJECT_ID=
  FIREBASE_STORAGE_BUCKET=
  FIREBASE_MESSAGING_SENDER_ID=
  FIREBASE_APP_ID=
  NEXTAUTH_SECRET=
  NEXTAUTH_URL=
  ```
- [ ] Firestore セキュリティルールの設定
- [ ] Firebase Storage ルールの設定

### 1.3 Auth.js設定
- [ ] Auth.js設定ファイルの作成 (`app/api/auth/[...nextauth]/route.ts`)
- [ ] Credentials Providerの設定（ユーザー名・パスワード認証）
- [ ] セッション設定とJWTカスタマイズ
- [ ] AuthContextの作成 (`context/AuthContext.tsx`)
- [ ] SessionProviderのセットアップ

### 1.4 基本レイアウトとナビゲーション
- [ ] ルートレイアウトの更新 (`app/layout.tsx`)
- [ ] ヘッダーコンポーネントの作成 (`components/layout/Header.tsx`)
  - [ ] ナビゲーション（マイページ、動画一覧）
  - [ ] ログイン状態表示
  - [ ] ユーザーメニュー（shadcn DropdownMenu使用）
- [ ] レスポンシブナビゲーション（モバイル対応）

---

## 🔐 フェーズ2: 認証システム (1週間)

### 2.1 認証UI作成
- [ ] ログインページの作成 (`app/auth/signin/page.tsx`)
  - [ ] shadcn Form + react-hook-form使用
  - [ ] Zodスキーマでバリデーション
  - [ ] ユーザー名・パスワード入力フィールド
  - [ ] ログインボタン
- [ ] 新規登録フォームの作成
  - [ ] ユーザー名の重複チェック
  - [ ] パスワード強度チェック
  - [ ] 確認パスワード
- [ ] 認証エラーの表示（shadcn Toast使用）

### 2.2 認証ロジック実装
- [ ] Firebaseでのユーザー作成機能
- [ ] Firestoreへのユーザー情報保存
- [ ] ログイン/ログアウト機能
- [ ] 認証ガードコンポーネントの作成
- [ ] 認証状態に応じたリダイレクト処理

---

## 🎬 フェーズ3: 動画管理機能 (2-3週間)

### 3.1 データベース構造実装
- [ ] Firestoreコレクションの設計実装
  - [ ] `users`コレクション
  - [ ] `videos`コレクション
  - [ ] `follows`コレクション
  - [ ] `comments`コレクション
- [ ] Firestoreヘルパー関数の作成 (`lib/firestore.ts`)

### 3.2 動画アップロード機能
- [ ] 動画アップロードコンポーネント (`components/video/VideoUpload.tsx`)
  - [ ] shadcn Dialog使用のモーダル
  - [ ] ファイル選択とドラッグ&ドロップ
  - [ ] ファイルサイズチェック（500MB上限）
  - [ ] サポート形式チェック（MP4, WebM, AVI）
  - [ ] アップロード進捗表示（shadcn Progress使用）
- [ ] Firebase Storageアップロード機能 (`lib/storage.ts`)
  - [ ] チャンク分割アップロード
  - [ ] 進捗コールバック
  - [ ] エラーハンドリング
- [ ] サムネイル自動生成機能
  - [ ] HTML5 Canvas API使用
  - [ ] 動画の最初のフレームキャプチャ
- [ ] 動画メタデータ保存
  - [ ] タイトル・説明入力
  - [ ] 公開・非公開設定
  - [ ] Firestoreへの保存

### 3.3 マイページ実装
- [ ] マイページレイアウト (`app/mypage/page.tsx`)
- [ ] 自分の動画一覧表示
  - [ ] shadcn Card使用
  - [ ] グリッドレイアウト
  - [ ] 公開・非公開状態表示
- [ ] 動画管理機能
  - [ ] 公開・非公開切り替え
  - [ ] 動画削除機能
  - [ ] 動画編集モーダル
- [ ] アップロードボタン（右下固定）

### 3.4 動画一覧ページ
- [ ] ホームページ（動画一覧）(`app/page.tsx`)
- [ ] 公開動画のみ取得・表示
- [ ] 動画カードコンポーネント (`components/video/VideoCard.tsx`)
  - [ ] サムネイル表示
  - [ ] タイトル・投稿者名
  - [ ] 視聴回数・投稿日時
  - [ ] フォロー状態のチェックマーク
- [ ] ページネーション（無限スクロール）

---

## 📺 フェーズ4: 動画視聴機能 (1-2週間)

### 4.1 動画プレイヤー
- [ ] 動画視聴ページ (`app/watch/[videoId]/page.tsx`)
- [ ] HTML5 video要素の実装
- [ ] カスタム動画コントロール
- [ ] 視聴回数カウント機能
- [ ] レスポンシブ動画プレイヤー

### 4.2 動画詳細情報
- [ ] 動画情報表示
  - [ ] タイトル・説明
  - [ ] 投稿者情報
  - [ ] 投稿日時・視聴回数
- [ ] フォローボタン実装
  - [ ] shadcn Button使用
  - [ ] フォロー・アンフォロー切り替え
  - [ ] 自分の動画では非表示

### 4.3 コメント機能
- [ ] コメント表示コンポーネント (`components/comment/CommentList.tsx`)
- [ ] コメント投稿フォーム (`components/comment/CommentForm.tsx`)
  - [ ] shadcn Textarea使用
  - [ ] リアルタイム文字数カウント
- [ ] コメントのリアルタイム更新
- [ ] コメント削除機能（自分のコメントのみ）

---

## 👥 フェーズ5: ソーシャル機能 (1-2週間)

### 5.1 フォロー機能実装
- [ ] フォローAPIエンドポイント (`app/api/users/[userId]/follow/route.ts`)
- [ ] フォロー・アンフォロー処理
- [ ] フォロー数・フォロワー数の更新
- [ ] フォロー状態の管理

### 5.2 フォローユーザーの動画一覧
- [ ] ユーザー動画一覧ページ (`app/user/[userId]/page.tsx`)
- [ ] 特定ユーザーの公開動画のみ表示
- [ ] ユーザープロフィール表示
  - [ ] shadcn Avatar使用
  - [ ] フォロー数・フォロワー数
  - [ ] フォローボタン

### 5.3 フォロー管理
- [ ] フォロー中ユーザー一覧
- [ ] フォロワー一覧
- [ ] ユーザー検索機能

---

## 🎨 フェーズ6: UI/UX改善 (1-2週間)

### 6.1 shadcn/uiコンポーネント活用
- [ ] Loading状態の改善
  - [ ] shadcn Skeleton使用
  - [ ] Spinner実装
- [ ] エラー状態の表示
  - [ ] shadcn Alert使用
  - [ ] エラーバウンダリ実装
- [ ] 通知システム
  - [ ] shadcn Toast使用
  - [ ] 成功・エラー通知

### 6.2 レスポンシブデザイン
- [ ] モバイル最適化
- [ ] タブレット対応
- [ ] デスクトップレイアウト調整
- [ ] shadcn Sheet使用のモバイルメニュー

### 6.3 アクセシビリティ対応
- [ ] キーボードナビゲーション
- [ ] ARIA属性の追加
- [ ] スクリーンリーダー対応
- [ ] フォーカス管理

### 6.4 ダークモード対応
- [ ] shadcn/ui テーマ設定
- [ ] システム設定に追従
- [ ] テーマ切り替えボタン

---

## ⚡ フェーズ7: パフォーマンス最適化 (1週間)

### 7.1 動画関連最適化
- [ ] 動画の遅延読み込み
- [ ] サムネイルの最適化
- [ ] 動画プリロード設定
- [ ] CDN活用検討

### 7.2 データベース最適化
- [ ] Firestoreクエリ最適化
- [ ] インデックス設定
- [ ] キャッシュ戦略実装
- [ ] 仮想スクロール実装

### 7.3 バンドル最適化
- [ ] Code Splitting
- [ ] Dynamic Import
- [ ] 未使用コードの削除
- [ ] 画像最適化（Next.js Image）

---

## 🧪 フェーズ8: テスト・デバッグ (1週間)

### 8.1 単体テスト
- [ ] コンポーネントテスト（Jest + Testing Library）
- [ ] ユーティリティ関数テスト
- [ ] Firebase接続テスト

### 8.2 E2Eテスト
- [ ] 認証フローテスト
- [ ] 動画アップロードテスト
- [ ] フォロー機能テスト

### 8.3 品質チェック
- [ ] ESLint/Prettierの設定
- [ ] TypeScript型チェック
- [ ] Lighthouseでのパフォーマンス測定
- [ ] ブラウザ互換性チェック

---

## 🚀 フェーズ9: 追加機能・デプロイ (1週間)

### 9.1 追加機能
- [ ] 検索機能実装
- [ ] 動画カテゴリ分け
- [ ] いいね機能
- [ ] プレイリスト機能

### 9.2 デプロイ準備
- [ ] Vercelデプロイ設定
- [ ] 環境変数設定
- [ ] Firebase Hostingとの連携検討
- [ ] ドメイン設定

### 9.3 運用準備
- [ ] エラー監視設定
- [ ] ログ設定
- [ ] バックアップ戦略
- [ ] セキュリティチェック

---

## 📦 必要なパッケージ一覧

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "typescript": "^5.0.0",
    "next-auth": "^5.0.0",
    "firebase": "^10.0.0",
    "firebase-admin": "^12.0.0",
    "react-hook-form": "^7.0.0",
    "@hookform/resolvers": "^3.0.0",
    "zod": "^3.0.0",
    "@radix-ui/react-dialog": "^1.0.0",
    "@radix-ui/react-dropdown-menu": "^2.0.0",
    "@radix-ui/react-avatar": "^1.0.0",
    "@radix-ui/react-progress": "^1.0.0",
    "lucide-react": "^0.400.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "tailwindcss": "^3.0.0",
    "tailwindcss-animate": "^1.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0",
    "prettier": "^3.0.0",
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "jest": "^29.0.0",
    "jest-environment-jsdom": "^29.0.0"
  }
}
```

---

## 📁 プロジェクト構造

```
src/
├── app/
│   ├── layout.tsx              # ルートレイアウト
│   ├── page.tsx               # ホーム（動画一覧）
│   ├── globals.css            # グローバルスタイル
│   ├── auth/
│   │   └── signin/
│   │       └── page.tsx       # ログインページ
│   ├── mypage/
│   │   └── page.tsx           # マイページ
│   ├── watch/
│   │   └── [videoId]/
│   │       └── page.tsx       # 動画視聴ページ
│   ├── user/
│   │   └── [userId]/
│   │       └── page.tsx       # ユーザー動画一覧
│   └── api/
│       ├── auth/
│       │   └── [...nextauth]/
│       │       └── route.ts   # Auth.js設定
│       ├── videos/
│       │   ├── route.ts       # 動画一覧API
│       │   └── upload/
│       │       └── route.ts   # 動画アップロードAPI
│       └── users/
│           └── [userId]/
│               ├── follow/
│               │   └── route.ts # フォロー機能API
│               └── videos/
│                   └── route.ts # ユーザー動画一覧API
├── components/
│   ├── ui/                    # shadcn/uiコンポーネント
│   ├── layout/
│   │   ├── Header.tsx         # ヘッダーナビゲーション
│   │   └── Navigation.tsx     # ナビゲーションメニュー
│   ├── auth/
│   │   ├── LoginForm.tsx      # ログインフォーム
│   │   ├── RegisterForm.tsx   # 登録フォーム
│   │   └── AuthGuard.tsx      # 認証ガード
│   ├── video/
│   │   ├── VideoCard.tsx      # 動画カード
│   │   ├── VideoPlayer.tsx    # 動画プレイヤー
│   │   ├── VideoUpload.tsx    # 動画アップロード
│   │   └── VideoList.tsx      # 動画一覧
│   ├── user/
│   │   ├── UserProfile.tsx    # ユーザープロフィール
│   │   ├── FollowButton.tsx   # フォローボタン
│   │   └── UserVideoList.tsx  # ユーザー動画一覧
│   └── comment/
│       ├── CommentForm.tsx    # コメント投稿フォーム
│       ├── CommentList.tsx    # コメント一覧
│       └── Comment.tsx        # 個別コメント
├── lib/
│   ├── firebase.ts            # Firebase設定
│   ├── firestore.ts           # Firestoreヘルパー
│   ├── storage.ts             # Firebase Storageヘルパー
│   ├── auth.ts                # Auth.js設定
│   └── utils.ts               # ユーティリティ関数
├── context/
│   └── AuthContext.tsx        # 認証コンテキスト
├── types/
│   ├── user.ts                # ユーザー型定義
│   ├── video.ts               # 動画型定義
│   └── comment.ts             # コメント型定義
└── hooks/
    ├── useAuth.ts             # 認証フック
    ├── useVideo.ts            # 動画関連フック
    └── useFollow.ts           # フォロー関連フック
```

---

## 🔄 開発ワークフロー

1. **機能ブランチの作成**
2. **shadcn/uiコンポーネントの活用**
3. **TypeScript型安全性の確保**
4. **レスポンシブデザインの実装**
5. **アクセシビリティの考慮**
6. **パフォーマンス最適化**
7. **テストの実装**
8. **コードレビュー**
9. **デプロイ**

---

## 📚 参考リソース

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [Auth.js Documentation](https://authjs.dev/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
