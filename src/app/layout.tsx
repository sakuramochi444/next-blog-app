import type { Metadata } from "next";
import "./globals.css";

import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
config.autoAddCss = false;

import Header from "@/app/_components/Header";

export const metadata: Metadata = {
  title: "NextBlogApp",
  description: "Built to learn Next.js and modern web development.",
};

type Props = {
  children: React.ReactNode;
};

const RootLayout: React.FC<Props> = (props) => {
  const { children } = props;
  // layout.tsx の return 部分
  return (
    <html lang="ja">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <Header />
        {/* コンテンツエリアに適切な余白を持たせる */}
        <div className="min-h-[calc(100vh-73px)]">{children}</div>
        <footer className="py-10 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} Poster Board App
        </footer>
      </body>
    </html>
  );
};

export default RootLayout;
