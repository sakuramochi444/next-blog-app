import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    const posts = await prisma.post.findMany({
      // 投稿日順に並べる
      orderBy: { createdAt: "desc" },
      // 必要な項目をすべて選択する
      select: {
        id: true,
        title: true,
        content: true,
        coverImageURL: true, // ここが抜けているとNo Imageになります
        createdAt: true,
        categories: {
          select: {
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "記事一覧の取得に失敗しました" },
      { status: 500 },
    );
  }
};
