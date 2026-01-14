"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faSave,
  faTrash,
  faPenNib,
  faImage,
  faTags,
  faArrowLeft,
  faEye,
} from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { twMerge } from "tailwind-merge";

type RawApiCategoryResponse = {
  id: string;
  name: string;
};

type PostApiResponse = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

type SelectableCategory = {
  id: string;
  name: string;
  isSelect: boolean;
};

const Page: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCoverImageURL, setNewCoverImageURL] = useState("");
  const [checkableCategories, setCheckableCategories] = useState<
    SelectableCategory[] | null
  >(null);

  const { id } = useParams() as { id: string };
  const router = useRouter();

  // 1. カテゴリ一覧の取得
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories", {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
        const apiResBody = (await res.json()) as RawApiCategoryResponse[];
        setCheckableCategories(
          apiResBody.map((body) => ({ ...body, isSelect: false })),
        );
      } catch (error) {
        setFetchErrorMsg("カテゴリのフェッチに失敗しました。");
      }
    };
    fetchCategories();
  }, []);

  // 2. 既存記事データの取得
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts/${id}`, {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
        const apiResBody = (await res.json()) as PostApiResponse;

        setNewTitle(apiResBody.title);
        setNewContent(apiResBody.content);
        setNewCoverImageURL(apiResBody.coverImageURL);

        // カテゴリの選択状態を初期化
        if (checkableCategories) {
          const selectedIds = new Set(
            apiResBody.categories.map((c) => c.category.id),
          );
          setCheckableCategories(
            checkableCategories.map((cat) => ({
              ...cat,
              isSelect: selectedIds.has(cat.id),
            })),
          );
          setIsInitialized(true);
        }
      } catch (error) {
        setFetchErrorMsg("記事の取得に失敗しました。");
      }
    };

    if (checkableCategories && !isInitialized) {
      fetchPost();
    }
  }, [id, checkableCategories, isInitialized]);

  const switchCategoryState = (categoryId: string) => {
    if (!checkableCategories) return;
    setCheckableCategories(
      checkableCategories.map((c) =>
        c.id === categoryId ? { ...c, isSelect: !c.isSelect } : c,
      ),
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const requestBody = {
        title: newTitle,
        content: newContent,
        coverImageURL: newCoverImageURL,
        categoryIds:
          checkableCategories?.filter((c) => c.isSelect).map((c) => c.id) || [],
      };
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      if (!res.ok) throw new Error("更新に失敗しました");
      router.push(`/posts/${id}`);
    } catch (error) {
      window.alert("更新に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("このポスターを本当に剥がします（削除します）か？"))
      return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("削除に失敗しました");
      router.push("/admin/posts");
    } catch (error) {
      window.alert("削除に失敗しました。");
      setIsSubmitting(false);
    }
  };

  if (fetchErrorMsg)
    return <div className="p-10 font-bold text-rose-500">{fetchErrorMsg}</div>;

  if (!isInitialized) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-slate-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading Poster Data...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl pb-20">
      <div className="mb-8">
        <Link
          href="/admin/posts"
          className="group text-sm font-bold text-slate-400 hover:text-slate-800"
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="mr-2 transition-transform group-hover:-translate-x-1"
          />
          BACK TO POSTS
        </Link>
      </div>

      <header className="mb-10">
        <h1 className="text-3xl font-black tracking-tighter text-slate-900">
          EDIT <span className="text-blue-600">POSTER</span>
        </h1>
      </header>

      <form
        onSubmit={handleSubmit}
        className={twMerge(
          "space-y-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-12",
          isSubmitting && "pointer-events-none opacity-50",
        )}
      >
        {/* タイトル */}
        <div className="space-y-2">
          <label className="admin-label">
            <FontAwesomeIcon icon={faPenNib} className="text-blue-500" />{" "}
            タイトル
          </label>
          <input
            type="text"
            className="admin-input text-lg font-bold"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
          />
        </div>

        {/* カバー画像 & プレビュー */}
        <div className="space-y-2">
          <label className="admin-label">
            <FontAwesomeIcon icon={faImage} className="text-blue-500" />{" "}
            カバーイメージ (URL)
          </label>
          <input
            type="url"
            className="admin-input font-mono text-xs text-slate-500"
            value={newCoverImageURL}
            onChange={(e) => setNewCoverImageURL(e.target.value)}
            required
          />
          {newCoverImageURL && (
            <div className="relative mt-4 aspect-video overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
              <img
                src={newCoverImageURL}
                alt="Preview"
                className="h-full w-full object-cover"
              />
              <div className="absolute top-2 left-2 rounded bg-black/50 px-2 py-1 text-[10px] text-white backdrop-blur">
                <FontAwesomeIcon icon={faEye} className="mr-1" /> CURRENT
                PREVIEW
              </div>
            </div>
          )}
        </div>

        {/* 本文 */}
        <div className="space-y-2">
          <label className="admin-label">
            <FontAwesomeIcon icon={faPenNib} className="text-blue-500" /> 本文
          </label>
          <textarea
            className="admin-input min-h-[300px] leading-relaxed"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            required
          />
        </div>

        {/* カテゴリ（タグ形式） */}
        <div className="space-y-2">
          <label className="admin-label">
            <FontAwesomeIcon icon={faTags} className="text-blue-500" />{" "}
            カテゴリ選択
          </label>
          <div className="flex flex-wrap gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
            {checkableCategories?.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => switchCategoryState(c.id)}
                className={twMerge(
                  "rounded-full border-2 px-4 py-2 text-[10px] font-black uppercase transition-all",
                  c.isSelect
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-400 hover:border-slate-300",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* アクションボタン */}
        <div className="flex flex-col gap-4 border-t border-slate-100 pt-8 md:flex-row md:items-center md:justify-between">
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-6 py-3 text-sm font-black text-rose-500 transition-all hover:bg-rose-50 active:scale-95"
          >
            <FontAwesomeIcon icon={faTrash} /> 剥がす（削除）
          </button>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-10 py-3 text-sm font-black text-white shadow-xl shadow-blue-100 transition-all hover:bg-blue-700 hover:shadow-blue-200 active:scale-95"
          >
            <FontAwesomeIcon icon={faSave} /> 更新を保存する
          </button>
        </div>
      </form>

      {/* 処理中オーバーレイ */}
      {isSubmitting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-12 shadow-2xl">
            <FontAwesomeIcon
              icon={faSpinner}
              className="animate-spin text-3xl text-blue-600"
            />
            <div className="text-lg font-black text-slate-800">
              ポスターを更新中...
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;
