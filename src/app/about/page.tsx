"use client";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInfoCircle, faUser } from "@fortawesome/free-solid-svg-icons";

const Page: React.FC = () => {
  return (
    <main className="bg-wall min-h-screen px-6 py-16">
      <div className="mx-auto max-w-3xl">
        {/* タイトルセクション */}
        <header className="mb-12 text-center">
          <h1 className="flex items-center justify-center gap-3 text-4xl font-black tracking-tighter text-slate-900">
            <FontAwesomeIcon icon={faInfoCircle} className="text-blue-600" />
            MY PROFILE
          </h1>
          <div className="mx-auto mt-4 h-1 w-20 bg-slate-900"></div>
        </header>

        <div className="relative">
          {/* マスキングテープ装飾 */}
          <div className="tape-decoration h-8 w-32"></div>

          {/* 自己紹介ポスター本体 */}
          <article className="poster-card overflow-hidden p-8 md:p-12">
            <div className="flex flex-col items-center md:flex-row md:items-start md:gap-12">
              {/* アバター画像エリア */}
              <div className="mb-8 flex flex-col items-center gap-4 md:mb-0">
                <div className="relative h-48 w-48 overflow-hidden rounded-full border-8 border-slate-50 bg-slate-100 shadow-inner">
                  <Image
                    src="/images/avatar.png" // パスから "public" を削除
                    alt="Avatar"
                    fill
                    sizes="192px" // h-48 (192px) に合わせたサイズ指定
                    className="object-cover"
                    // エラー時に代替画像を表示（型指定付き）
                    onError={(
                      e: React.SyntheticEvent<HTMLImageElement, Event>,
                    ) => {
                      e.currentTarget.src =
                        "https://placehold.jp/24/cccccc/ffffff/200x200.png?text=No%20Image";
                    }}
                  />
                </div>
                <div className="text-center font-mono text-xs font-bold text-slate-400">
                  @sakuramochi
                </div>
              </div>

              {/* テキストエリア */}
              <div className="flex-grow">
                <h2 className="mb-6 flex items-center gap-2 text-2xl font-black text-slate-900">
                  <FontAwesomeIcon icon={faUser} className="text-blue-500" />
                  さくらもち
                </h2>

                <div className="space-y-6 text-lg leading-relaxed text-slate-600">
                  <p>
                    こんにちは、さくらもちです。プログラミング学習を中心に、毎日の勉強記録をこの掲示板で共有しています。
                  </p>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 italic">
                    2026年は毎日勉強することを抱負に、学習日記としてこの掲示板を始めました。
                  </div>
                  <p className="text-sm">勉強内容：TOIEC、Linux、C#、情報</p>
                </div>
              </div>
            </div>

            {/* ポスター下部の装飾 */}
            <div className="mt-16 border-t border-slate-100 pt-6 text-center">
              <span className="font-mono text-[10px] font-bold tracking-[0.4em] text-slate-300 uppercase">
                Established 2026 - Poster Board Project
              </span>
            </div>
          </article>
        </div>
      </div>
    </main>
  );
};

export default Page;
