"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faTags,
  faArrowLeft,
  faSave,
  faTrash,
  faTriangleExclamation,
  faPenNib,
  faHistory,
} from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";
import { Category } from "@/app/_types/Category";
import Link from "next/link";

// カテゴリをフェッチしたときのレスポンスのデータ型
type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryNameError, setNewCategoryNameError] = useState("");
  const [currentCategoryName, setCurrentNameCategory] = useState<
    string | undefined
  >(undefined);

  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [categories, setCategories] = useState<Category[] | null>(null);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/categories", {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) {
        setCategories(null);
        throw new Error(
          `カテゴリの一覧の取得に失敗しました: (${res.status}: ${res.statusText})`,
        );
      }
      const apiResBody = (await res.json()) as CategoryApiResponse[];
      setCategories(
        apiResBody.map((body) => ({ id: body.id, name: body.name })),
      );
    } catch (error) {
      setFetchErrorMsg(
        error instanceof Error ? error.message : "予期せぬエラーが発生しました",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const currentCategory = categories?.find((c) => c.id === id);
    if (currentCategory !== undefined) {
      setCurrentNameCategory(currentCategory.name);
    }
  }, [categories, id]);

  const isValidCategoryName = (name: string): string => {
    if (name.length < 2 || name.length > 16)
      return "2文字以上16文字以内で入力してください。";
    if (categories && categories.some((c) => c.name === name && c.id !== id))
      return "同じ名前のカテゴリが既に存在します。";
    return "";
  };

  const updateNewCategoryName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCategoryNameError(isValidCategoryName(e.target.value));
    setNewCategoryName(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName }),
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      setNewCategoryName("");
      await fetchCategories();
    } catch (error) {
      window.alert("更新に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        `カテゴリ「${currentCategoryName}」を本当に削除しますか？`,
      )
    )
      return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      router.replace("/admin/categories");
    } catch (error) {
      window.alert("削除に失敗しました。");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-slate-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading Category Data...
      </div>
    );
  }

  if (!categories || fetchErrorMsg) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50 p-10 font-bold text-rose-500">
        {fetchErrorMsg}
      </div>
    );
  }

  if (currentCategoryName === undefined) {
    return (
      <div className="p-10 font-bold text-rose-500">
        指定された id のカテゴリは存在しません。
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-2xl pb-20">
      {/* 戻るリンク */}
      <div className="mb-8">
        <Link
          href="/admin/categories"
          className="group text-sm font-bold text-slate-400 hover:text-slate-800"
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="mr-2 transition-transform group-hover:-translate-x-1"
          />
          BACK TO CATEGORIES
        </Link>
      </div>

      <header className="mb-10">
        <h1 className="text-3xl font-black tracking-tighter text-slate-900">
          EDIT <span className="text-blue-600">CATEGORY</span>
        </h1>
      </header>

      {/* 編集フォームカード */}
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-10">
        <form
          onSubmit={handleSubmit}
          className={twMerge(
            "space-y-8",
            isSubmitting && "pointer-events-none opacity-50",
          )}
        >
          {/* 現在の名前表示 */}
          <div className="space-y-2">
            <div className="admin-label">
              <FontAwesomeIcon icon={faHistory} className="text-slate-400" />{" "}
              現在のカテゴリ名
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 px-5 py-3 text-lg font-bold text-slate-500">
              {currentCategoryName}
            </div>
          </div>

          {/* 新しい名前入力 */}
          <div className="space-y-2">
            <label htmlFor="name" className="admin-label">
              <FontAwesomeIcon icon={faPenNib} className="text-blue-500" />{" "}
              新しいカテゴリ名
            </label>
            <input
              type="text"
              id="name"
              className={twMerge(
                "admin-input text-lg font-bold",
                newCategoryNameError &&
                  "border-rose-300 focus:border-rose-500 focus:ring-rose-100",
              )}
              placeholder="変更後の名前を入力"
              value={newCategoryName}
              onChange={updateNewCategoryName}
              autoComplete="off"
              required
            />
            {newCategoryNameError && (
              <div className="flex items-center gap-1.5 px-1 text-xs font-bold text-rose-500">
                <FontAwesomeIcon icon={faTriangleExclamation} />
                {newCategoryNameError}
              </div>
            )}
          </div>

          {/* アクションボタン */}
          <div className="flex flex-col gap-4 border-t border-slate-100 pt-8 md:flex-row md:items-center md:justify-between">
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-6 py-3 text-sm font-black text-rose-500 transition-all hover:bg-rose-50 active:scale-95"
            >
              <FontAwesomeIcon icon={faTrash} /> 削除する
            </button>

            <button
              type="submit"
              disabled={
                isSubmitting ||
                newCategoryNameError !== "" ||
                newCategoryName === ""
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-sm font-black text-white shadow-xl shadow-blue-100 transition-all hover:bg-blue-700 hover:shadow-blue-200 active:scale-95 disabled:bg-slate-200 disabled:shadow-none"
            >
              <FontAwesomeIcon icon={faSave} /> 名前を変更
            </button>
          </div>
        </form>
      </div>

      {/* クイックナビゲーション（他のカテゴリ） */}
      <section className="mt-16 space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
          <h2 className="text-sm font-black tracking-widest text-slate-400 uppercase">
            Manage Other Labels
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link key={category.id} href={`/admin/categories/${category.id}`}>
              <div
                className={twMerge(
                  "rounded-full border-2 px-4 py-1.5 text-[10px] font-black uppercase transition-all",
                  id === category.id
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800",
                )}
              >
                {category.name}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 処理中オーバーレイ */}
      {isSubmitting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-12 shadow-2xl">
            <FontAwesomeIcon
              icon={faSpinner}
              className="animate-spin text-3xl text-blue-600"
            />
            <div className="text-lg font-black text-slate-800">処理中...</div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;
