# PingTalk 顏色配置系統

## 概述

所有顏色都集中在 `colors.ts` 和 `globals.css` 中管理，方便統一修改和維護主題。

## 使用方式

### 1. 在 TypeScript/TSX 中使用

```tsx
import { colors } from '@/config/colors';

// 使用顏色值
const MyComponent = () => {
  return (
    <div style={{ backgroundColor: colors.primary.light }}>
      主要品牌色
    </div>
  );
};
```

### 2. 在 Tailwind CSS 中使用 CSS 變數

推薦使用 CSS 變數，這樣會自動支援深色模式：

```tsx
// ✅ 推薦：使用 CSS 變數（自動支援深色模式）
<div className="bg-[var(--primary)] text-white">
  主要品牌色
</div>

// ✅ 使用 Tailwind 擴展的顏色
<div className="bg-primary-dark text-white">
  深色品牌色
</div>

// ❌ 不推薦：硬編碼顏色值
<div className="bg-[#3B6D6F]">
  硬編碼顏色
</div>
```

### 3. 常用 CSS 變數列表

| 變數名稱 | 用途 | 亮色模式 | 深色模式 |
|---------|------|---------|---------|
| `--primary` | 主要品牌色 | #3B6D6F | #3B6D6F |
| `--primary-dark` | 深色品牌色 | #0E2C2D | #5A9FA3 |
| `--primary-light` | 淺色品牌色 | #DEE6E2 | #374151 |
| `--bg-primary` | 主背景 | #FFFFFF | #111827 |
| `--bg-secondary` | 次要背景 | #F3F4F6 | #030712 |
| `--text-primary` | 主要文字 | #0E2C2D | #FFFFFF |
| `--text-secondary` | 次要文字 | #4B5563 | #9CA3AF |
| `--border` | 邊框 | #E5E7EB | #374151 |
| `--status-error` | 錯誤狀態 | #EF4444 | #F87171 |
| `--chat-bubble-me` | 我的訊息泡泡 | #3B6D6F | #3B6D6F |
| `--chat-bubble-other` | 對方訊息泡泡 | #DEE6E2 | #374151 |

### 4. 使用範例

#### 按鈕組件
```tsx
<button className="bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white px-4 py-2 rounded">
  主要按鈕
</button>
```

#### 卡片組件
```tsx
<div className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg p-4">
  <h2 className="text-[var(--text-primary)]">標題</h2>
  <p className="text-[var(--text-secondary)]">內容</p>
</div>
```

#### 聊天泡泡
```tsx
// 我的訊息
<div className="bg-[var(--chat-bubble-me)] text-[var(--chat-text-me)] rounded-2xl p-3">
  我的訊息
</div>

// 對方訊息
<div className="bg-[var(--chat-bubble-other)] text-[var(--chat-text-other)] rounded-2xl p-3">
  對方訊息
</div>
```

## 修改顏色主題

### 修改整體配色

1. 編輯 `src/config/colors.ts` - TypeScript 顏色定義
2. 編輯 `src/app/globals.css` - CSS 變數定義

### 只修改深色模式

編輯 `globals.css` 中的 `@media (prefers-color-scheme: dark)` 區塊：

```css
@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #111827;  /* 修改深色模式的主背景 */
    --text-primary: #FFFFFF; /* 修改深色模式的主要文字色 */
  }
}
```

## 顏色分類

### 品牌色
- `primary` - 主要品牌色（#3B6D6F）
- `primary-dark` - 深色品牌色（#0E2C2D）
- `primary-light` - 淺色品牌色（#DEE6E2）

### 背景色
- `bg-primary` - 主背景
- `bg-secondary` - 次要背景
- `bg-tertiary` - 第三層背景

### 文字色
- `text-primary` - 主要文字
- `text-secondary` - 次要文字
- `text-tertiary` - 第三層文字
- `text-muted` - 淡化文字

### 狀態色
- `status-success` - 成功（綠色）
- `status-error` - 錯誤（紅色）
- `status-warning` - 警告（橙色）
- `status-info` - 資訊（藍色）
- `status-active` - 活躍指示器（紅色）

### 互動元素
- `interactive-hover` - 懸停狀態
- `interactive-active` - 按下狀態

## 最佳實踐

1. ✅ **使用 CSS 變數** - 自動支援深色模式切換
2. ✅ **語義化命名** - 使用 `--primary`、`--text-primary` 等語義化名稱
3. ✅ **集中管理** - 所有顏色都在配置文件中定義
4. ❌ **避免硬編碼** - 不要直接在組件中寫 `#3B6D6F`
5. ❌ **避免重複定義** - 統一使用配置文件中的顏色

## 遷移現有代碼

將現有的硬編碼顏色替換為 CSS 變數：

```tsx
// 之前
<div className="bg-white dark:bg-gray-900">

// 之後
<div className="bg-[var(--bg-primary)]">

// 或者使用 Tailwind 類別（需要先在 Tailwind 配置中定義）
<div className="bg-primary">
```
