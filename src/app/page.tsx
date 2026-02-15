'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import TopicInput from "@/components/TopicInput";
import { EXAMPLE_TOPICS } from "@/data/examples";
import { useSocketStore, selectIsConnected } from '@/stores/socketStore';
import { useLobbyStore, LobbyTopic } from '@/stores/lobbyStore';
import { connectSocket, getSocket } from '@/lib/socket';

export default function Home() {
  const router = useRouter();
  const isConnected = useSocketStore(selectIsConnected);
  const currentUser = useSocketStore((state) => state.currentUser);
  const setCurrentUser = useSocketStore((state) => state.setCurrentUser);
  const setTopics = useLobbyStore((state) => state.setTopics);
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 連接 Socket（組件加載時）
  useEffect(() => {
    if (!isConnected) {
      connectSocket();
    }
  }, [isConnected]);

  // 清理舊的 lobby 狀態（用戶返回首頁時）
  useEffect(() => {
    if (isConnected && currentUser) {
      console.log('🧹 檢測到舊用戶，發送 leave-lobby 清理');
      const socket = getSocket();
      socket.emit('leave-lobby');

      // 清理本地狀態
      setCurrentUser(null);
      setTopics([]);
    }
  }, [isConnected]); // 只在連接狀態改變時執行

  // 監聽 lobby-update 事件並跳轉（只在 loading 時監聽）
  useEffect(() => {
    if (!isLoading) return; // 只在發送 enter-lobby 後監聽

    const socket = getSocket();

    const handleLobbyUpdate = (data: { topics: Array<{ id: string; topic: string; status: string }> }) => {
      console.log('📥 收到 lobby-update，保存數據並跳轉到 Lobby', data);
      setTopics(data.topics as LobbyTopic[]);  // 保存 topics 數據
      setIsLoading(false);
      // 跳轉到 lobby 頁面
      router.push('/lobby');
    };

    const handleError = (errorMsg: string) => {
      console.error('❌ Socket 錯誤:', errorMsg);
      setError(errorMsg);
      setIsLoading(false);
    };

    socket.on('lobby-update', handleLobbyUpdate);
    socket.on('error', handleError);

    // Cleanup
    return () => {
      socket.off('lobby-update', handleLobbyUpdate);
      socket.off('error', handleError);
    };
  }, [isLoading, router]);

  const handleTopicChange = useCallback((newTopic: string) => {
    setTopic(newTopic);
    setError('');
  }, []);

  const handleStart = useCallback(() => {
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }

    if (!isConnected) {
      setError('Socket not connected. Please wait...');
      return;
    }

    setIsLoading(true);
    setError('');

    const socket = getSocket();

    // 儲存當前用戶信息到 Zustand store（簡化版）
    setCurrentUser({
      id: socket.id || '',
      topic: topic.trim(),
    });

    console.log('📤 發送 enter-lobby 事件:', { topic: topic.trim() });

    socket.emit('enter-lobby', {
      topic: topic.trim(),
    });
  }, [topic, isConnected, setCurrentUser]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] transition-colors flex flex-col">
      {/* 主容器 */}
      <div className="flex-1 container mx-auto flex flex-col items-center px-4 pt-16 pb-8">

        {/* 標題區 - 使用 Leckerli One */}
        <h1 className="font-leckerli text-5xl text-[var(--text-primary)] mb-8 text-center">
          Welcome to PingTalk
        </h1>

        {/* Topic Input Component */}
        <TopicInput maxLength={300} onTopicChange={handleTopicChange} />

        {/* Error Message */}
        {error && (
          <div className="w-full max-w-2xl mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-700 rounded-lg">
            <p className="text-sm font-inria text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Connection Status */}
        {!isConnected && (
          <div className="w-full max-w-2xl mb-4 p-3 bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-400 dark:border-yellow-700 rounded-lg">
            <p className="text-sm font-inria text-yellow-700 dark:text-yellow-300">
              Connecting to server...
            </p>
          </div>
        )}

        <p className="font-inria text-[var(--text-muted)]/60 leading-relaxed mb-4">
          You can try to chat with...
        </p>

        {EXAMPLE_TOPICS.map((item, index) => (
          <p key={index} className="font-inria text-sm text-[var(--text-muted)]/60 leading-relaxed">
            &quot;{item}&quot;
          </p>
        ))}

        {/* Start Button - 置底 */}
        <div className="mt-auto w-full flex justify-center pt-8">
          <button
            onClick={handleStart}
            disabled={isLoading || !isConnected || !topic.trim()}
            className="font-inria py-4 px-8 text-xl bg-primary-dark dark:bg-primary text-white rounded-full hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
          >
            {isLoading ? 'Entering...' : 'Start'}
          </button>
        </div>

      </div>
    </div>
  );
}
