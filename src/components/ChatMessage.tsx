/**
 * ChatMessage Component
 * 顯示單條聊天訊息
 *
 * 遵循 Vercel 最佳實踐:
 * - rendering-hoist-jsx: 靜態樣式提升到組件外部
 * - rerender-memo: 使用 useMemo 計算衍生狀態
 */

'use client';

import { useMemo } from 'react';
import type { ChatMessage as ChatMessageType } from '@/stores/chatStore';

interface ChatMessageProps {
  message: ChatMessageType;
  isCurrentUser: boolean;
}

export default function ChatMessage({ message, isCurrentUser }: ChatMessageProps) {

  // 格式化時間戳
  const formattedTime = useMemo(() => {
    const date = new Date(message.timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }, [message.timestamp]);

  // 計算訊息氣泡樣式
  const bubbleClass = useMemo(() => {
    const baseClass = 'max-w-[70%] px-4 py-3 rounded-2xl break-words';

    if (isCurrentUser) {
      // 自己的訊息：深藍綠色背景，白色文字
      return `${baseClass} bg-[#3D6F70] text-white ml-auto`;
    }

    // 對方的訊息：淺灰色背景，深色文字
    return `${baseClass} bg-[#E5E7EB] dark:bg-[#374151] text-[var(--text-primary)]`;
  }, [isCurrentUser]);

  // 計算容器樣式
  const containerClass = useMemo(
    () => `flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'} mb-4`,
    [isCurrentUser]
  );

  return (
    <div className={containerClass}>

      {/* 發送者名稱 (如果不是當前用戶) */}
      {!isCurrentUser && (
        <span className="text-xs font-inria text-[var(--text-muted)] mb-1 px-2">
          {message.senderUsername}
        </span>
      )}

      {/* 訊息氣泡 */}
      <div className={bubbleClass}>
        <p className="font-inria text-base whitespace-pre-wrap">
          {message.content}
        </p>
      </div>

      {/* 時間戳 */}
      <span className="text-xs font-inria text-[var(--text-muted)] mt-1 px-2">
        {formattedTime}
      </span>

    </div>
  );
}
