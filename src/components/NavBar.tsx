"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "./ConfirmDialog";

interface NavBarProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  showLeaveButton?: boolean;
  backHref?: string;
}

export default function NavBar({
  title = "PingTalk",
  subtitle,
  showBackButton = false,
  showLeaveButton = false,
  backHref = "/lobby",
}: NavBarProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const initialTheme = savedTheme || systemTheme;

    setTheme(initialTheme);

    if (initialTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);

    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };
  return (
    <div className="sticky top-0 z-10 bg-[var(--bg-primary)] w-full px-6 py-4 border-b border-[var(--border)] shadow-sm">
      <div className="relative flex items-center justify-center">
        {/* 左側按鈕區 */}
        <div className="absolute left-0 flex items-center gap-3">
          {showBackButton && (
            <Link
              href={backHref}
              className="w-8 h-8 rounded-full hover:bg-[var(--interactive-hover)] flex items-center justify-center transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5 text-[var(--text-secondary)]"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </Link>
          )}
          {showLeaveButton && (
            <button
              onClick={() => setShowConfirmDialog(true)}
              className="px-4 py-2 rounded-full bg-[var(--interactive-hover)] hover:bg-[var(--interactive-active)] text-sm font-inria text-[var(--text-secondary)] transition-colors"
            >
              離開
            </button>
          )}
        </div>

        {/* 中間標題區 - 絕對置中 */}
        <div className="flex flex-col items-center justify-center">
          <h2 className="font-inria font-bold text-[var(--text-primary)]">{title}</h2>
          {subtitle && <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>}
        </div>

        {/* 右側主題切換按鈕 */}
        <div className="absolute right-0">
          {mounted && (
            <button
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full hover:bg-[var(--interactive-hover)] flex items-center justify-center transition-colors"
              aria-label="切換主題"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          )}
        </div>
      </div>

      {/* 確認離開 Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={() => {
          setShowConfirmDialog(false);
          router.push(backHref);
        }}
      />
    </div>
  );
}
