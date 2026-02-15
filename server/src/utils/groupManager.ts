/**
 * Group 管理系統
 * 負責自動分配用戶到 Group，並管理 Group 人數
 *
 * 設計原則：
 * - Pack-first 策略：先填滿現有 group，再開新的
 * - userGroupMap 提供 socketId → groupId 反查（disconnect 時用）
 * - group 計數獨立管理，不依賴外部資料結構
 */

import { GroupStats } from '../types';

// 配置
const MAX_GROUP_SIZE = parseInt(process.env.MAX_GROUP_SIZE || '200');
const MAX_GROUPS = parseInt(process.env.MAX_GROUPS || '100');

// Group 統計存儲（內存）
const groupStats = new Map<string, GroupStats>();

// 反查 Map：socketId → groupId（用於 disconnect 事件快速查找）
const userGroupMap = new Map<string, string>();

/**
 * 初始化 Group 管理器
 * 創建初始的幾個 Group
 */
export function initGroupManager(): void {
  // 預先創建 3 個 Group
  for (let i = 1; i <= 3; i++) {
    const groupId = `lobby-${i}`;
    groupStats.set(groupId, {
      count: 0,
      limit: MAX_GROUP_SIZE,
    });
  }

  console.log('✅ Group Manager 初始化完成');
  console.log(`📊 最大 Group 人數: ${MAX_GROUP_SIZE}`);
  console.log(`📊 最大 Group 數量: ${MAX_GROUPS}`);
}

/**
 * 分配用戶到一個可用的 Group，並記錄反查關係
 * 策略：找到第一個未滿的 Group，如果都滿了則創建新的
 *
 * @param {string} socketId - 用戶的 socket ID
 * @returns {string} Group ID (例如: 'lobby-1', 'lobby-2')
 */
export function assignUserToGroup(socketId: string): string {
  let assignedGroupId: string;

  // 策略 1: 遍歷現有 Group，找到第一個未滿的（pack-first）
  let found = false;
  for (const [groupId, stats] of groupStats) {
    if (stats.count < stats.limit) {
      stats.count++;
      assignedGroupId = groupId;
      found = true;
      console.log(`👤 用戶分配到 ${groupId} (${stats.count}/${stats.limit})`);
      break;
    }
  }

  if (!found) {
    // 策略 2: 所有 Group 都滿了，創建新的
    if (groupStats.size < MAX_GROUPS) {
      const newGroupNumber = groupStats.size + 1;
      const newGroupId = `lobby-${newGroupNumber}`;

      groupStats.set(newGroupId, {
        count: 1,
        limit: MAX_GROUP_SIZE,
      });

      assignedGroupId = newGroupId;
      console.log(`🆕 創建新 Group: ${newGroupId} (1/${MAX_GROUP_SIZE})`);
    } else {
      // 策略 3: 達到最大 Group 數量限制，分配到人數最少的 Group
      let minGroupId = 'lobby-1';
      let minCount = Infinity;

      for (const [groupId, stats] of groupStats) {
        if (stats.count < minCount) {
          minCount = stats.count;
          minGroupId = groupId;
        }
      }

      const stats = groupStats.get(minGroupId)!;
      stats.count++;
      assignedGroupId = minGroupId;
      console.log(`⚠️ Group 已滿，分配到人數最少的: ${minGroupId} (${stats.count}/${stats.limit})`);
    }
  }

  // 記錄反查關係
  userGroupMap.set(socketId, assignedGroupId!);
  return assignedGroupId!;
}

/**
 * 查詢用戶所在的 Group
 * 主要用於 disconnect 事件（此時 users Map 可能已清除）
 *
 * @param {string} socketId - 用戶的 socket ID
 * @returns {string | undefined} Group ID，若用戶不存在則返回 undefined
 */
export function getUserGroup(socketId: string): string | undefined {
  return userGroupMap.get(socketId);
}

/**
 * 從 Group 移除用戶（透過 socketId 自動查找 groupId）
 *
 * @param {string} socketId - 用戶的 socket ID
 */
export function removeUserFromGroup(socketId: string): void {
  const groupId = userGroupMap.get(socketId);

  if (!groupId) {
    return;
  }

  // 清除反查關係
  userGroupMap.delete(socketId);

  const stats = groupStats.get(groupId);
  if (stats) {
    stats.count = Math.max(0, stats.count - 1);
    console.log(`👋 用戶離開 ${groupId} (${stats.count}/${stats.limit})`);

    // 清理空的非基礎 Group（超過 3 個且已空）
    if (stats.count === 0 && groupStats.size > 3) {
      const groupNumber = parseInt(groupId.replace('lobby-', ''));
      if (groupNumber > 3) {
        groupStats.delete(groupId);
        console.log(`🗑️ 清理空 Group: ${groupId}`);
      }
    }
  }
}

/**
 * 獲取某個 Group 的當前人數
 *
 * @param {string} groupId - Group ID
 * @returns {number} 當前人數
 */
export function getGroupUserCount(groupId: string): number {
  return groupStats.get(groupId)?.count || 0;
}

/**
 * 獲取所有 Group 的統計信息
 *
 * @returns {Map<string, GroupStats>} Group 統計 Map
 */
export function getAllGroupStats(): Map<string, GroupStats> {
  return new Map(groupStats);
}

/**
 * 獲取系統總覽統計
 *
 * @returns 統計信息
 */
export function getSystemStats() {
  let totalUsers = 0;
  const groups: Array<{ id: string; count: number; limit: number }> = [];

  for (const [groupId, stats] of groupStats) {
    totalUsers += stats.count;
    groups.push({
      id: groupId,
      count: stats.count,
      limit: stats.limit,
    });
  }

  return {
    totalUsers,
    totalGroups: groupStats.size,
    maxGroups: MAX_GROUPS,
    maxGroupSize: MAX_GROUP_SIZE,
    groups: groups.sort((a, b) => {
      const numA = parseInt(a.id.replace('lobby-', ''));
      const numB = parseInt(b.id.replace('lobby-', ''));
      return numA - numB;
    }),
  };
}
