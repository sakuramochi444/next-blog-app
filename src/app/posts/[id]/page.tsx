"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link"; // 追加

import type { Post } from "@/app/_types/Post";
import type { PostApiResponse } from "@/app/_types/PostApiResponse";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faArrowLeft } from "@fortawesome/free-solid-svg-icons"; // faArrowLeft追加
import Image from "next/image";
import dayjs from "dayjs"; // 追加

import DOMPurify from "isomorphic-dompurify";

const Page: React.FC = () => {
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const { id } = useParams() as { id: string };

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const requestUrl = `/api/posts/${id}`;
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }
        const postApiResponse: PostApiResponse = await response.json();
        setPost({
          id: postApiResponse.id,
          title: postApiResponse.title,
          content: postApiResponse.content,
          coverImage: {
            url: postApiResponse.coverImageURL,
            width: 1000,
            height: 1000,
          },
          createdAt: postApiResponse.createdAt,
          categories: postApiResponse.categories.map((category) => ({
            id: category.category.id,
            name: category.category.name,
          })),
        });
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, [id]);

  if (fetchError) {
    return (
      <div className="bg-wall flex min-h-screen items-center justify-center">
        <div className="font-bold text-rose-500">{fetchError}</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-wall flex min-h-screen items-center justify-center text-slate-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading Poster...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-wall flex min-h-screen items-center justify-center">
        <div>指定idの投稿の取得に失敗しました。</div>
      </div>
    );
  }

  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main className="bg-wall min-h-screen px-6 py-12">
      <div className="mx-auto max-w-4xl">
        {/* 戻るボタン */}
        <div className="mb-8">
          <Link
            href="/"
            className="group inline-flex items-center text-sm font-bold text-slate-400 transition-colors hover:text-slate-900"
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="mr-2 transition-transform group-hover:-translate-x-1"
            />
            BACK TO BOARD
          </Link>
        </div>

        <div className="relative">
          {/* 大きめのマスキングテープ装飾 */}
          <div className="tape-decoration h-8 w-32"></div>

          <article className="poster-card overflow-hidden">
            {/* メインビジュアル */}
            <div className="relative aspect-video w-full bg-slate-100">
              <Image
                src={post.coverImage.url}
                alt={post.title}
                fill
                priority
                className="object-cover"
              />
            </div>

            <div className="p-8 md:p-16">
              {/* メタ情報（日付とカテゴリ） */}
              <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                <div className="flex flex-wrap gap-2">
                  {post.categories.map((category) => (
                    <span
                      key={category.id}
                      className="bg-slate-900 px-3 py-1 text-[10px] font-black tracking-widest text-white uppercase"
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
                <time className="font-mono text-sm font-medium text-slate-400">
                  {dayjs(post.createdAt).format("YYYY.MM.DD")}
                </time>
              </div>

              {/* 巨大なタイトル */}
              <h1 className="mb-12 text-4xl leading-tight font-black text-slate-900 md:text-6xl">
                {post.title}
              </h1>

              {/* 記事本文 */}
              <div
                className="prose prose-slate max-w-none text-lg leading-relaxed text-slate-700"
                dangerouslySetInnerHTML={{ __html: safeHTML }}
              />

              {/* フッター装飾（ポスターらしさの演出） */}
              <div className="mt-20 border-t-4 border-double border-slate-100 pt-8 text-center">
                <p className="font-mono text-[10px] font-bold tracking-[0.5em] text-slate-200 uppercase">
                  Thank you for reading our announcement
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </main>
  );
};

export default Page;
