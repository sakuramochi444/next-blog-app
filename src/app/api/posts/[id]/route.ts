import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// --- 既存の GET 処理（変更なし） ---
export const GET = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    const { id } = await routeParams.params;
    const post = await prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        content: true,
        coverImageURL: true,
        createdAt: true,
        updatedAt: true,
        categories: {
          select: {
            category: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json(
        { error: `id='${id}'の投稿記事は見つかりませんでした` },
        { status: 404 },
      );
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の取得に失敗しました" },
      { status: 500 },
    );
  }
};

// --- ここから DELETE 処理を追加 ---
export const DELETE = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    const { id } = await routeParams.params;

    // データベースの「参照整合性」を保つための処理
    // 記事を消す前に、その記事に紐付いているカテゴリのリンクを先に削除する
    await prisma.$transaction([
      // 1. 中間テーブル（PostCategory等）から該当記事のデータを削除
      // ※スキーマで onDelete: Cascade を設定していない場合に必要です
      prisma.postCategory.deleteMany({
        where: { postId: id },
      }),
      // 2. 記事本体を削除
      prisma.post.delete({
        where: { id },
      }),
    ]);

    return NextResponse.json({ message: "投稿記事を削除しました" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の削除に失敗しました" },
      { status: 500 },
    );
  }
};
