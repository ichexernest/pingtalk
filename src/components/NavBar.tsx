"use client";

import Link from "next/link";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";
import { useSocketStore } from "@/stores/socketStore";
import { useChatStore } from "@/stores/chatStore";
import ConfirmDialog from "./ConfirmDialog";

interface NavBarProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  showLeaveButton?: boolean;
  backHref?: string;
  showLogo?: boolean; // 是否顯示可點擊的 Logo（在 Lobby 和 Chat 頁面）
  topicText?: string; // 在 Chat 頁面顯示的主題文本
  onLeaveClick?: () => void; // Chat 頁面的 Leave 回調
}

export default function NavBar({
  title = "PingTalk",
  subtitle,
  showBackButton = false,
  showLeaveButton = false,
  backHref = "/lobby",
  showLogo = false,
  topicText,
  onLeaveClick,
}: NavBarProps) {
  const router = useRouter();
  const { theme, toggleTheme, mounted } = useTheme();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // 使用 selector 避免不必要的重渲染 (rerender-defer-reads)
  const socket = useSocketStore((state) => state.socket);
  const myTopicHasGuest = useSocketStore((state) => state.myTopicHasGuest);
  const setMyTopicHasGuest = useSocketStore((state) => state.setMyTopicHasGuest);


  // Memoize handlers to prevent unnecessary re-renders (rerender-memo)
  const handleConfirmLeave = useCallback(() => {
    setShowConfirmDialog(false);
    router.push(backHref);
  }, [router, backHref]);

  const handleCloseDialog = useCallback(() => {
    setShowConfirmDialog(false);
  }, []);

  const handleOpenDialog = useCallback(() => {
    setShowConfirmDialog(true);
  }, []);

  const handleLogoClick = useCallback(() => {
    if (socket) {
      const pendingChannel = useChatStore.getState().pendingChannel;

      if (!pendingChannel) {
        console.warn('⚠️  沒有 pending channel');
        return;
      }

      console.log('👆 點擊 Logo，進入新的 ChatRoom:', pendingChannel);

      // 進入新的 ChatRoom（host 點 Logo 時 guest 已在等，直接 active）
      useChatStore.getState().enterChatRoom({
        roomId: pendingChannel.channelId,
        partner: pendingChannel.partner,
        topicText: pendingChannel.topicText,
      }, 'active');

      socket.emit('click-my-logo');
      setMyTopicHasGuest(false); // 點擊後恢復單色
      router.push('/chat');
    }
  }, [socket, setMyTopicHasGuest, router]);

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
          {showLeaveButton && onLeaveClick && (
            <button
              onClick={onLeaveClick}
              className="w-8 h-8 rounded-full hover:bg-[var(--interactive-hover)] flex items-center justify-center transition-colors"
              aria-label="Leave chat"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-6 h-6 text-[var(--text-secondary)]"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
            </button>
          )}
        </div>

        {/* 中間標題區 - 絕對置中 */}
        <div className="flex flex-col items-center justify-center">
          {showLogo ? (
            // Logo 模式（Lobby 和 Chat）
            <button
              onClick={handleLogoClick}
              className="flex flex-col items-center justify-center cursor-pointer group"
            >
              <div
                className={`font-leckerli text-2xl font-bold transition-all duration-300 ${
                  myTopicHasGuest
                    ? "green-gradient-text animate-green-slide"
                    : "text-[var(--text-primary)]"
                }`}
              >
                PingTalk
              </div>
            </button>
          ) : (
            // 標題模式（Home）
            <>
              <h2 className="font-inria font-bold text-[var(--text-primary)]">{title}</h2>
              {subtitle && <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>}
            </>
          )}
        </div>

        {/* 右側主題切換按鈕 */}
        <div className="absolute right-0">
          {mounted && (
            <button
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full hover:bg-[var(--interactive-hover)] flex items-center justify-center transition-colors"
              aria-label="切換主題"
            >
              {theme === "light" ? (
                // Moon icon
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                // Sun icon
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Notice Bubble - 顯示在 Logo 下方，任何頁面皆有效 */}
      {showLogo && myTopicHasGuest && (
        <div className="relative flex justify-center h-0">
          <div className="absolute top-4 z-20 animate-bounce">
            <div className="relative bg-[#3D6F70] text-white px-6 py-3 rounded-full shadow-lg">
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-l-transparent border-r-transparent border-b-[#3D6F70]"></div>
              <p className="font-inria text-sm whitespace-nowrap">
                Someone's here. Join now.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 確認離開 Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmLeave}
      />

      <style jsx>{`
        .green-gradient-text {
          background: linear-gradient(
            90deg,
            #3B6D6F 0%,
            #0E2C2D 17%,
            #DEE6E2 24%,
            #ffffff 25%,
            #DEE6E2 26%,
            #3B6D6F 50%,
            #0E2C2D 67%,
            #3B6D6F 100%
          );
          background-size: 400% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        @keyframes green-slide {
          0% {
            background-position: 0% 0%;
          }
          100% {
            background-position: 100% 0%;
          }
        }

        .animate-green-slide {
          animation: green-slide 2.4s linear infinite;
        }
      `}</style>
    </div>
  );
}
