/**
 * PingTalk Socket.IO Server - 重構版
 * Topic-centric 架構
 */

import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import {
  User,
  Channel,
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
} from './types';
import * as TopicManager from './utils/topicManager';
import * as GroupManager from './utils/groupManager';

// 配置
const PORT = process.env.PORT || 3001;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

// Express 應用
const app = express();
app.use(cors());

// 健康檢查端點
app.get('/health', (_req, res) => {
  const topicStats = TopicManager.getStats();
  const groupStats = GroupManager.getSystemStats();
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    ...topicStats,
    groups: groupStats,
  });
});

// 創建 HTTP 服務器
const httpServer = createServer(app);

// 創建 Socket.IO 服務器
const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(httpServer, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// ========== 內存存儲 ==========
const users = new Map<string, User>();
const channels = new Map<string, Channel>();

// ========== 輔助函數 ==========

/**
 * 廣播 group 更新（只廣播給同 group 的用戶）
 */
function broadcastGroupUpdate(groupId: string) {
  const topics = TopicManager.getGroupTopics(groupId).map((t) => ({
    id: t.id,
    topic: t.topic,
    status: t.status,
  }));

  io.to(`group:${groupId}`).emit('lobby-update', { topics });
  console.log(`📡 Group 更新廣播 [${groupId}] (${topics.length} topics)`);
}

/**
 * 銷毀 Channel
 * host 和 guest 必定在同 group（要看得到 topic 才能加入），廣播一次即可
 */
function destroyChannel(channelId: string) {
  const channel = channels.get(channelId);
  if (!channel) return;

  // 重置雙方 topic 狀態 (Host 和 Guest 都變回 available)
  TopicManager.chatEnded(channel.topicOwnerId);
  TopicManager.chatEnded(channel.guestId);

  // 重置雙方用戶狀態
  const host = users.get(channel.hostId);
  const guest = users.get(channel.guestId);

  if (host) {
    host.currentLocation = 'lobby';
    host.currentChannelId = null;
  }

  if (guest) {
    guest.currentLocation = 'lobby';
    guest.currentChannelId = null;
  }

  // 取得 groupId（用 host 查，host 和 guest 同 group）
  const groupId = host?.groupId ?? GroupManager.getUserGroup(channel.hostId);

  // 刪除 channel
  channels.delete(channelId);
  console.log(`🗑️  Channel 銷毀: ${channelId}`);

  // 廣播 group 更新
  if (groupId) {
    broadcastGroupUpdate(groupId);
  }
}

// ========== Socket.IO 事件處理 ==========

io.on('connection', (socket: Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>) => {
  console.log(`🔌 用戶連接: ${socket.id}`);

  // ==================== 1. enter-lobby ====================
  socket.on('enter-lobby', ({ topic }) => {
    console.log(`📥 用戶進入 lobby: ${socket.id} - "${topic}"`);

    // 分配 group
    const groupId = GroupManager.assignUserToGroup(socket.id);

    // 創建用戶（帶 groupId）
    const user: User = {
      id: socket.id,
      topic,
      currentLocation: 'lobby',
      currentChannelId: null,
      groupId,
    };
    users.set(socket.id, user);

    // 創建 topic（帶 groupId）
    TopicManager.createTopic(socket.id, topic, groupId);

    // 加入對應的 group room
    socket.join(`group:${groupId}`);

    // 先發送當前 group 的 topics 給新用戶
    const topics = TopicManager.getGroupTopics(groupId).map((t) => ({
      id: t.id,
      topic: t.topic,
      status: t.status,
    }));
    socket.emit('lobby-update', { topics });

    // 廣播更新給同 group 所有人
    broadcastGroupUpdate(groupId);
  });

  // ==================== 2. join-topic ====================
  socket.on('join-topic', ({ topicOwnerId }) => {
    console.log(`📥 加入 topic: ${socket.id} -> ${topicOwnerId}`);

    const user = users.get(socket.id);
    const targetTopic = TopicManager.getTopic(topicOwnerId);

    if (!user) {
      socket.emit('error', '用戶不存在');
      return;
    }

    if (!targetTopic) {
      socket.emit('error', 'Topic 不存在');
      return;
    }

    if (targetTopic.status !== 'available') {
      socket.emit('topic-unavailable');
      return;
    }

    // 如果訪客當前在別人的 topic 等待，先取消
    if (user.currentChannelId) {
      const oldChannel = channels.get(user.currentChannelId);
      if (oldChannel && oldChannel.status === 'waiting') {
        const oldTopicOwner = oldChannel.topicOwnerId;
        TopicManager.guestCancelWaiting(oldTopicOwner, socket.id);
        io.to(oldTopicOwner).emit('guest-cancelled');
        channels.delete(user.currentChannelId);
      }
    }

    // 訪客加入 topic
    const success = TopicManager.guestJoinTopic(topicOwnerId, socket.id);

    if (!success) {
      socket.emit('error', '無法加入 topic');
      return;
    }

    // 創建 channel (waiting 狀態)
    const channelId = `channel-${topicOwnerId}-${socket.id}-${Date.now()}`;
    const channel: Channel = {
      id: channelId,
      hostId: topicOwnerId,
      guestId: socket.id,
      topicOwnerId,
      topicText: targetTopic.topic,
      status: 'waiting',
      createdAt: Date.now(),
    };
    channels.set(channelId, channel);

    // 訪客加入 channel room
    socket.join(channelId);

    // 更新訪客狀態
    user.currentLocation = 'waiting-in-chat';
    user.currentChannelId = channelId;

    // 獲取訪客的 topic
    const guestTopic = TopicManager.getTopic(socket.id);

    // 通知訪客 channel 創建成功（告訴 Guest channelId）
    socket.emit('channel-created', {
      channelId,
      hostId: topicOwnerId,
      hostTopic: targetTopic.topic,
    });

    // 通知房主有訪客到達
    io.to(topicOwnerId).emit('guest-arrived', {
      channelId,
      guestId: socket.id,
      guestTopic: guestTopic?.topic || '',
    });

    // 廣播 lobby 更新（同 group）
    broadcastGroupUpdate(user.groupId);
  });

  // ==================== 3. click-my-logo ====================
  socket.on('click-my-logo', () => {
    console.log(`📥 房主點擊 logo: ${socket.id}`);

    const user = users.get(socket.id);
    const myTopic = TopicManager.getTopic(socket.id);

    if (!user || !myTopic) {
      socket.emit('error', '用戶或 Topic 不存在');
      return;
    }

    if (myTopic.status !== 'pending' || !myTopic.guestId) {
      socket.emit('error', '沒有訪客在等待');
      return;
    }

    // 如果房主當前在別人的聊天室等待，先取消
    if (user.currentChannelId) {
      const oldChannel = channels.get(user.currentChannelId);
      if (oldChannel && oldChannel.status === 'waiting' && oldChannel.guestId === socket.id) {
        // 房主原本是訪客，現在要離開
        const oldTopicOwnerId = oldChannel.topicOwnerId;
        TopicManager.guestCancelWaiting(oldTopicOwnerId, socket.id);
        io.to(oldTopicOwnerId).emit('guest-cancelled');
        socket.leave(oldChannel.id);
        channels.delete(oldChannel.id);
      }
    }

    // 找到訪客
    const guestId = myTopic.guestId;
    const guest = users.get(guestId);

    if (!guest || !guest.currentChannelId) {
      socket.emit('error', '訪客不存在');
      return;
    }

    const channelId = guest.currentChannelId;
    const channel = channels.get(channelId);

    if (!channel) {
      socket.emit('error', 'Channel 不存在');
      return;
    }

    // 房主加入 channel
    socket.join(channelId);

    // 更新 channel 狀態為 active
    channel.status = 'active';

    // 更新 topic 狀態為 occupied (雙方的 topic 都變紅)
    TopicManager.hostStartChat(socket.id, channelId);
    TopicManager.updateTopicStatus(guestId, 'occupied', null, channelId);

    // 更新用戶狀態
    user.currentLocation = 'chatting';
    user.currentChannelId = channelId;

    if (guest) {
      guest.currentLocation = 'chatting';
    }

    // 通知訪客房主已到達
    io.to(channelId).emit('host-arrived', {
      topicText: myTopic.topic,
      channelId,
    });

    // 廣播 lobby 更新（同 group，topic 變 occupied）
    broadcastGroupUpdate(user.groupId);
  });

  // ==================== 4. cancel-waiting ====================
  socket.on('cancel-waiting', () => {
    console.log(`📥 訪客取消等待: ${socket.id}`);

    const user = users.get(socket.id);

    if (!user || !user.currentChannelId) {
      return;
    }

    const channel = channels.get(user.currentChannelId);

    if (!channel || channel.status !== 'waiting') {
      return;
    }

    // 取消等待
    TopicManager.guestCancelWaiting(channel.topicOwnerId, socket.id);

    // 通知房主
    io.to(channel.topicOwnerId).emit('guest-cancelled');

    // 離開 channel
    socket.leave(channel.id);

    // 刪除 channel
    channels.delete(channel.id);

    // 重置訪客狀態
    user.currentLocation = 'lobby';
    user.currentChannelId = null;

    // 廣播 lobby 更新（同 group）
    broadcastGroupUpdate(user.groupId);
  });

  // ==================== 5. send-message ====================
  socket.on('send-message', ({ channelId, content }) => {
    console.log(`📥 收到訊息: ${socket.id} in ${channelId}`);

    const channel = channels.get(channelId);

    if (!channel || channel.status !== 'active') {
      socket.emit('error', 'Channel 不存在或未激活');
      return;
    }

    // 廣播訊息給 channel 內的所有人
    io.to(channelId).emit('new-message', {
      senderId: socket.id,
      content,
      timestamp: Date.now(),
    });
  });

  // ==================== 6. leave-chat ====================
  socket.on('leave-chat', () => {
    console.log(`📥 用戶離開聊天: ${socket.id}`);

    const user = users.get(socket.id);

    if (!user || !user.currentChannelId) {
      return;
    }

    const channelId = user.currentChannelId;
    const channel = channels.get(channelId);

    if (!channel) {
      return;
    }

    const partnerId = channel.hostId === socket.id ? channel.guestId : channel.hostId;

    // 通知對方聊天已結束
    io.to(partnerId).emit('chat-ended');

    // 離開 channel room
    socket.leave(channelId);

    // 重置當前用戶狀態
    user.currentLocation = 'lobby';
    user.currentChannelId = null;

    // 重置對方用戶狀態（如果對方還在線）
    const partner = users.get(partnerId);
    if (partner) {
      partner.currentLocation = 'lobby';
      partner.currentChannelId = null;
    }

    // 立即銷毀 channel（不管對方是否已離開）
    destroyChannel(channelId);
  });

  // ==================== 7. leave-lobby ====================
  socket.on('leave-lobby', () => {
    console.log(`📤 用戶離開 lobby: ${socket.id}`);

    const user = users.get(socket.id);
    if (!user) return;

    const { groupId } = user;

    // 如果在聊天中，先處理聊天離開
    if (user.currentChannelId) {
      const channel = channels.get(user.currentChannelId);
      if (channel) {
        const partnerId = channel.hostId === socket.id ? channel.guestId : channel.hostId;

        if (channel.status === 'waiting') {
          // 在等待中離開
          if (channel.guestId === socket.id) {
            TopicManager.guestCancelWaiting(channel.topicOwnerId, socket.id);
            io.to(partnerId).emit('guest-cancelled');
          } else {
            io.to(partnerId).emit('host-busy');
          }
        } else if (channel.status === 'active') {
          // 在聊天中離開
          io.to(partnerId).emit('chat-ended');
        }

        destroyChannel(channel.id);
      }
    }

    // 刪除 topic
    TopicManager.deleteTopic(socket.id);

    // 離開 group room
    socket.leave(`group:${groupId}`);

    // 從 Group 移除（清理計數和反查）
    GroupManager.removeUserFromGroup(socket.id);

    // 刪除 user
    users.delete(socket.id);

    // 廣播 group 更新
    broadcastGroupUpdate(groupId);
  });

  // ==================== 8. disconnect ====================
  socket.on('disconnect', () => {
    console.log(`❌ 用戶斷線: ${socket.id}`);

    // 先用 GroupManager 反查 groupId（比 users Map 更可靠）
    const groupId = GroupManager.getUserGroup(socket.id);
    const user = users.get(socket.id);

    if (!user) {
      // 清理 GroupManager（防止斷線在 enter-lobby 之前的情況）
      GroupManager.removeUserFromGroup(socket.id);
      return;
    }

    // 處理聊天中的斷線
    if (user.currentChannelId) {
      const channel = channels.get(user.currentChannelId);

      if (channel) {
        const partnerId = channel.hostId === socket.id ? channel.guestId : channel.hostId;

        if (channel.status === 'waiting') {
          // 等待中斷線
          if (channel.guestId === socket.id) {
            // 訪客斷線
            TopicManager.guestCancelWaiting(channel.topicOwnerId, socket.id);
            io.to(partnerId).emit('guest-cancelled');
          } else {
            // 房主斷線，踢出訪客
            io.to(partnerId).emit('host-busy');
            const guest = users.get(partnerId);
            if (guest) {
              guest.currentLocation = 'lobby';
              guest.currentChannelId = null;
            }
          }
          channels.delete(channel.id);
        } else if (channel.status === 'active') {
          // 聊天中斷線
          io.to(partnerId).emit('partner-left');
          destroyChannel(channel.id);
        }
      }
    }

    // 刪除 topic
    TopicManager.deleteTopic(socket.id);

    // 從 Group 移除（清理計數和反查）
    GroupManager.removeUserFromGroup(socket.id);

    // 刪除用戶
    users.delete(socket.id);

    // 廣播 group 更新
    if (groupId) {
      broadcastGroupUpdate(groupId);
    }
  });
});

// ========== 初始化 ==========
GroupManager.initGroupManager();

// ========== 啟動服務器 ==========

httpServer.listen(PORT, () => {
  console.log(`
═══════════════════════════════════════
🚀 PingTalk Socket.IO Server (重構版)
═══════════════════════════════════════
📡 Server running on port: ${PORT}
🌐 Client URL: ${CLIENT_URL}
🏥 Health check: http://localhost:${PORT}/health
═══════════════════════════════════════
  `);
});
