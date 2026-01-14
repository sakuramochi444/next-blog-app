"use client";
import type { Post } from "@/app/_types/Post";
import dayjs from "dayjs";
import { twMerge } from "tailwind-merge";
import DOMPurify from "isomorphic-dompurify";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrashAlt,
  faExternalLinkAlt,
} from "@fortawesome/free-solid-svg-icons";

type Props = {
  post: Post;
  reloadAction: () => Promise<void>;
  setIsSubmitting: (isSubmitting: boolean) => void;
};

const AdminPostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  const handleDelete = async (post: Post) => {
    if (!window.confirm(`「${post.title}」を削除しますか？`)) return;
    try {
      props.setIsSubmitting(true);
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("削除に失敗しました");
      await props.reloadAction();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "エラー発生");
    } finally {
      props.setIsSubmitting(false);
    }
  };

  return (
    <div className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-blue-300 hover:shadow-lg">
      {/* ヘッダー情報 */}
      <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-400">
        <span>{dayjs(post.createdAt).format("YYYY.MM.DD")}</span>
        <div className="flex gap-1">
          {post.categories.map((cat) => (
            <span key={cat.id} className="rounded bg-slate-100 px-2 py-0.5">
              #{cat.name}
            </span>
          ))}
        </div>
      </div>

      {/* コンテンツ本文 */}
      <div className="mb-6 flex-grow">
        <h3 className="mb-2 line-clamp-1 text-lg font-bold text-slate-800">
          {post.title}
        </h3>
        <div
          className="line-clamp-2 text-sm text-slate-500"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </div>

      {/* 操作ボタン */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <Link
          href={`/posts/${post.id}`}
          className="text-xs text-blue-500 hover:underline"
        >
          <FontAwesomeIcon icon={faExternalLinkAlt} className="mr-1" />
          表示を確認
        </Link>
        <div className="flex gap-2">
          <Link href={`/admin/posts/${post.id}`}>
            <button className="flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-slate-700">
              <FontAwesomeIcon icon={faEdit} size="sm" /> 編集
            </button>
          </Link>
          <button
            onClick={() => handleDelete(post)}
            className="flex items-center gap-1 rounded-md border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-500 transition-colors hover:bg-rose-50"
          >
            <FontAwesomeIcon icon={faTrashAlt} size="sm" /> 削除
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPostSummary;
