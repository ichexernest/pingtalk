# PingTalk 部署實施計劃

更新日期：2026-02-15

---

## 背景與設計原則

### Group 機制的本質

Group 是**純後端的負載均衡機制**，對用戶完全透明。

- 用戶進入 lobby → 系統自動分配到某個 group → 只看到同 group 的最多 199 個 topics
- 用戶不知道 group 的存在，感知上就是「一個 lobby 列表」
- 不同 group 之間零溝通，完全隔離

類比：大型遊戲的「頻道」系統（如魔獸世界的伺服器分流），但對玩家隱藏頻道概念。

### 為什麼需要 Group

**核心問題**：目前 `broadcastLobbyUpdate` 用 `io.emit()` 廣播給所有連線用戶。

```
1,000 人在線 → 每次有人進出，廣播 1,000 次
10,000 人在線 → 廣播 10,000 次  （O(n) 成本）
```

**加了 Group 之後**：

```
10,000 人 = 50 個 group（每群 200 人）
每次廣播 → 只打給 200 人  （O(200) 固定成本）
```

廣播成本從 O(n) 變成 O(200 固定)，跟總用戶數完全脫鉤。

### 單台機器的容量估算

每個 Socket.IO 連線約佔 15KB RAM（socket 物件 + User/Topic 資料結構）。

| 機器規格 | 可容納連線 | Group 數（200人/group） |
|---------|----------|----------------------|
| 512MB（Railway 免費） | ~5,000 人 | 25 個 group |
| 1GB | ~10,000 人 | 50 個 group |
| 2GB | ~20,000 人 | 100 個 group |

**保守建議**（預留 Node.js 自身開銷）：

```env
MAX_GROUP_SIZE=200
MAX_GROUPS=20   # 對應約 4,000 人並發
```

---

## 現況盤點

### 已有但未接入

| 元件 | 狀態 | 問題 |
|------|------|------|
| `groupManager.ts` | 寫好但未 import | `index.ts` 完全沒使用它 |
| Group 分配邏輯 | 正確（pack-first） | 沒有 `userGroupMap` 反查機制 |

### 資料結構缺口

| 型別 | 缺少欄位 |
|------|---------|
| `Topic` | `groupId: string` |
| `User` | `groupId: string` |

### 廣播邏輯缺口

```typescript
// 目前（錯）
io.emit('lobby-update', { topics })  // 打給所有人

// 應改為
io.to(`group:${groupId}`).emit('lobby-update', { topics })  // 只打給同 group
```

---

## Phase 1：啟用 Group 隔離（現在做，單台）

### 不需要 Redis / DB

所有狀態都是 session 級別，用戶斷線即清除，不需要持久化。
單台 in-memory 足以支撐 ~4,000 人並發（20 個 group）。

### 改動清單

#### 1. `server/src/types.ts`

```typescript
// Topic 加 groupId
interface Topic {
  ...
  groupId: string;   // 新增
}

// User 加 groupId
interface User {
  ...
  groupId: string;   // 新增
}
```

#### 2. `server/src/utils/topicManager.ts`

- `createTopic(ownerId, topicText, groupId)` — 加 groupId 參數
- 新增 `getGroupTopics(groupId)` — 只回傳同 group 的 topics（取代 `getAllVisibleTopics`）
- 其餘函數不動

#### 3. `server/src/utils/groupManager.ts`

現有邏輯基本正確，補一個關鍵機制：

```typescript
// 新增內部反查 map
const userGroupMap = new Map<string, string>(); // socketId → groupId

// assignUserToGroup 改為接收 socketId，內部記錄反查關係
assignUserToGroup(socketId: string): string

// 新增
removeUserFromGroup(socketId: string): void  // 透過 userGroupMap 查 groupId

// 新增
getUserGroup(socketId: string): string | undefined
```

**為什麼需要 userGroupMap**：
`disconnect` 事件觸發時只有 `socket.id`，但需要 `groupId` 才能廣播給正確的 group。
如果靠 `users.get(socket.id)` 查，有可能在複雜斷線情境下查不到。
GroupManager 自己維護反查關係最可靠。

#### 4. `server/src/index.ts`（主要改動）

**新增 `broadcastGroupUpdate(groupId)`，取代 `broadcastLobbyUpdate()`**：

