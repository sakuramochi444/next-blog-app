"use client";
import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faTags,
  faArrowLeft,
  faTriangleExclamation,
  faFolderOpen,
} from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";
import { Category } from "@/app/_types/Category";
import Link from "next/link";

type CategoryApiResponse = {
  id: string;
  name: string;
};

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryNameError, setNewCategoryNameError] = useState("");
  const [categories, setCategories] = useState<Category[] | null>(null);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/categories", {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      const apiResBody = (await res.json()) as CategoryApiResponse[];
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

  const isValidCategoryName = (name: string): string => {
    if (name.length < 2 || name.length > 16)
      return "2文字以上16文字以内で入力してください。";
    if (categories && categories.some((c) => c.name === name))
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
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName }),
      });
      if (!res.ok) throw new Error("送信に失敗しました");
      setNewCategoryName("");
      await fetchCategories();
    } catch (error) {
      window.alert("カテゴリの作成に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-slate-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Preparing Tag Maker...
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
        <h1 className="flex items-center gap-3 text-3xl font-black tracking-tighter text-slate-900">
          <FontAwesomeIcon icon={faPlus} className="text-blue-600" />
          CREATE NEW LABEL
        </h1>
      </header>

      {/* 新規作成フォーム */}
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-10">
        <form
          onSubmit={handleSubmit}
          className={twMerge(
            "space-y-8",
            isSubmitting && "pointer-events-none opacity-50",
          )}
        >
          <div className="space-y-2">
            <label className="admin-label">
              <FontAwesomeIcon icon={faTags} className="text-blue-500" />{" "}
              新しいカテゴリ名
            </label>
            <input
              type="text"
              className={twMerge(
                "admin-input text-lg font-bold",
                newCategoryNameError &&
                  "border-rose-300 focus:border-rose-500 focus:ring-rose-100",
              )}
              placeholder="例: 重要, ニュース, イベント..."
              value={newCategoryName}
              onChange={updateNewCategoryName}
              required
              autoComplete="off"
            />
            {newCategoryNameError && (
              <div className="flex items-center gap-1.5 px-1 text-xs font-bold text-rose-500">
                <FontAwesomeIcon icon={faTriangleExclamation} />
                {newCategoryNameError}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              newCategoryNameError !== "" ||
              newCategoryName === ""
            }
            className="w-full rounded-2xl bg-blue-600 py-4 text-sm font-black text-white shadow-xl shadow-blue-100 transition-all hover:bg-blue-700 hover:shadow-blue-200 active:scale-95 disabled:bg-slate-200 disabled:shadow-none"
          >
            {isSubmitting ? (
              <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
            ) : (
              "カテゴリラベルを発行する"
            )}
          </button>
        </form>
      </div>

      {/* 既存カテゴリの確認エリア */}
      <section className="mt-16 space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
          <FontAwesomeIcon icon={faFolderOpen} className="text-slate-400" />
          <h2 className="text-sm font-black tracking-widest text-slate-400 uppercase">
            Registered Labels
          </h2>
        </div>

        {categories && categories.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link key={category.id} href={`/admin/categories/${category.id}`}>
                <div className="rounded-full border-2 border-slate-200 bg-white px-4 py-1.5 text-[10px] font-black text-slate-500 uppercase transition-all hover:border-blue-500 hover:text-blue-600">
                  {category.name}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-xs font-bold text-slate-300">
            カテゴリはまだありません
          </p>
        )}
      </section>

      {/* 処理中オーバーレイ */}
      {isSubmitting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-12 shadow-2xl">
            <FontAwesomeIcon
              icon={faSpinner}
              className="animate-spin text-3xl text-blue-600"
            />
            <div className="text-lg font-black text-slate-800">
              ラベルを発行中...
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;
