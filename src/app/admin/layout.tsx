"use client";

import React from "react";
import { useRouteGuard } from "@/app/_hooks/useRouteGuard";

interface Props {
  children: React.ReactNode;
}

const AdminLayout = ({ children }: Props) => {
  const { isAuthenticated } = useRouteGuard();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 管理画面共通の余白設定 */}
      <div className="mx-auto max-w-6xl px-6 py-10">{children}</div>
    </div>
  );
};

export default AdminLayout;