```typescript
function broadcastGroupUpdate(groupId: string) {
  const topics = TopicManager.getGroupTopics(groupId).map(t => ({
    id: t.id,
    topic: t.topic,
    status: t.status,
  }));
  io.to(`group:${groupId}`).emit('lobby-update', { topics });
}
```

**`enter-lobby` 改動**：

```typescript
// 1. 分配 group
const groupId = GroupManager.assignUserToGroup(socket.id);

// 2. User 和 Topic 帶入 groupId
const user: User = { ..., groupId };
TopicManager.createTopic(socket.id, topic, groupId);

// 3. 加入對應的 Socket.IO room
socket.join(`group:${groupId}`);

// 4. 只發該 group 的 topics 給新用戶
const topics = TopicManager.getGroupTopics(groupId)...
socket.emit('lobby-update', { topics });

// 5. 廣播給同 group
broadcastGroupUpdate(groupId);
```

**所有呼叫 `broadcastLobbyUpdate` 的地方，改為 `broadcastGroupUpdate(groupId)`**：

| 事件 | groupId 來源 |
|------|------------|
| `join-topic` | host 的 `user.groupId` |
| `click-my-logo` | host 的 `user.groupId` |
| `cancel-waiting` | 當前 `user.groupId` |
| `leave-chat` / `destroyChannel` | host 和 guest 的 groupId **各廣播一次** |
| `leave-lobby` | `user.groupId` |
| `disconnect` | `GroupManager.getUserGroup(socket.id)` |

**`destroyChannel` 需要廣播兩次**（host 和 guest 可能在不同 group）：

```typescript
function destroyChannel(channelId: string) {
  const channel = channels.get(channelId);
  ...
  const hostGroupId = GroupManager.getUserGroup(channel.hostId);
  const guestGroupId = GroupManager.getUserGroup(channel.guestId);

  // 廣播給各自的 group
  if (hostGroupId) broadcastGroupUpdate(hostGroupId);
  if (guestGroupId && guestGroupId !== hostGroupId) {
    broadcastGroupUpdate(guestGroupId);
  }
}
```

**`leave-lobby` / `disconnect` 清理**：

```typescript
GroupManager.removeUserFromGroup(socket.id);  // 內部自動查 groupId 並減少計數
socket.leave(`group:${groupId}`);
```

### 前端改動

**前端不需要任何改動。**

`lobby-update` 事件介面完全不變，前端只是收到更少的 topics（同 group 的），行為完全一致。

### 實施步驟

- [x] Step 1：更新 `types.ts`（加 `groupId` 到 Topic/User，加 `GroupStats` interface）
- [x] Step 2：更新 `topicManager.ts`（`createTopic` 加 `groupId` 參數，新增 `getGroupTopics`）
- [x] Step 3：重寫 `groupManager.ts`（加 `userGroupMap`，`assignUserToGroup(socketId)`，`getUserGroup`，`removeUserFromGroup(socketId)`）
- [x] Step 4：更新 `index.ts`（接入 GroupManager，`broadcastLobbyUpdate` → `broadcastGroupUpdate`）
- [x] Step 5：TypeScript build 零錯誤
- [ ] Step 6：本地測試（見下方測試方法）
- [ ] Step 7：更新 `.env` 設定 `MAX_GROUP_SIZE=200`, `MAX_GROUPS=20`

### 設計簡化決策

- `destroyChannel` 只廣播一次（host 的 groupId）
  - 原因：host 和 guest 必定同 group（看得到 topic 才能加入）
  - 計畫中「各廣播一次」是多餘的防禦性設計，已移除

---

## 本地測試方法（Phase 1 驗收）

### 環境設定

```bash
# 後端（開 terminal 1）
cd server && npm run dev

# 前端（開 terminal 2）
npm run dev
```

### 測試 1：基本流程（2 個視窗）

1. 開瀏覽器視窗 A，進入 `http://localhost:3000`，輸入 topic「A的話題」
2. 開瀏覽器視窗 B，進入 `http://localhost:3000`，輸入 topic「B的話題」
3. **預期**：A 和 B 都在 `lobby-1`，互相看得到對方的 topic
4. B 點擊 A 的 topic → A 的 logo 變彩虹 → A 點擊 logo → 雙方進入聊天
5. 傳訊息，確認雙向收到
6. 其中一方點 Leave → 另一方看到「Partner left」

