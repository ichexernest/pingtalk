/**
 * Lobby Zustand Store - 重構版
 * 管理大廳中的 topic 列表
 *
 * 遵循 Vercel 最佳實踐:
 * - rerender-memo: 所有 actions 使用穩定的函數引用
 * - rerender-defer-reads: 使用 selectors 避免不必要的重渲染
 */

import { create } from 'zustand';

// ========== 類型定義 ==========

export type TopicStatus = 'available' | 'pending' | 'occupied';

export interface LobbyTopic {
  id: string;           // topic owner 的 socket id
  topic: string;        // topic 內容文字
  status: TopicStatus;  // 🟢 available | 🟡 pending | 🔴 occupied
}

interface LobbyState {
  // Topic 列表
  topics: LobbyTopic[];

  // Actions
  setTopics: (topics: LobbyTopic[]) => void;
  reset: () => void;
}

// ========== 初始狀態 ==========

const initialState = {
  topics: [],
};

// ========== Store ==========

export const useLobbyStore = create<LobbyState>((set) => ({
  ...initialState,

  // 設置 topic 列表（從 lobby-update 事件）
  setTopics: (topics) => set({ topics }),

  // 重置所有狀態
  reset: () => set(initialState),
}));

// ========== Selectors ==========
// 使用 selectors 避免不必要的重渲染

export const selectTopics = (state: LobbyState) => state.topics;

// 過濾出可加入的 topics（available 狀態，排除自己的）
export const selectAvailableTopics = (currentUserId: string) => (state: LobbyState) =>
  state.topics.filter(
    (topic) => topic.id !== currentUserId && topic.status === 'available'
  );
