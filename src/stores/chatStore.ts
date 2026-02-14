/**
 * Chat Zustand Store - 重構版
 *
 * 核心概念：
 * - PendingChannel: Backend 創建的 Channel，等待用戶進入
 * - ChatRoom: 用戶實際所在的聊天室（獨立生命週期）
 *
 * 關鍵原則：
 * 1. Channel 和 ChatRoom 是一對一綁定，但生命週期獨立
 * 2. ChatRoom 只在用戶主動進入時創建（join-topic 或 click-logo）
 * 3. guest-arrived 只儲存 pendingChannel，不影響當前 ChatRoom
 * 4. 即使同樣兩人重新聊天，也必須是全新的 ChatRoom
 *
 * 遵循 Vercel 最佳實踐:
 * - rerender-memo: 所有 actions 使用穩定的函數引用
 * - rerender-defer-reads: 使用 selectors 避免不必要的重渲染
 */

import { create } from 'zustand';

// ========== 類型定義 ==========

export type ChatRoomStatus = 'waiting' | 'active' | 'ended';

export interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  timestamp: number;
}

export interface ChatPartner {
  id: string;
  topic: string;
}

export interface PendingChannel {
  channelId: string;
  partner: ChatPartner;
  topicText: string;
}

export interface StatusMessage {
  id: string;
  text: string;
  timestamp: number;
}

export interface ChatRoom {
  roomId: string;        // 使用 channelId 作為 roomId
  partner: ChatPartner;
  topicText: string;
  messages: ChatMessage[];
  statusMessages: StatusMessage[];  // 系統狀態訊息（如 "Waiting..."、"Partner has left"）
  status: ChatRoomStatus;
}

interface ChatState {
  // Pending Channel（有人想加入，但我還沒進去）
  pendingChannel: PendingChannel | null;

  // Current ChatRoom（我當前所在的聊天室）
  currentChatRoom: ChatRoom | null;

  // Actions
  setPendingChannel: (channel: PendingChannel | null) => void;
  enterChatRoom: (room: Omit<ChatRoom, 'messages' | 'statusMessages' | 'status'>, initialStatus?: ChatRoomStatus) => void;
  leaveChatRoom: () => void;
  addMessage: (message: ChatMessage) => void;
  addStatusMessage: (text: string) => void;
  setChatRoomStatus: (status: ChatRoomStatus) => void;
  reset: () => void;
}

// ========== ID 計數器（確保唯一性） ==========
let _statusMsgCounter = 0;
const nextStatusId = () => `status-${Date.now()}-${++_statusMsgCounter}`;

// ========== 初始狀態 ==========

const initialState = {
  pendingChannel: null,
  currentChatRoom: null,
};

// ========== Store ==========

export const useChatStore = create<ChatState>((set) => ({
  ...initialState,

  // 設置 pending channel（guest-arrived 時使用）
  setPendingChannel: (channel) =>
    set({ pendingChannel: channel }),

  // 進入聊天室（創建全新的 ChatRoom，清空所有舊狀態）
  enterChatRoom: (room, initialStatus = 'waiting') =>
    set({
      currentChatRoom: {
        ...room,
        messages: [],
        statusMessages: [],  // 清空舊的狀態訊息
        status: initialStatus,
      },
      pendingChannel: null,
    }),

  // 離開聊天室（關閉當前 ChatRoom）
  leaveChatRoom: () =>
    set({ currentChatRoom: null }),

  // 添加訊息到當前 ChatRoom
  addMessage: (message) =>
    set((state) => {
      if (!state.currentChatRoom) return state;
      return {
        currentChatRoom: {
          ...state.currentChatRoom,
          messages: [...state.currentChatRoom.messages, message],
        },
      };
    }),

  // 添加系統狀態訊息到當前 ChatRoom
  addStatusMessage: (text) =>
    set((state) => {
      if (!state.currentChatRoom) return state;
      return {
        currentChatRoom: {
          ...state.currentChatRoom,
          statusMessages: [
            ...state.currentChatRoom.statusMessages,
            { id: nextStatusId(), text, timestamp: Date.now() },
          ],
        },
      };
    }),

  // 設置當前 ChatRoom 的狀態
  setChatRoomStatus: (status) =>
    set((state) => {
      if (!state.currentChatRoom) return state;
      return {
        currentChatRoom: {
          ...state.currentChatRoom,
          status,
        },
      };
    }),

  // 重置所有狀態
  reset: () => set(initialState),
}));

// ========== Selectors ==========
// 使用 selectors 避免不必要的重渲染

export const selectPendingChannel = (state: ChatState) => state.pendingChannel;
export const selectCurrentChatRoom = (state: ChatState) => state.currentChatRoom;

// 使用穩定的空陣列避免每次都創建新陣列
const EMPTY_ARRAY: ChatMessage[] = [];
export const selectChatRoomMessages = (state: ChatState) =>
  state.currentChatRoom?.messages ?? EMPTY_ARRAY;

export const selectChatRoomStatus = (state: ChatState) =>
  state.currentChatRoom?.status ?? null;

export const selectChatRoomPartner = (state: ChatState) =>
  state.currentChatRoom?.partner ?? null;

const EMPTY_STATUS_MESSAGES: StatusMessage[] = [];
export const selectChatRoomStatusMessages = (state: ChatState) =>
  state.currentChatRoom?.statusMessages ?? EMPTY_STATUS_MESSAGES;
