import { useEffect, useRef } from 'react';
import { getSocket } from '@/lib/socket';

/**
 * 安全的 Socket 事件監聽 Hook
 *
 * 特性:
 * - 自動管理事件監聽器生命週期
 * - 防止重複註冊
 * - Handler 更新不觸發重新註冊
 * - 自動清理，防止記憶體洩漏
 *
 * @param event - Socket 事件名稱
 * @param handler - 事件處理函數
 * @param enabled - 是否啟用監聽（預設 true）
 */
export function useSocketEvent<T = any>(
  event: string,
  handler: (data: T) => void,
  enabled: boolean = true
) {
  const handlerRef = useRef(handler);
  const registeredRef = useRef(false);

  // 始終保持 handler 為最新版本（不觸發 effect 重新執行）
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  // 只註冊一次事件監聽器
  useEffect(() => {
    if (!enabled) return;
    if (registeredRef.current) {
      console.warn(`⚠️  事件 ${event} 已註冊，跳過重複註冊`);
      return;
    }

    const socket = getSocket();

    const eventHandler = (data: T) => {
      handlerRef.current(data);
    };

    socket.on(event, eventHandler);
    registeredRef.current = true;
    console.log(`✅ 註冊事件監聽器: ${event}`);

    return () => {
      socket.off(event, eventHandler);
      registeredRef.current = false;
      console.log(`🗑️  移除事件監聽器: ${event}`);
    };
  }, [event, enabled]);
}
