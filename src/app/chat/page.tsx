'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NavBar from "@/components/NavBar";
import ChatMessage from "@/components/ChatMessage";
import LeaveConfirmDialog from "@/components/LeaveConfirmDialog";
import { useSocketEvent } from '@/hooks/useSocketEvent';
import { useSocketStore, selectCurrentUser } from '@/stores/socketStore';
import {
  useChatStore,
  selectCurrentChatRoom,
  selectChatRoomMessages,
  selectChatRoomStatus,
  selectChatRoomPartner,
  selectChatRoomStatusMessages,
} from '@/stores/chatStore';
import { getSocket } from '@/lib/socket';

export default function ChatPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentUser = useSocketStore(selectCurrentUser);

  const currentChatRoom = useChatStore(selectCurrentChatRoom);
  const messages = useChatStore(selectChatRoomMessages);
  const chatRoomStatus = useChatStore(selectChatRoomStatus);
  const partner = useChatStore(selectChatRoomPartner);

  const statusMessages = useChatStore(selectChatRoomStatusMessages);
  const addMessage = useChatStore((state) => state.addMessage);
  const addStatusMessage = useChatStore((state) => state.addStatusMessage);
  const setChatRoomStatus = useChatStore((state) => state.setChatRoomStatus);
  const leaveChatRoom = useChatStore((state) => state.leaveChatRoom);

  // 從 currentChatRoom 中提取需要的值
  const channelId = currentChatRoom?.roomId ?? null;
  const topicText = currentChatRoom?.topicText ?? null;

  const [inputValue, setInputValue] = useState('');
  const [isLeaving, setIsLeaving] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 檢查是否為等待狀態（從 URL 參數）
  const isWaiting = searchParams.get('waiting') === 'true';

  // 自動滾動到最新訊息
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 如果沒有用戶信息，重定向
  useEffect(() => {
    if (!currentUser) {
      console.log('❌ 缺少用戶信息，重定向到首頁');
      router.push('/');
    }
  }, [currentUser, router]);

  // 監聽 chatRoomStatus 變化並添加狀態訊息
  useEffect(() => {
    if (!chatRoomStatus) return;

    let statusText = '';
    if (chatRoomStatus === 'waiting') {
      statusText = 'Waiting for connection...';
    } else if (chatRoomStatus === 'active') {
      statusText = 'Connect success!';
    } else if (chatRoomStatus === 'ended') {
      statusText = 'Partner has left the chat';
    }

    if (statusText) {
      addStatusMessage(statusText);
    }
  }, [chatRoomStatus, addStatusMessage]);

  // 處理頁面重新整理或關閉 (beforeunload)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // 顯示瀏覽器原生確認對話框
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // 處理瀏覽器返回按鈕 (popstate)
  useEffect(() => {
    // 添加一個 history entry，讓返回時可以攔截
    window.history.pushState(null, '', window.location.href);

    const handlePopState = (e: PopStateEvent) => {
      // 阻止默認返回行為
      window.history.pushState(null, '', window.location.href);
      // 顯示離開確認對話框
      setShowLeaveDialog(true);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // 使用安全的 Socket 事件監聽
  useSocketEvent<{ senderId: string; content: string; timestamp: number }>(
    'new-message',
    useCallback((data) => {
      console.log('📥 new-message:', data);
      // 忽略自己發送的訊息（已經在本地添加過了）
      if (data.senderId === currentUser?.id) {
        console.log('⏭️  忽略自己的訊息（已在本地添加）');
        return;
      }
      addMessage({
        id: `${data.senderId}-${data.timestamp}`,
        senderId: data.senderId,
        content: data.content,
        timestamp: data.timestamp,
      });
    }, [currentUser?.id, addMessage]),
    !!currentUser
  );

  // host-arrived: 由 src/lib/socket.ts 全局監聽處理，不在此重複處理

  // 聊天結束事件（對方離開或 channel 被銷毀）
  useSocketEvent(
    'chat-ended',
    useCallback(() => {
      console.log('📥 chat-ended: 對方已離開聊天');

      // 只更新狀態為 ended，不清理記錄，不跳轉
      setChatRoomStatus('ended');
    }, [setChatRoomStatus]),
    !!currentUser
  );

  // 發送訊息
  const handleSendMessage = useCallback(() => {
    if (!inputValue.trim() || chatRoomStatus !== 'active' || !channelId) return;

    const socket = getSocket();
    const content = inputValue.trim();

    console.log('📤 send-message:', { channelId, content });

    socket.emit('send-message', {
      channelId,
      content,
    });

    // 立即添加到本地訊息列表
    if (currentUser) {
      addMessage({
        id: `${currentUser.id}-${Date.now()}`,
        senderId: currentUser.id,
        content,
        timestamp: Date.now(),
      });
    }

    setInputValue('');
  }, [inputValue, chatRoomStatus, channelId, currentUser, addMessage]);

  // Enter 鍵發送
  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  // 點擊 Leave 按鈕 - 顯示確認對話框
  const handleLeaveClick = useCallback(() => {
    setShowLeaveDialog(true);
  }, []);

  // 取消離開
  const handleCancelLeave = useCallback(() => {
    setShowLeaveDialog(false);
  }, []);

  // 確認離開
  const handleConfirmLeave = useCallback(() => {
    if (isLeaving) return;

    setIsLeaving(true);
    setShowLeaveDialog(false);
    const socket = getSocket();

    console.log('🚪 準備離開聊天室', { chatRoomStatus, channelId });

    // 如果在 waiting 狀態，發送 cancel-waiting
    if (chatRoomStatus === 'waiting') {
      console.log('📤 cancel-waiting');
      socket.emit('cancel-waiting');
    } else if (chatRoomStatus === 'active' && channelId) {
      console.log('📤 leave-chat');
      socket.emit('leave-chat');
    }

    // 只清空本地 UI 狀態（statusMessages 已在 chatStore 中，由 enterChatRoom 清空）
    setInputValue('');

    // 延遲跳轉，確保清理完成
    setTimeout(() => {
      router.push('/lobby');
    }, 100);
  }, [isLeaving, chatRoomStatus, channelId, router]);

  const isInputDisabled = chatRoomStatus !== 'active';

  if (!currentUser) {
    return (
      <div className="h-screen bg-[var(--bg-secondary)] flex items-center justify-center">
        <p className="font-inria text-[var(--text-secondary)]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[var(--bg-secondary)] flex flex-col">
      {/* Header - 固定在頂部 */}
      <NavBar
        showLogo={true}
        showLeaveButton={true}
        onLeaveClick={handleLeaveClick}
      />

      {/* Chat Messages - 可滾動區域 */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {/* Topic - 在聊天區頂部 */}
        {topicText && (
          <div className="text-center mb-6">
            <p className="font-inria text-sm text-[var(--text-primary)]">
              {topicText}
            </p>
          </div>
        )}

        {/* 混合顯示狀態訊息和聊天訊息 */}
        {(() => {
          // 合併狀態訊息和聊天訊息，按時間排序
          const allItems = [
            ...statusMessages.map(s => ({ ...s, type: 'status' as const })),
            ...messages.map(m => ({ ...m, type: 'message' as const }))
          ].sort((a, b) => a.timestamp - b.timestamp);

          if (allItems.length === 0) {
            return (
              <div className="flex items-center justify-center h-full">
                <p className="font-inria text-[var(--text-muted)] text-center text-xs">
                  No messages yet. Start the conversation!
                </p>
              </div>
            );
          }

          return (
            <>
              {allItems.map((item) => {
                if (item.type === 'status') {
                  return (
                    <div key={item.id} className="text-center mb-4">
                      <p className="font-inria text-xs text-[var(--text-muted)]">
                        {item.text}
                      </p>
                    </div>
                  );
                } else {
                  return (
                    <ChatMessage
                      key={item.id}
                      message={item}
                      isCurrentUser={item.senderId === currentUser.id}
                    />
                  );
                }
              })}
              <div ref={messagesEndRef} />
            </>
          );
        })()}
      </div>

      {/* Input Area - 固定在底部 */}
      <div className="sticky bottom-0 backdrop-blur-lg bg-[var(--bg-primary)]/80 border-t border-[var(--border)]/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder={
              chatRoomStatus === 'waiting'
                ? 'Waiting for connection...'
                : chatRoomStatus === 'ended'
                ? 'Partner has left'
                : chatRoomStatus === 'active'
                ? 'Type a message...'
                : 'Chat ended'
            }
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isInputDisabled}
            className="flex-1 px-4 py-3 rounded-full bg-[var(--input-bg)] text-[var(--text-primary)] placeholder:text-[var(--input-placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] font-inria disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isInputDisabled}
            className="w-10 h-10 rounded-full bg-[var(--primary-dark)] text-white flex items-center justify-center transition-colors hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Leave Confirmation Dialog */}
      <LeaveConfirmDialog
        isOpen={showLeaveDialog}
        onCancel={handleCancelLeave}
        onConfirm={handleConfirmLeave}
      />
    </div>
  );
}
