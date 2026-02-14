/**
 * Socket.IO Client 工具函數
 * 負責創建和管理 Socket 連接
 */

import { io, Socket } from 'socket.io-client';
import { useLobbyStore } from '@/stores/lobbyStore';
import { useSocketStore } from '@/stores/socketStore';
import { useChatStore } from '@/stores/chatStore';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

let socket: Socket | null = null;
let globalListenersRegistered = false;

/**
 * 獲取 Socket 實例（單例模式）
 * 如果不存在則創建新的 Socket
 */
export function getSocket(): Socket {
  if (!socket) {
    console.log(`🔌 創建 Socket 連接: ${SOCKET_URL}`);

    socket = io(SOCKET_URL, {
      // 不自動連接，由應用控制連接時機
      autoConnect: false,

      // 重連配置
      reconnection: true,
      reconnectionDelay: 500,         // 縮短初始重連延遲
      reconnectionDelayMax: 3000,     // 降低最大延遲
      reconnectionAttempts: 10,       // 增加重連次數

      // 超時配置
      timeout: 10000,                 // 縮短超時時間

      // 傳輸方式（優先 WebSocket）
      transports: ['websocket', 'polling'],

      // 強制使用新連接（避免舊連線干擾）
      forceNew: false,

      // 啟用多路復用
      multiplex: true,
    });

    // 監聽連接事件
    socket.on('connect', () => {
      console.log('✅ Socket 已連接:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket 已斷線:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('🔥 Socket 連接錯誤:', error.message);
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log(`🔄 Socket 重連成功 (第 ${attemptNumber} 次嘗試)`);
    });

    socket.on('reconnect_failed', () => {
      console.error('💀 Socket 重連失敗');
    });

    // 註冊全局監聽器（只註冊一次）
    registerGlobalListeners(socket);
  }

  return socket;
}

/**
 * 註冊全局 Socket 事件監聽器
 * 這些監聽器不由任何 component 管理，永久存在
 */
function registerGlobalListeners(socket: Socket): void {
  if (globalListenersRegistered) {
    console.log('⚠️  全局監聽器已註冊，跳過');
    return;
  }

  console.log('🌍 註冊全局 Socket 事件監聽器');

  // lobby-update: 全局監聽 lobby 更新，自動更新 lobbyStore
  socket.on('lobby-update', (data: {
    topics: Array<{
      id: string;
      topic: string;
      status: 'available' | 'pending' | 'occupied';
    }>;
  }) => {
    console.log('📥 [全局] lobby-update:', data);
    // 直接更新 lobbyStore，無論用戶在哪個頁面
    useLobbyStore.getState().setTopics(data.topics);
  });

  // guest-arrived: 全局監聽訪客加入我的 topic
  socket.on('guest-arrived', (data: {
    channelId: string;
    guestId: string;
    guestTopic: string;
  }) => {
    console.log('📥 [全局] guest-arrived:', data);
    // 設置 Logo 閃爍
    useSocketStore.getState().setMyTopicHasGuest(true);

    // 只儲存 pending channel，不影響當前 chatroom
    const currentUser = useSocketStore.getState().currentUser;
    if (currentUser) {
      useChatStore.getState().setPendingChannel({
        channelId: data.channelId,
        partner: {
          id: data.guestId,
          topic: data.guestTopic,
        },
        topicText: currentUser.topic,
      });
    }
  });

  // guest-cancelled: 全局監聽訪客取消等待
  socket.on('guest-cancelled', () => {
    console.log('📥 [全局] guest-cancelled');
    // 恢復 Logo 單色
    useSocketStore.getState().setMyTopicHasGuest(false);
    // 清空 pending channel
    useChatStore.getState().setPendingChannel(null);
  });

  // host-arrived: 全局監聽房主進入聊天室（當我是 guest）
  // 必須是全局監聽，因為 B 點 Logo 後才跳轉 chat page，
  // useSocketEvent 在 chat page 掛載前可能已錯過這個事件
  socket.on('host-arrived', () => {
    console.log('📥 [全局] host-arrived: 聊天開始');
    // 將當前 ChatRoom 狀態改為 active
    useChatStore.getState().setChatRoomStatus('active');
  });

  globalListenersRegistered = true;
}

/**
 * 連接 Socket
 */
export function connectSocket(): Socket {
  const s = getSocket();

  if (!s.connected) {
    console.log('🔌 正在連接 Socket...');
    s.connect();
  } else {
    console.log('✅ Socket 已經連接');
  }

  return s;
}

/**
 * 斷開 Socket 連接
 */
export function disconnectSocket(): void {
  if (socket) {
    console.log('🔌 斷開 Socket 連接');
    socket.disconnect();
    socket = null;
  }
}

/**
 * 檢查 Socket 是否已連接
 */
export function isSocketConnected(): boolean {
  return socket?.connected || false;
}
