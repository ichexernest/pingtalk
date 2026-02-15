/**
 * PingTalk Server Types - 重構版
 * Topic-centric 架構
 */

// ========== Topic 相關 ==========

export type TopicStatus = 'available' | 'pending' | 'occupied';

export interface Topic {
  id: string;                    // topic owner 的 socket id
  topic: string;                 // topic 內容文字
  status: TopicStatus;
  guestId: string | null;        // pending 時的訪客 ID
  channelId: string | null;      // occupied 時的 channel ID
  groupId: string;               // 所屬 group (用於隔離廣播)
  createdAt: number;
}

// ========== User 相關 (簡化) ==========

export type UserLocation = 'lobby' | 'waiting-in-chat' | 'chatting';

export interface User {
  id: string;                    // socket id
  topic: string;                 // own 的 topic 文字
  currentLocation: UserLocation;
  currentChannelId: string | null;
  groupId: string;               // 所屬 group (用於隔離廣播)
}

// ========== Group 相關 ==========

export interface GroupStats {
  count: number;
  limit: number;
}

// ========== Channel 相關 ==========

export type ChannelStatus = 'waiting' | 'active';

export interface Channel {
  id: string;
  hostId: string;                // topic owner (房主)
  guestId: string;               // 訪客
  topicOwnerId: string;          // 這是誰的 topic
  topicText: string;             // topic 文字內容
  status: ChannelStatus;
  createdAt: number;
}

// Status 定義:
// - waiting: 訪客已進入，等房主點擊 logo
// - active: 雙方都在，正常聊天
// 注意：Frontend 有額外的 'ended' 狀態（僅在前端使用，用於顯示 "Partner has left"）

// ========== Socket.IO 事件類型 ==========

/**
 * 客戶端發送到服務器的事件
 */
export interface ClientToServerEvents {
  'enter-lobby': (data: { topic: string }) => void;
  'leave-lobby': () => void;
  'join-topic': (data: { topicOwnerId: string }) => void;
  'click-my-logo': () => void;
  'cancel-waiting': () => void;
  'send-message': (data: { channelId: string; content: string }) => void;
  'leave-chat': () => void;
}

/**
 * 服務器發送到客戶端的事件
 */
export interface ServerToClientEvents {
  'lobby-update': (data: {
    topics: Array<{
      id: string;
      topic: string;
      status: TopicStatus;
    }>;
  }) => void;
  'guest-arrived': (data: {
    channelId: string;
    guestId: string;
    guestTopic: string;
  }) => void;
  'guest-cancelled': () => void;
  'channel-created': (data: {
    channelId: string;
    hostId: string;
    hostTopic: string;
  }) => void;
  'host-arrived': (data: { topicText: string; channelId: string }) => void;
  'host-busy': () => void;
  'topic-unavailable': () => void;
  'new-message': (data: {
    senderId: string;
    content: string;
    timestamp: number;
  }) => void;
  'partner-left': () => void;
  'chat-ended': () => void;
  'error': (message: string) => void;
}

/**
 * Socket 服務器間事件（保留擴展）
 */
export interface InterServerEvents {
  ping: () => void;
}

/**
 * Socket 數據
 */
export interface SocketData {
  userId: string;
}
