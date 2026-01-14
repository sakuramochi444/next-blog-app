"use client";
import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faTags,
  faEdit,
  faTrash,
  faFolderOpen,
} from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";
import { Category } from "@/app/_types/Category";
import Link from "next/link";

type RawApiCategoryResponse = {
  id: string;
  name: string;
};

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/categories", {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      const apiResBody = (await res.json()) as RawApiCategoryResponse[];
      setCategories(
        apiResBody.map((body) => ({ id: body.id, name: body.name })),
      );
    } catch (error) {
      setFetchErrorMsg("カテゴリの読み込みに失敗しました。");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (category: Category) => {
    if (
      !window.confirm(
        `カテゴリ「${category.name}」を削除しますか？\n※この記事を使用しているポスターからタグが外れます。`,
      )
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("削除に失敗しました。");
      await fetchCategories();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "エラーが発生しました",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-slate-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading Categories...
      </div>
    );
  }

  if (!categories) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50 p-10 font-bold text-rose-500">
        {fetchErrorMsg}
      </div>
    );
  }

  return (
    <main className="space-y-10">
      {/* ページヘッダー */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-black tracking-tighter text-slate-900">
            <FontAwesomeIcon icon={faTags} className="text-blue-600" />
            CATEGORY MANAGEMENT
          </h1>
          <p className="mt-1 text-sm font-bold tracking-widest text-slate-400 uppercase">
            {categories.length} labels registered
          </p>
        </div>

        <Link href="/admin/categories/new">
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-black text-white shadow-lg shadow-slate-200 transition-all hover:bg-blue-600 hover:shadow-blue-100 active:scale-95"
          >
            <FontAwesomeIcon icon={faPlus} />
            新しいカテゴリを作成
          </button>
        </Link>
      </div>

      {/* カテゴリ一覧グリッド */}
      {categories.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-300">
            <FontAwesomeIcon icon={faFolderOpen} size="xl" />
          </div>
          <p className="text-sm font-bold text-slate-400">
            カテゴリが一つも登録されていません
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <Link
                  href={`/admin/categories/${category.id}`}
                  className="text-lg font-black text-slate-800 transition-colors hover:text-blue-600"
                >
                  {category.name}
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <Link href={`/admin/categories/${category.id}`}>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
                    title="編集"
                  >
                    <FontAwesomeIcon icon={faEdit} size="sm" />
                  </button>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-100 text-rose-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  title="削除"
                >
                  <FontAwesomeIcon icon={faTrash} size="sm" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 送信中オーバーレイ */}
      {isSubmitting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="flex items-center gap-4 rounded-2xl bg-white px-10 py-6 shadow-2xl">
            <FontAwesomeIcon
              icon={faSpinner}
              className="animate-spin text-blue-600"
              size="lg"
            />
            <div className="text-lg font-black text-slate-700">更新中...</div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;
