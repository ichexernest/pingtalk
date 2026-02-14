# PingTalk

基於 Topic 的匿名即時聊天應用

## 文檔

- **[系統設計.md](系統設計.md)** - 整體架構和設計理念
- **[前端機制.md](前端機制.md)** - Frontend 實現細節
- **[後端機制.md](後端機制.md)** - Backend 實現細節

## 快速開始

### 啟動後端
```bash
cd server
npm install
npm run dev
```
服務運行在: http://localhost:3001

### 啟動前端
```bash
npm install
npm run dev
```
服務運行在: http://localhost:3000

## 技術棧

- **後端**: Socket.IO 4.7.5 + Express + TypeScript
- **前端**: Next.js 16 + React 19 + Zustand + TypeScript

## 核心特色

- 🎨 基於 Topic 的匿名配對
- 💬 實時 1v1 聊天
- 🌈 彩虹 Logo 警示系統
- 🟢🟡🔴 三色燈號狀態
- 🌙 Dark/Light 主題切換
