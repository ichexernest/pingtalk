/**
 * Topic Manager
 * 管理所有 topics 的狀態
 */

import { Topic, TopicStatus } from '../types';

// 存儲所有 topics (key: ownerId, value: Topic)
const topics = new Map<string, Topic>();

/**
 * 創建新 topic
 */
export function createTopic(ownerId: string, topicText: string, groupId: string): Topic {
  const topic: Topic = {
    id: ownerId,
    topic: topicText,
    status: 'available',
    guestId: null,
    channelId: null,
    groupId,
    createdAt: Date.now(),
  };

  topics.set(ownerId, topic);
  console.log(`✅ Topic 創建: ${ownerId} - "${topicText}" [${groupId}]`);

  return topic;
}

/**
 * 獲取 topic
 */
export function getTopic(ownerId: string): Topic | undefined {
  return topics.get(ownerId);
}

/**
 * 獲取所有可見的 topics (顯示所有三種狀態)
 * @deprecated 請改用 getGroupTopics(groupId)
 */
export function getAllVisibleTopics(): Topic[] {
  return Array.from(topics.values());
}

/**
 * 獲取同 group 的 topics (用於 group 隔離廣播)
 */
export function getGroupTopics(groupId: string): Topic[] {
  return Array.from(topics.values()).filter((t) => t.groupId === groupId);
}

/**
 * 更新 topic 狀態
 */
export function updateTopicStatus(
  ownerId: string,
  status: TopicStatus,
  guestId: string | null = null,
  channelId: string | null = null
): boolean {
  const topic = topics.get(ownerId);

  if (!topic) {
    console.error(`❌ Topic 不存在: ${ownerId}`);
    return false;
  }

  topic.status = status;
  topic.guestId = guestId;
  topic.channelId = channelId;

  console.log(`🔄 Topic 狀態更新: ${ownerId} -> ${status}`);
  return true;
}

/**
 * 訪客加入 topic (變 pending)
 */
export function guestJoinTopic(ownerId: string, guestId: string): boolean {
  const topic = topics.get(ownerId);

  if (!topic) {
    console.error(`❌ Topic 不存在: ${ownerId}`);
    return false;
  }

  if (topic.status !== 'available') {
    console.error(`❌ Topic 不可用: ${ownerId} (狀態: ${topic.status})`);
    return false;
  }

  topic.status = 'pending';
  topic.guestId = guestId;

  console.log(`👤 訪客加入 Topic: ${guestId} -> ${ownerId}`);
  return true;
}

/**
 * 訪客取消等待 (變回 available)
 */
export function guestCancelWaiting(ownerId: string, guestId: string): boolean {
  const topic = topics.get(ownerId);

  if (!topic) {
    return false;
  }

  if (topic.status === 'pending' && topic.guestId === guestId) {
    topic.status = 'available';
    topic.guestId = null;
    console.log(`👋 訪客取消等待: ${guestId} <- ${ownerId}`);
    return true;
  }

  return false;
}

/**
 * 房主開始聊天 (變 occupied)
 */
export function hostStartChat(ownerId: string, channelId: string): boolean {
  const topic = topics.get(ownerId);

  if (!topic) {
    return false;
  }

  if (topic.status !== 'pending') {
    console.error(`❌ Topic 狀態錯誤: ${ownerId} (需要 pending，實際: ${topic.status})`);
    return false;
  }

  topic.status = 'occupied';
  topic.channelId = channelId;

  console.log(`🔴 Topic 變 occupied: ${ownerId} (channel: ${channelId})`);
  return true;
}

/**
 * 聊天結束 (變回 available)
 */
export function chatEnded(ownerId: string): boolean {
  const topic = topics.get(ownerId);

  if (!topic) {
    return false;
  }

  topic.status = 'available';
  topic.guestId = null;
  topic.channelId = null;

  console.log(`🟢 Topic 變 available: ${ownerId}`);
  return true;
}

/**
 * 刪除 topic (用戶離開網站)
 */
export function deleteTopic(ownerId: string): boolean {
  const result = topics.delete(ownerId);

  if (result) {
    console.log(`🗑️  Topic 刪除: ${ownerId}`);
  }

  return result;
}

/**
 * 獲取統計信息
 */
export function getStats() {
  return {
    totalTopics: topics.size,
    availableTopics: Array.from(topics.values()).filter((t) => t.status === 'available').length,
    pendingTopics: Array.from(topics.values()).filter((t) => t.status === 'pending').length,
    occupiedTopics: Array.from(topics.values()).filter((t) => t.status === 'occupied').length,
  };
}
