/**
 * Group 管理系統
 * 負責自動分配用戶到 Group，並管理 Group 人數
 */

import { GroupStats } from '../types';

// 配置
const MAX_GROUP_SIZE = parseInt(process.env.MAX_GROUP_SIZE || '200');
const MAX_GROUPS = parseInt(process.env.MAX_GROUPS || '100');

// Group 統計存儲（內存）
const groupStats = new Map<string, GroupStats>();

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
 * 分配用戶到一個可用的 Group
 * 策略：找到第一個未滿的 Group，如果都滿了則創建新的
 *
 * @returns {string} Group ID (例如: 'lobby-1', 'lobby-2')
 */
export function assignUserToGroup(): string {
  // 策略 1: 遍歷現有 Group，找到第一個未滿的
  for (const [groupId, stats] of groupStats) {
    if (stats.count < stats.limit) {
      stats.count++;
      console.log(`👤 用戶分配到 ${groupId} (${stats.count}/${stats.limit})`);
      return groupId;
    }
  }

  // 策略 2: 所有 Group 都滿了，創建新的
  if (groupStats.size < MAX_GROUPS) {
    const newGroupNumber = groupStats.size + 1;
    const newGroupId = `lobby-${newGroupNumber}`;

    groupStats.set(newGroupId, {
      count: 1,
      limit: MAX_GROUP_SIZE,
    });

    console.log(`🆕 創建新 Group: ${newGroupId} (1/${MAX_GROUP_SIZE})`);
    return newGroupId;
  }

  // 策略 3: 達到最大 Group 數量限制，分配到人數最少的 Group
  let minGroupId = '';
  let minCount = Infinity;

  for (const [groupId, stats] of groupStats) {
    if (stats.count < minCount) {
      minCount = stats.count;
      minGroupId = groupId;
    }
  }

  if (minGroupId) {
    const stats = groupStats.get(minGroupId)!;
    stats.count++;
    console.log(`⚠️ Group 已滿，分配到人數最少的: ${minGroupId} (${stats.count}/${stats.limit})`);
    return minGroupId;
  }

  // 兜底：返回第一個 Group（理論上不會執行到這裡）
  console.error('❌ Group 分配失敗，使用默認 Group');
  return 'lobby-1';
}

/**
 * 從 Group 移除用戶
 *
 * @param {string} groupId - Group ID
 */
export function removeUserFromGroup(groupId: string): void {
  const stats = groupStats.get(groupId);

  if (stats) {
    stats.count = Math.max(0, stats.count - 1);
    console.log(`👋 用戶離開 ${groupId} (${stats.count}/${stats.limit})`);

    // 可選：如果 Group 變空且不是前 3 個基礎 Group，可以考慮清理
    if (stats.count === 0 && groupStats.size > 5) {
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
      // 按 Group ID 排序
      const numA = parseInt(a.id.replace('lobby-', ''));
      const numB = parseInt(b.id.replace('lobby-', ''));
      return numA - numB;
    }),
  };
}
