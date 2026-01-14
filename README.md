# next-blog-app

Next.js (App Router), TypeScript, Prisma, PostgreSQL, Tailwind CSS, Supabase を使用して構築された、モダンなブログアプリケーションです。

## 概要

このプロジェクトは、Next.js の App Router を活用し、パフォーマンスと開発者体験を重視したブログプラットフォームです。Prisma による型安全なデータベースアクセスと、Supabase によるファイルストレージ管理を特徴としています。

## 主な機能

- ⚡ **高速なレンダリング**: Next.js の App Router による最適化されたレンダリング。
- 🔒 **型安全性**: TypeScript と Prisma により、開発全体で型安全性を保証。
- 🗃️ **データベース管理**: Prisma ORM を使用した、効率的で安全なデータベース操作。
- 🖼️ **ファイルストレージ**: Supabase Storage を利用した、画像のアップロードおよび管理機能。
- 🎨 **モダンな UI**: Tailwind CSS を使用した、クリーンでカスタマイズしやすいデザイン。
- 📱 **レスポンシブデザイン**: モバイルからデスクトップまで、あらゆるデバイスに対応。

## 使用技術

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **File Storage**: [Supabase](https://supabase.io/)
- **Icons**: [FontAwesome](https://fontawesome.com/)

## セットアップ手順

### 1. リポジトリのクローン

```bash
git clone https://github.com/sakuramochi444/next-blog-app.git
cd next-blog-app
```

### 2. 依存関係のインストール

プロジェクトでは npm を使用しています。

```bash
npm install
```

### 3. 環境変数の設定

ルートディレクトリに `.env.local` ファイルを作成し、以下の変数を設定してください。

```env
# PostgreSQL データベースへの接続情報
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"

# Supabase プロジェクトの情報
NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_URL"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
```

### 4. データベースのセットアップ

以下のコマンドを実行して、データベースのスキーマを同期します。

```bash
npx prisma migrate dev
```

### 5. 初期データの投入 (任意)

サンプルデータをデータベースに投入する場合は、以下のコマンドを実行します。

```bash
npx prisma db seed
```

### 6. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開き、アプリケーションが動作していることを確認してください。

## 利用可能なスクリプト

- `npm run dev`: 開発サーバーを起動します。
- `npm run build`: 本番用にプロジェクトをビルドします。
- `npm run start`: ビルドされた本番サーバーを起動します。
- `npm run lint`: ESLint を使用してコードの静的解析を実行します。
- `npx prisma studio`: Prisma Studio を起動し、GUI でデータベースを閲覧・編集できます。

## ディレクトリ構造 (主要部分)

```
.
├── prisma/
│   ├── schema.prisma   # Prisma のスキーマ定義ファイル
│   └── seed.ts         # 初期投入データ用のスクリプト
├── public/             # 静的ファイル (画像など)
└── src/
    ├── app/            # Next.js の App Router
    │   ├── api/        # API ルート
    │   ├── _components/# 共通 UI コンポーネント
    │   └── (routes)/   # 各ページのディレクトリ
    ├── lib/
    │   └── prisma.ts   # Prisma Client のインスタンス
    └── utils/
        └── supabase.ts # Supabase Client のインスタンス
```

## ライセンス

このプロジェクトは [MIT ライセンス](LICENSE) のもとで公開されています。
