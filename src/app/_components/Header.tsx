"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFish,
  faSignOutAlt,
  faUserLock,
} from "@fortawesome/free-solid-svg-icons";
import { supabase } from "@/utils/supabase";
import { useAuth } from "@/app/_hooks/useAuth";
import { useRouter } from "next/navigation";
import { twMerge } from "tailwind-merge";

const Header: React.FC = () => {
  const router = useRouter();
  const { isLoading, session } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);

  // スクロール検知
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  return (
    <header
      className={twMerge(
        "sticky top-0 z-50 border-b border-slate-200 transition-all duration-300",
        isScrolled
          ? "bg-white/95 py-2 shadow-sm backdrop-blur-md" // スクロール時：低くなる
          : "bg-white/80 py-4 backdrop-blur-md", // 初期状態：高い
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="group flex items-center gap-2 text-xl font-black tracking-tighter uppercase"
        >
          {/* サカナに animate-swim を適用。ホバーで少し大きく */}
          <div className="rounded-lg bg-slate-900 p-2 text-white transition-transform group-hover:scale-110">
            <FontAwesomeIcon icon={faFish} className="animate-swim" />
          </div>
          <span className="transition-colors group-hover:text-blue-600">
            Blog Poster
          </span>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          {/* CSSで定義した nav-link クラスを使用 */}
          <Link href="/about" className="nav-link">
            About
          </Link>

          {!isLoading &&
            (session ? (
              <div className="flex items-center gap-6 border-l border-slate-200 pl-6">
                <Link
                  href="/admin"
                  className="nav-link flex items-center gap-1 !text-slate-700 hover:!text-blue-600"
                >
                  <FontAwesomeIcon icon={faUserLock} /> 管理
                </Link>
                <button
                  onClick={logout}
                  className="nav-link cursor-pointer !text-rose-500 hover:!text-rose-700"
                >
                  <FontAwesomeIcon icon={faSignOutAlt} /> Logout
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-slate-900 px-5 py-2 text-white transition-all hover:bg-slate-700 hover:shadow-lg active:scale-95"
              >
                Login
              </Link>
            ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