**後端 log 確認**：
```
📥 用戶進入 lobby: xxx - "A的話題"
👤 用戶分配到 lobby-1 (1/200)
📡 Group 更新廣播 [lobby-1] (1 topics)
```

### 測試 2：Group 隔離（需手動調 MAX_GROUP_SIZE）

> 目的：驗證不同 group 的用戶互相看不到 topic

臨時把 `MAX_GROUP_SIZE=1` 讓每個 group 只裝 1 人：

```bash
# server/.env（或直接在 terminal 設）
MAX_GROUP_SIZE=1 npm run dev
```

1. 視窗 A 進入 lobby（分到 `lobby-1`）
2. 視窗 B 進入 lobby（`lobby-1` 已滿，分到 `lobby-2`）
3. **預期**：A 的 lobby 看不到 B 的 topic，B 的 lobby 看不到 A 的 topic
4. 後端 log 確認：A 在 `lobby-1`，B 在 `lobby-2`

### 測試 3：斷線清理

1. 視窗 A 進入 lobby
2. 直接關掉視窗 A（不點 Leave，模擬意外斷線）
3. **預期**：後端 log 出現 `❌ 用戶斷線`，Group 計數正確減 1
4. 視窗 B 的 lobby 列表中 A 的 topic 消失

### 測試 4：正常復原流程

1. A、B 進入聊天
2. A 點擊 Leave
3. **預期**：B 收到通知，雙方 topic 都變回綠色（available），可以繼續被加入

---

## Phase 2：部署上線（Phase 1 完成後）

### 平台選擇（免費優先）

| 服務 | 平台 | 說明 |
|------|------|------|
| Frontend | **Vercel** | 免費，Next.js 原生支援，自動 CI/CD |
| Backend | **Railway** | 免費 500 小時/月，512MB RAM，支援長連線 |

**為什麼後端不能用 Vercel**：Vercel 是 Serverless，有請求 timeout 限制，Socket.IO 長連線無法運作。

### 部署步驟

**後端（Railway）**：
1. `server/package.json` 確認 `build: tsc` 和 `start: node dist/index.js` 正確
2. Railway 新建 project → Deploy from GitHub → 選 `server/` 子目錄
3. 設環境變數：
   ```env
   PORT=3001
   NODE_ENV=production
   CLIENT_URL=https://your-app.vercel.app  ← Vercel 部署後填入
   MAX_GROUP_SIZE=200
   MAX_GROUPS=20
   ```

**前端（Vercel）**：
1. Vercel 連接 GitHub repo，選根目錄部署
2. 設環境變數：
   ```env
   NEXT_PUBLIC_SOCKET_URL=https://your-backend.railway.app  ← Railway 部署後填入
   ```
3. 部署後把 Vercel 網址填回 Railway 的 `CLIENT_URL`

---

## Phase 3：水平擴展（流量大了才做）

**觸發條件**：Railway 512MB RAM 接近上限，或需要 zero-downtime 部署。

### 需要的改動

**1. Redis Adapter（~10 行程式碼）**

讓多台 Socket.IO server 共享 room 狀態：

```typescript
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'ioredis';

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();
await Promise.all([pubClient.connect(), subClient.connect()]);
io.adapter(createAdapter(pubClient, subClient));
```

**2. GroupManager 改用 Redis Hash**

把 `groupStats` 和 `userGroupMap` 從 in-memory Map 改為 Redis，
讓多台機器共享同一份計數。

**3. Load Balancer 設 Sticky Session**

同一個 socket 的請求必須打到同一台機器（HTTP polling 握手需要）。
Railway 支援 sticky session，或改用 Nginx `ip_hash`。

**平台**：Railway Redis 免費 tier 25MB，足夠 Group 計數使用。

---

## 技術決策總結

| 決策 | 選擇 | 原因 |
|------|------|------|
| Group 對用戶透明 | ✅ 是 | 純後端負載機制，用戶無感 |
| Group 隔離等級 | Lobby 列表 | 聊天本身點對點，天然跨 group 沒問題 |
| Group 分配策略 | Pack-first | 讓已有人的 group 先填滿，用戶體驗更好 |
| Phase 1 需要 Redis | ❌ 否 | 單台 in-memory 足夠 |
| Phase 1 需要 DB | ❌ 否 | 狀態全是 session 級別 |
| Phase 3 需要 Redis | ✅ 是 | 多台機器共享 room 狀態和 Group 計數 |
