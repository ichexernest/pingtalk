# PingTalk Server

Socket.IO 後端服務器，負責實時通訊和 Group 管理。

## 📁 項目結構

```
server/
├── src/
│   ├── index.ts              # 主服務器
│   ├── types.ts              # TypeScript 類型定義
│   └── utils/
│       └── groupManager.ts   # Group 管理系統
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 快速開始

### 1. 安裝依賴

```bash
cd server
npm install
```

### 2. 配置環境變數（可選）

複製 `.env.example` 為 `.env`：

```bash
cp .env.example .env
```

編輯 `.env`：

```env
PORT=3001
CLIENT_URL=http://localhost:3000
MAX_GROUP_SIZE=200
MAX_GROUPS=100
```

### 3. 啟動開發服務器

```bash
npm run dev
```

服務器將在 `http://localhost:3001` 啟動。

### 4. 構建生產版本

```bash
npm run build  # 編譯 TypeScript
npm start      # 運行編譯後的代碼
```

## 📡 API 端點

### 健康檢查

```
GET http://localhost:3001/health
```

返回服務器狀態和統計信息：

```json
{
  "status": "healthy",
  "uptime": 123.45,
  "totalUsers": 42,
  "totalGroups": 3,
  "maxGroups": 100,
  "maxGroupSize": 200,
  "groups": [
    { "id": "lobby-1", "count": 15, "limit": 200 },
    { "id": "lobby-2", "count": 20, "limit": 200 },
    { "id": "lobby-3", "count": 7, "limit": 200 }
  ]
}
```

## 🔌 Socket.IO 事件

### 客戶端 → 服務器

| 事件名 | 參數 | 說明 |
|--------|------|------|
| `enter-lobby` | `{ topic, username? }` | 用戶進入大廳 |
| `request-join-room` | `{ targetUserId }` | 請求加入某用戶的房間 |
| `respond-join-request` | `{ guestId, accept }` | 響應加入請求 |
| `send-message` | `{ channelId, text }` | 發送聊天訊息 |
| `leave-chat` | `{ channelId }` | 離開聊天 |

### 服務器 → 客戶端

| 事件名 | 參數 | 說明 |
|--------|------|------|
| `lobby-update` | `{ groupId, users, totalCount }` | 大廳用戶列表更新 |
| `join-request` | `{ from: { id, username, topic } }` | 收到加入請求 |
| `request-sent` | `{ to: username }` | 請求已發送 |
| `join-rejected` | `{ by: username }` | 請求被拒絕 |
| `chat-started` | `{ channelId, partner }` | 聊天開始 |
| `new-message` | `{ id, channelId, sender, text, timestamp }` | 新訊息 |
| `chat-ended` | `{ endedBy }` | 聊天結束 |
| `partner-disconnected` | `{}` | 對方斷線 |
| `error` | `{ message }` | 錯誤訊息 |

## 🧪 測試連接

### 使用 Socket.IO Client (Node.js)

創建測試文件 `test-client.js`：

```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:3001');

socket.on('connect', () => {
  console.log('✅ 已連接:', socket.id);

  // 進入大廳
  socket.emit('enter-lobby', {
    topic: 'Test Topic',
    username: 'TestUser',
  });
});

socket.on('lobby-update', (data) => {
  console.log('📊 大廳更新:', data);
});

socket.on('disconnect', () => {
  console.log('❌ 已斷線');
});
```

運行：

```bash
node test-client.js
```

### 使用瀏覽器控制台

```javascript
const socket = io('http://localhost:3001');

socket.on('connect', () => {
  console.log('Connected:', socket.id);
  socket.emit('enter-lobby', { topic: 'Browser Test', username: 'BrowserUser' });
});

socket.on('lobby-update', (data) => console.log('Lobby Update:', data));
```

## 📊 Group 管理邏輯

### 自動分配策略

1. **策略 1**: 遍歷現有 Group，找到第一個未滿的（< 200 人）
2. **策略 2**: 如果所有 Group 都滿了，創建新的 Group
3. **策略 3**: 達到最大 Group 數量時，分配到人數最少的 Group

### Group ID 格式

- `lobby-1`, `lobby-2`, `lobby-3`, ...
- 預設創建 3 個初始 Group
- 最多支持 100 個 Group（可配置）

### 自動清理

- 當 Group 人數降為 0 且 Group 數量 > 5 時
- 非前 3 個基礎 Group 會被自動清理

## 🔍 調試

### 查看所有連接的用戶

```bash
# 在服務器代碼中添加：
console.log('Users:', Array.from(users.values()));
```

### 查看所有活躍的 Channel

```bash
console.log('Channels:', Array.from(channels.values()));
```

### 啟用詳細日誌

Socket.IO 內建日誌：

```bash
DEBUG=socket.io:* npm run dev
```

## 📝 開發備註

### 內存使用

- 每個用戶約 200 bytes
- 2,000 用戶 ≈ 400 KB
- 10,000 用戶 ≈ 2 MB

### 性能考量

- 單服務器支持 10,000+ 並發連接
- 如需擴展，可使用 Redis Adapter

### 未來擴展

如需多服務器部署：

```bash
npm install @socket.io/redis-adapter redis
```

```typescript
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient({ url: 'redis://localhost:6379' });
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));
```

## 🐛 常見問題

### Q: 無法連接？

A: 檢查：
1. 服務器是否啟動（`npm run dev`）
2. 端口是否被佔用
3. CORS 配置是否正確

### Q: Group 不會自動分配？

A: 確保 `initGroupManager()` 已執行

### Q: Channel 沒有銷毀？

A: 檢查雙方是否都發送了 `leave-chat` 事件或斷線

## 📄 License

MIT
