/**
 * TopicCard Component
 * 顯示大廳中的主題卡片
 *
 * 遵循 Vercel 最佳實踐:
 * - rerender-memo: 使用 useCallback 穩定函數引用
 * - rendering-hoist-jsx: 提取靜態樣式類名
 */

'use client';

import { useCallback, useMemo } from 'react';
import type { LobbyTopic } from '@/stores/lobbyStore';

// 靜態樣式類名（提升到組件外部）
const STATUS_STYLES = {
  available: 'bg-green-500',   // 🟢 綠色 - 可加入
  pending: 'bg-yellow-500',    // 🟡 黃色 - 有人等待中
  occupied: 'bg-red-500',      // 🔴 紅色 - 正在聊天
} as const;

interface TopicCardProps {
  topic: LobbyTopic;
  isCurrentUser: boolean;
  onJoinTopic: (topicOwnerId: string) => void;
}

export default function TopicCard({
  topic,
  isCurrentUser,
  onJoinTopic,
}: TopicCardProps) {

  const handleClick = useCallback(() => {
    if (!isCurrentUser && topic.status === 'available') {
      onJoinTopic(topic.id);
    }
  }, [isCurrentUser, topic.status, topic.id, onJoinTopic]);

  // 計算狀態樣式
  const statusDotClass = useMemo(
    () => `w-3 h-3 rounded-full ${STATUS_STYLES[topic.status]}`,
    [topic.status]
  );

  // 計算卡片樣式 - 白底 + 底線設計
  const cardClass = useMemo(() => {
    const baseClass = 'w-full px-4 py-4 bg-white dark:bg-[var(--bg-primary)] border-b border-gray-200/60 dark:border-[var(--border)]/60 transition-all';

    if (topic.status === 'available') {
      return `${baseClass} hover:bg-gray-50 dark:hover:bg-[var(--interactive-hover)] cursor-pointer`;
    }

    return `${baseClass} opacity-60`;
  }, [topic.status]);

  return (
    <div className={cardClass} onClick={handleClick}>
      <div className="flex items-center gap-3">
        {/* 狀態圓點 */}
        <div className={statusDotClass}></div>

        {/* 主題文字 - 超出截斷，hover 顯示全文 */}
        <p
          className="font-inria text-base text-text-primary truncate"
          title={topic.topic}
        >
          {topic.topic}
        </p>
      </div>
    </div>
  );
}
