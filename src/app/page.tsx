"use client";
import { useState, useEffect, useMemo } from "react";
import type { Post } from "@/app/_types/Post";
import type { PostApiResponse } from "@/app/_types/PostApiResponse";
import PostSummary from "@/app/_components/PostSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faTags, faFilter } from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";

// カテゴリの型定義
type Category = {
  id: string;
  name: string;
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  ); // 選択中のカテゴリID
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 記事とカテゴリを同時に取得
        const [postsRes, categoriesRes] = await Promise.all([
          fetch("/api/posts", { method: "GET", cache: "no-store" }),
          fetch("/api/categories", { method: "GET", cache: "no-store" }),
        ]);

        if (!postsRes.ok || !categoriesRes.ok)
          throw new Error("データの取得に失敗しました");

        const postsData: PostApiResponse[] = await postsRes.json();
        const categoriesData: Category[] = await categoriesRes.json();

        setCategories(categoriesData);
        setPosts(
          postsData.map((rawPost) => ({
            id: rawPost.id,
            title: rawPost.title,
            content: rawPost.content,
            coverImage: {
              url:
                rawPost.coverImageURL ||
                "https://placehold.jp/24/cccccc/ffffff/400x225.png?text=No%20Image",
              // width と height はもう使わない、もしくはダミーにする
              width: 800,
              height: 450,
            },
            createdAt: rawPost.createdAt,
            categories: rawPost.categories.map((c) => ({
              id: c.category.id,
              name: c.category.name,
            })),
          })),
        );
      } catch (e: unknown) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
    };
    fetchData();
  }, []);

  // 絞り込みロジック：メモ化してパフォーマンスを最適化
  const filteredPosts = useMemo(() => {
    if (!posts) return null;
    if (!selectedCategoryId) return posts;
    return posts.filter((post) =>
      post.categories.some((cat) => cat.id === selectedCategoryId),
    );
  }, [posts, selectedCategoryId]);

  if (fetchError)
    return <div className="py-20 text-center text-red-500">{fetchError}</div>;
  if (!posts || !categories)
    return (
      <div className="py-20 text-center text-gray-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading Posters...
      </div>
    );

  return (
    <main className="bg-wall min-h-screen px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-black tracking-tighter text-slate-900">
            Learning Diary
          </h1>
        </header>

        {/* カテゴリフィルターセクション */}
        <div className="mb-16">
          <div className="mb-6 flex items-center justify-center gap-2 text-sm font-bold tracking-widest text-slate-400 uppercase">
            <FontAwesomeIcon icon={faFilter} />
            <span>Filter by Category</span>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {/* 「すべて」ボタン */}
            <button
              onClick={() => setSelectedCategoryId(null)}
              className={twMerge(
                "rounded-full border-2 px-6 py-2 text-xs font-black shadow-sm transition-all",
                selectedCategoryId === null
                  ? "scale-110 border-slate-900 bg-slate-900 text-white"
                  : "border-slate-100 bg-white text-slate-400 hover:border-slate-300",
              )}
            >
              ALL POSTERS
            </button>

            {/* 各カテゴリボタン */}
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategoryId(category.id)}
                className={twMerge(
                  "rounded-full border-2 px-6 py-2 text-xs font-black shadow-sm transition-all",
                  selectedCategoryId === category.id
                    ? "scale-110 border-blue-600 bg-blue-600 text-white"
                    : "border-slate-100 bg-white text-slate-400 hover:border-slate-300",
                )}
              >
                <FontAwesomeIcon icon={faTags} className="mr-2 opacity-50" />
                {category.name.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* 記事一覧表示 */}
        {filteredPosts && filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-16 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post, index) => (
              <div
                key={post.id}
                className={`relative transition-all duration-500 ${
                  index % 2 === 0 ? "rotate-1" : "-rotate-1"
                }`}
              >
                <div className="tape-decoration"></div>
                <PostSummary post={post} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-slate-300 italic">
            選択されたカテゴリの投稿はありません。
          </div>
        )}
      </div>
    </main>
  );
};

export default Page;
