"use client";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faKey,
  faSpinner,
  faUserShield,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";
import ValidationAlert from "../_components/ValidationAlert";
import { supabase } from "@/utils/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

const Page: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loginError, setLoginError] = useState("");

  const router = useRouter();

  const updateEmailField = (value: string) => {
    setEmail(value);
    if (value.length > 0 && !value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setEmailError("メールアドレスの形式で入力してください。");
      return;
    }
    setEmailError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLoginError("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setLoginError(`ログインIDまたはパスワードが違います。`);
        return;
      }
      router.replace("/admin");
    } catch (error) {
      setLoginError("ログイン処理中に予期せぬエラーが発生しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-wall flex min-h-screen flex-col items-center justify-center px-6">
      {/* 掲示板へ戻る */}
      <Link
        href="/"
        className="group mb-8 text-sm font-bold text-slate-400 transition-colors hover:text-slate-800"
      >
        <FontAwesomeIcon
          icon={faArrowLeft}
          className="mr-2 transition-transform group-hover:-translate-x-1"
        />
        BACK TO BOARD
      </Link>

      <div className="relative w-full max-w-md">
        {/* マスキングテープ装飾 */}
        <div className="tape-decoration h-8 w-32"></div>

        {/* ログインカード（ポスター風） */}
        <div className="poster-card rounded-3xl p-8 md:p-12">
          <header className="mb-10 text-center">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <FontAwesomeIcon icon={faUserShield} size="xl" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">
              Admin Login
            </h1>
            <p className="mt-2 text-xs font-bold tracking-widest text-slate-400 uppercase">
              Authorized Personnel Only
            </p>
          </header>

          <ValidationAlert msg={loginError} />

          <form
            onSubmit={handleSubmit}
            className={twMerge(
              "mt-6 space-y-6",
              isSubmitting && "pointer-events-none opacity-50",
            )}
          >
            {/* メールアドレス */}
            <div className="space-y-2">
              <label htmlFor="email" className="admin-label">
                <FontAwesomeIcon icon={faEnvelope} className="text-blue-500" />
                Email
              </label>
              <input
                type="email"
                id="email"
                className="admin-input"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => updateEmailField(e.target.value)}
                required
              />
              <ValidationAlert msg={emailError} />
            </div>

            {/* パスワード */}
            <div className="space-y-2">
              <label htmlFor="password" className="admin-label">
                <FontAwesomeIcon icon={faKey} className="text-blue-500" />
                Password
              </label>
              <input
                type="password"
                id="password"
                className="admin-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* 送信ボタン */}
            <button
              type="submit"
              className="mt-4 w-full rounded-2xl bg-blue-600 py-4 text-sm font-black text-white shadow-xl shadow-blue-100 transition-all hover:bg-blue-700 hover:shadow-blue-200 active:scale-95 disabled:bg-slate-300"
              disabled={
                isSubmitting ||
                emailError !== "" ||
                email.length === 0 ||
                password.length === 0
              }
            >
              {isSubmitting ? (
                <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
              ) : (
                "ログイン"
              )}
            </button>
          </form>

          {/* 装飾的なフッターテキスト */}
          <div className="mt-12 border-t border-slate-50 pt-6 text-center">
            <span className="font-mono text-[9px] font-bold tracking-[0.3em] text-slate-200 uppercase">
              Secured by Supabase Auth
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Page;
