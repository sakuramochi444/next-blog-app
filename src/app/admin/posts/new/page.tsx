"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faPenNib,
  faImage,
  faTags,
  faArrowLeft,
  faCloudUploadAlt,
} from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import Image from "next/image"; // Imageコンポーネントをインポート
import { twMerge } from "tailwind-merge";
import { supabase } from "@/utils/supabase"; // パスが異なる場合は修正してください

type CategoryApiResponse = {
  id: string;
  name: string;
};

type SelectableCategory = {
  id: string;
  name: string;
  isSelect: boolean;
};

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCoverImageURL, setNewCoverImageURL] = useState("");
  const [checkableCategories, setCheckableCategories] = useState<
    SelectableCategory[] | null
  >(null);

  const router = useRouter();

  // カテゴリ情報の取得
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/categories", {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
        const apiResBody = (await res.json()) as CategoryApiResponse[];
        setCheckableCategories(
          apiResBody.map((body) => ({ ...body, isSelect: false })),
        );
      } catch (error) {
        console.error("カテゴリの取得に失敗しました。");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // Supabaseへの画像アップロード処理
  const uploadImage = async (file: File) => {
    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()}-${Date.now()}.${fileExt}`;
      const filePath = `post-covers/${fileName}`;

      // バケット名 'post-images' へアップロード
      const { error: uploadError } = await supabase.storage
        .from("post-images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // アップロードした画像の公開URLを取得
      const { data } = supabase.storage
        .from("post-images")
        .getPublicUrl(filePath);

      setNewCoverImageURL(data.publicUrl);
    } catch (error) {
      console.error(error);
      window.alert(
        "画像のアップロードに失敗しました。ポリシー等を確認してください。",
      );
    } finally {
      setIsUploading(false);
      setIsDragging(false);
    }
  };

  // ドラッグ＆ドロップハンドラ
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      uploadImage(file);
    }
  };

  const switchCategoryState = (categoryId: string) => {
    if (!checkableCategories) return;
    setCheckableCategories(
      checkableCategories.map((c) =>
        c.id === categoryId ? { ...c, isSelect: !c.isSelect } : c,
      ),
    );
  };

  // フォーム送信処理
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newCoverImageURL) {
      window.alert("カバーイメージをアップロードしてください。");
      return;
    }
    setIsSubmitting(true);
    try {
      const requestBody = {
        title: newTitle,
        content: newContent,
        coverImageURL: newCoverImageURL,
        categoryIds:
          checkableCategories?.filter((c) => c.isSelect).map((c) => c.id) || [],
      };
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      if (!res.ok) throw new Error("送信に失敗しました");
      const postResponse = await res.json();
      router.push(`/posts/${postResponse.id}`);
    } catch (error) {
      window.alert("投稿に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-slate-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Preparing Form...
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
        <h1 className="flex items-center gap-3 text-3xl font-black tracking-tighter text-slate-900">
          <FontAwesomeIcon icon={faPlus} className="text-blue-600" />
          CREATE NEW POSTER
        </h1>
      </header>

      <form
        onSubmit={handleSubmit}
        className={twMerge(
          "space-y-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-12",
          (isSubmitting || isUploading) && "pointer-events-none opacity-50",
        )}
      >
        {/* タイトル入力 */}
        <div className="space-y-2">
          <label className="admin-label font-bold text-slate-700">
            <FontAwesomeIcon icon={faPenNib} className="mr-2 text-blue-500" />
            タイトル
          </label>
          <input
            type="text"
            className="w-full rounded-xl border-slate-200 bg-slate-50 p-4 text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="ポスターの題名"
            required
          />
        </div>

        {/* カバー画像アップロードエリア */}
        <div className="space-y-2">
          <label className="admin-label font-bold text-slate-700">
            <FontAwesomeIcon icon={faImage} className="mr-2 text-blue-500" />
            カバーイメージ
          </label>
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => document.getElementById("fileInput")?.click()}
            className={twMerge(
              "relative flex min-h-[240px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed transition-all duration-300",
              isDragging
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-white",
              newCoverImageURL && "overflow-hidden border-none p-0 shadow-lg",
            )}
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-3 text-blue-500">
                <FontAwesomeIcon
                  icon={faSpinner}
                  className="animate-spin text-4xl"
                />
                <span className="text-xs font-black tracking-widest uppercase">
                  Uploading...
                </span>
              </div>
            ) : newCoverImageURL ? (
              <div className="group relative aspect-video w-full">
                {/* <img>の代わりに<Image />を使用し、最適化と警告回避を行う */}
                <Image
                  src={newCoverImageURL}
                  alt="Preview"
                  fill
                  className="object-cover"
                  // sizesを追加：スマホでは横幅いっぱい、PC（768px以上）では最大800px程度と伝える
                  sizes="(max-width: 768px) 100vw, 800px"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="rounded-full border-2 border-white px-4 py-2 text-sm font-bold text-white">
                    画像を入れ替える
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 text-slate-400">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                  <FontAwesomeIcon
                    icon={faCloudUploadAlt}
                    className="text-3xl text-blue-500"
                  />
                </div>
                <div className="text-center">
                  <p className="text-sm font-black text-slate-700">
                    画像をここにドロップ
                  </p>
                  <p className="mt-1 text-[10px] tracking-widest text-slate-400 uppercase">
                    またはクリックして選択
                  </p>
                </div>
              </div>
            )}
            <input
              id="fileInput"
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) =>
                e.target.files?.[0] && uploadImage(e.target.files[0])
              }
            />
          </div>
        </div>

        {/* 本文入力 */}
        <div className="space-y-2">
          <label className="admin-label font-bold text-slate-700">
            <FontAwesomeIcon icon={faPenNib} className="mr-2 text-blue-500" />
            本文
          </label>
          <textarea
            className="min-h-[250px] w-full rounded-xl border-slate-200 bg-slate-50 p-4 leading-relaxed outline-none focus:ring-2 focus:ring-blue-500"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="ここにメッセージを記入してください..."
            required
          />
        </div>

        {/* カテゴリ選択 */}
        <div className="space-y-2">
          <label className="admin-label font-bold text-slate-700">
            <FontAwesomeIcon icon={faTags} className="mr-2 text-blue-500" />
            カテゴリ選択
          </label>
          <div className="flex flex-wrap gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
            {checkableCategories && checkableCategories.length > 0 ? (
              checkableCategories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => switchCategoryState(c.id)}
                  className={twMerge(
                    "rounded-full border-2 px-4 py-2 text-xs font-black transition-all",
                    c.isSelect
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-400 hover:border-slate-300",
                  )}
                >
                  {c.name.toUpperCase()}
                </button>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">
                カテゴリが設定されていません
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="w-full rounded-2xl bg-blue-600 py-4 text-sm font-black text-white shadow-xl shadow-blue-100 transition-all hover:bg-blue-700 hover:shadow-blue-200 active:scale-95 disabled:bg-slate-300"
          >
            {isSubmitting ? (
              <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
            ) : (
              "POSTERを掲示する"
            )}
          </button>
        </div>
      </form>

      {/* 送信中オーバーレイ */}
      {isSubmitting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-12 shadow-2xl">
            <FontAwesomeIcon
              icon={faSpinner}
              className="animate-spin text-3xl text-blue-600"
            />
            <div className="text-lg font-black text-slate-800">
              ポスターを貼っています...
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;
