"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faEdit,
  faTrash,
  faArrowLeft,
  faSpinner,
  faExternalLinkAlt,
  faTags, // カテゴリ用のアイコンを追加
} from "@fortawesome/free-solid-svg-icons";
import type { Post } from "@/app/_types/Post";

const AdminPostsPage: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/posts", { cache: "no-store" });
      if (!res.ok) throw new Error("取得に失敗しました");
      const data = await res.json();
      setPosts(data);
    } catch (error) {
      console.error(error);
      alert("記事の読み込みに失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`「${title}」を削除してもよろしいですか？`)) return;

    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("削除に失敗しました");
      setPosts(posts.filter((p) => p.id !== id));
    } catch (error) {
      alert("削除できませんでした");
    }
  };

  return (
    <main className="min-h-screen py-8">
      {/* 上部ナビゲーション */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm transition-all hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            記事管理
          </h1>
        </div>

        {/* ボタングループ */}
        <div className="flex flex-wrap gap-3">
          {/* カテゴリ管理ボタンを追加 */}
          <Link
            href="/admin/categories"
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <FontAwesomeIcon icon={faTags} className="text-slate-400" />
            カテゴリ管理
          </Link>

          <Link
            href="/admin/posts/new"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700"
          >
            <FontAwesomeIcon icon={faPlus} />
            新規作成
          </Link>
        </div>
      </div>

      {/* 記事一覧テーブル */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase dark:bg-slate-700/50 dark:text-slate-400">
            <tr>
              <th className="px-6 py-4 font-bold">タイトル</th>
              <th className="px-6 py-4 font-bold">作成日</th>
              <th className="px-6 py-4 text-right font-bold">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {isLoading ? (
              <tr>
                <td colSpan={3} className="py-20 text-center text-slate-400">
                  <FontAwesomeIcon
                    icon={faSpinner}
                    className="animate-spin text-2xl"
                  />
                </td>
              </tr>
            ) : posts.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-20 text-center text-slate-400">
                  記事がありません。
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr
                  key={post.id}
                  className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-700/30"
                >
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">
                    <div className="flex flex-col">
                      {post.title}
                      <Link
                        href={`/posts/${post.id}`}
                        target="_blank"
                        className="mt-1 text-xs text-blue-500 hover:underline"
                      >
                        <FontAwesomeIcon
                          icon={faExternalLinkAlt}
                          className="mr-1"
                        />
                        サイトで確認
                      </Link>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Intl.DateTimeFormat("ja-JP").format(
                      new Date(post.createdAt),
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/posts/${post.id}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-700"
                        title="編集"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id, post.title)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-100 text-rose-500 transition-colors hover:bg-rose-50 dark:border-rose-900/30 dark:hover:bg-rose-900/20"
                        title="削除"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

export default AdminPostsPage;
