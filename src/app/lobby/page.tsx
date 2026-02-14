'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import NavBar from "@/components/NavBar";
import TopicCard from "@/components/TopicCard";
import { useSocketEvent } from '@/hooks/useSocketEvent';
import { useSocketStore, selectIsConnected, selectCurrentUser } from '@/stores/socketStore';
import {
  useLobbyStore,
  selectTopics,
} from '@/stores/lobbyStore';
import { useChatStore } from '@/stores/chatStore';
import { getSocket } from '@/lib/socket';

export default function LobbyPage() {
  const router = useRouter();
  const isConnected = useSocketStore(selectIsConnected);
  const currentUser = useSocketStore(selectCurrentUser);
  const topics = useLobbyStore(selectTopics);
  const setTopics = useLobbyStore((state) => state.setTopics);

  const enterChatRoom = useChatStore((state) => state.enterChatRoom);

  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState('');

  // 如果沒有用戶信息，重定向到首頁
  useEffect(() => {
    if (!currentUser && !isRedirecting) {
      console.log('❌ 沒有用戶信息，重定向到首頁');
      setIsRedirecting(true);
      router.push('/');
    }
  }, [currentUser, router, isRedirecting]);

  // Note: lobby-update, guest-arrived, guest-cancelled 已由全局監聽器處理（在 src/lib/socket.ts）

  // 1. host-arrived: Host 進入聊天室（當我是 guest）
  // 由 chat/page.tsx 的 useSocketEvent 處理，此處不需要處理

  // 2. host-busy: Host 正在其他地方（加入失敗）
  useSocketEvent(
    'host-busy',
    useCallback(() => {
      console.log('📥 host-busy: 主持人忙碌中');
      setError('The host is currently busy. Please try again later.');
      setTimeout(() => setError(''), 3000);
    }, []),
    !!currentUser
  );

  // 3. topic-unavailable: 主題不可用
  useSocketEvent(
    'topic-unavailable',
    useCallback(() => {
      console.log('📥 topic-unavailable: 主題不可用');
      setError('This topic is no longer available.');
      setTimeout(() => setError(''), 3000);
    }, []),
    !!currentUser
  );

  // 4. channel-created: Channel 創建成功（Guest 收到）
  useSocketEvent<{
    channelId: string;
    hostId: string;
    hostTopic: string;
  }>(
    'channel-created',
    useCallback((data) => {
      console.log('📥 channel-created:', data);
      // 更新 currentChatRoom 的 roomId（之前是空的）
      const currentRoom = useChatStore.getState().currentChatRoom;
      if (currentRoom) {
        useChatStore.setState({
          currentChatRoom: {
            ...currentRoom,
            roomId: data.channelId,
          },
        });
      }
    }, []),
    !!currentUser
  );

  // 加入主題
  const handleJoinTopic = useCallback((topicOwnerId: string) => {
    const socket = getSocket();
    const targetTopic = topics.find(t => t.id === topicOwnerId);

    console.log('📤 join-topic:', { topicOwnerId });

    socket.emit('join-topic', { topicOwnerId });

    // 創建並進入新的 ChatRoom
    if (targetTopic && currentUser) {
      enterChatRoom({
        roomId: '', // 暫時空的，會在 channel-created 事件中更新
        partner: {
          id: topicOwnerId,
          topic: targetTopic.topic,
        },
        topicText: targetTopic.topic,
      });
      router.push('/chat?waiting=true');
    }
  }, [topics, currentUser, enterChatRoom, router]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] transition-colors flex items-center justify-center">
        <p className="font-inria text-[var(--text-secondary)]">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[var(--bg-primary)] transition-colors flex flex-col">
      <NavBar
        showLogo={true}
        showBackButton={true}
        backHref="/"
      />

      <div className="container mx-auto flex flex-col items-center overflow-auto flex-1">

        {/* Error Message */}
        {error && (
          <div className="w-full max-w-2xl mb-4 px-4">
            <div className="p-3 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-700 rounded-lg">
              <p className="text-sm font-inria text-red-700 dark:text-red-300">{error}</p>
            </div>
          </div>
        )}

        {/* Topic List - 白底 + 底線設計 */}
        <div className="w-full max-w-2xl">
          {topics.filter(t => t.id !== currentUser.id).length === 0 ? (
            <div className="p-6 text-center">
              <p className="font-inria text-[var(--text-muted)]">
                Waiting for other topics...
              </p>
            </div>
          ) : (
            topics
              .filter(t => t.id !== currentUser.id)  // 過濾掉自己的 topic
              .map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  isCurrentUser={false}  // 已過濾掉自己，所以一定是 false
                  onJoinTopic={handleJoinTopic}
                />
              ))
          )}
        </div>

      </div>
    </div>
  );
}
