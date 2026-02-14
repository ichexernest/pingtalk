/**
 * Socket Context Provider
 * 初始化 Socket 連接並更新 Zustand Store
 *
 * 遵循 Vercel 最佳實踐:
 * - client-event-listeners: 正確清理所有事件監聽器
 * - rerender-memo: 避免不必要的重渲染
 */

'use client';

import { useEffect } from 'react';
import { useSocketStore } from '@/stores/socketStore';
import { getSocket } from '@/lib/socket';

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { setSocket, setConnected } = useSocketStore();

  useEffect(() => {
    // 獲取 Socket 實例
    const socket = getSocket();
    setSocket(socket);

    // 監聽連線事件
    const handleConnect = () => {
      console.log('✅ Socket 連線成功:', socket.id);
      setConnected(true);
    };

    const handleDisconnect = (reason: string) => {
      console.log('❌ Socket 已斷線:', reason);
      setConnected(false);
    };

    const handleConnectError = (error: Error) => {
      console.error('🔥 Socket 連線錯誤:', error.message);
      setConnected(false);
    };

    // 註冊事件監聽器
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);

    // 清理函數 - 移除所有監聽器（client-event-listeners）
    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
    };
  }, [setSocket, setConnected]);

  return <>{children}</>;
}
