/**
 * Socket Zustand Store - 重構版
 * 管理 Socket 連接狀態和當前用戶信息
 *
 * 遵循 Vercel 最佳實踐:
 * - rerender-memo: 所有 actions 使用穩定的函數引用
 * - rerender-defer-reads: 避免不必要的狀態訂閱
 */

import { create } from 'zustand';
import { Socket } from 'socket.io-client';

// ========== 類型定義 ==========

export interface CurrentUser {
  id: string;
  topic: string;
}

interface SocketState {
  // Socket 實例
  socket: Socket | null;

  // 連線狀態
  isConnected: boolean;

  // 當前用戶信息 (簡化)
  currentUser: CurrentUser | null;

  // Logo 警示狀態
  myTopicHasGuest: boolean;

  // Actions
  setSocket: (socket: Socket | null) => void;
  setConnected: (connected: boolean) => void;
  setCurrentUser: (user: CurrentUser | null) => void;
  setMyTopicHasGuest: (hasGuest: boolean) => void;
  reset: () => void;
}

// ========== 初始狀態 ==========

const initialState = {
  socket: null,
  isConnected: false,
  currentUser: null,
  myTopicHasGuest: false,
};

// ========== Store ==========

export const useSocketStore = create<SocketState>((set) => ({
  ...initialState,

  // 設置 Socket 實例
  setSocket: (socket) => set({ socket }),

  // 設置連線狀態
  setConnected: (connected) => set({ isConnected: connected }),

  // 設置當前用戶信息
  setCurrentUser: (user) => set({ currentUser: user }),

  // 設置 Logo 警示狀態
  setMyTopicHasGuest: (hasGuest) => set({ myTopicHasGuest: hasGuest }),

  // 重置所有狀態
  reset: () => set(initialState),
}));

// ========== Selectors ==========
// 使用 selectors 避免不必要的重渲染 (rerender-derived-state)

export const selectSocket = (state: SocketState) => state.socket;
export const selectIsConnected = (state: SocketState) => state.isConnected;
export const selectCurrentUser = (state: SocketState) => state.currentUser;
export const selectMyTopicHasGuest = (state: SocketState) => state.myTopicHasGuest;
