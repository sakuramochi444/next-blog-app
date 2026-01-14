"use client";
import type { Post } from "@/app/_types/Post";
import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";

type Props = { post: Post };

const PostSummary: React.FC<Props> = ({ post }) => {
  return (
    <Link href={`/posts/${post.id}`} className="group block h-full">
      <article className="poster-card flex h-full flex-col overflow-hidden">
        {/* 画像エリア */}
        <div className="relative aspect-[4/3] w-full bg-slate-100">
          {post.coverImage?.url ? (
            <Image
              src={post.coverImage.url}
              alt={post.title}
              fill
              unoptimized // ← これを追加してテスト
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs font-bold text-slate-300">
              NO IMAGE
            </div>
          )}

          {/* カテゴリ（ポスターに貼られたシール風） */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-1">
            {post.categories.map((cat) => (
              <span
                key={cat.id}
                className="bg-slate-900/90 px-2 py-0.5 text-[10px] font-black text-white backdrop-blur-sm"
              >
                {cat.name.toUpperCase()}
              </span>
            ))}
          </div>
        </div>

        {/* テキストエリア */}
        <div className="flex flex-grow flex-col p-6">
          <time className="mb-2 font-mono text-[10px] text-slate-400">
            {dayjs(post.createdAt).format("YYYY.MM.DD")}
          </time>
          <h2 className="mb-4 text-xl leading-tight font-extrabold text-slate-800 transition-colors group-hover:text-blue-600">
            {post.title}
          </h2>
          <div
            className="line-clamp-3 text-xs leading-relaxed text-slate-500"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div className="mt-auto pt-6 text-[10px] font-black tracking-[0.2em] text-slate-300 uppercase">
            Click to read details
          </div>
        </div>
      </article>
    </Link>
  );
};

export default PostSummary;
