/**
 * PingTalk 顏色配置
 * 集中管理應用程式的所有顏色
 */

export const colors = {
  // 主要品牌色
  primary: {
    light: "#3B6D6F",    // 主要品牌色（亮色模式）
    dark: "#3B6D6F",     // 主要品牌色（深色模式）
  },

  // 深色調品牌色
  primaryDark: {
    light: "#0E2C2D",    // 深色品牌色（亮色模式）
    dark: "#5A9FA3",     // 深色品牌色調整（深色模式）
  },

  // 淺色調品牌色
  primaryLight: {
    light: "#DEE6E2",    // 淺色背景
    dark: "#374151",     // 深色模式等效色
  },

  // 背景色
  background: {
    primary: {
      light: "#FFFFFF",   // 主背景 - 白色
      dark: "#333333",    // 主背景 - 深藍
    },
    secondary: {
      light: "#F3F4F6",   // 次要背景 - 淺灰
      dark: "#030712",    // 次要背景 - 極深灰
    },
    tertiary: {
      light: "#F9FAFB",   // 第三層背景
      dark: "#1F2937",    // 第三層背景
    },
  },

  // 文字色
  text: {
    primary: {
      light: "#0E2C2D",   // 主要文字 - 深色
      dark: "#FFFFFF",    // 主要文字 - 白色
    },
    secondary: {
      light: "#4B5563",   // 次要文字 - 灰色
      dark: "#9CA3AF",    // 次要文字 - 淺灰
    },
    tertiary: {
      light: "#6B7280",   // 第三層文字
      dark: "#6B7280",    // 第三層文字
    },
    muted: {
      light: "#072425",   // 淡化文字
      dark: "#9CA3AF",    // 淡化文字
    },
  },

  // 邊框色
  border: {
    light: "#E5E7EB",     // 亮色邊框
    dark: "#374151",      // 深色邊框
    accent: {
      light: "#FCD34D",   // 強調邊框 - 琥珀色
      dark: "#FCD34D",    // 強調邊框
    },
  },

  // 互動元素（按鈕、懸停等）
  interactive: {
    hover: {
      light: "#F3F4F6",   // 懸停背景 - 淺灰
      dark: "#374151",    // 懸停背景 - 深灰
    },
    active: {
      light: "#E5E7EB",   // 按下背景
      dark: "#4B5563",    // 按下背景
    },
  },

  // 狀態色
  status: {
    success: {
      light: "#10B981",   // 成功 - 綠色
      dark: "#34D399",    // 成功 - 淺綠
    },
    error: {
      light: "#EF4444",   // 錯誤 - 紅色
      dark: "#F87171",    // 錯誤 - 淺紅
    },
    warning: {
      light: "#F59E0B",   // 警告 - 橙色
      dark: "#FBBF24",    // 警告 - 淺橙
    },
    info: {
      light: "#3B82F6",   // 資訊 - 藍色
      dark: "#60A5FA",    // 資訊 - 淺藍
    },
    active: {
      light: "#EF4444",   // 活躍指示器
      dark: "#EF4444",    // 活躍指示器
    },
  },

  // 聊天泡泡
  chat: {
    bubble: {
      me: {
        light: "#3B6D6F",   // 我的訊息泡泡
        dark: "#3B6D6F",    // 我的訊息泡泡
      },
      other: {
        light: "#DEE6E2",   // 對方訊息泡泡
        dark: "#374151",    // 對方訊息泡泡
      },
    },
    text: {
      me: {
        light: "#FFFFFF",   // 我的訊息文字
        dark: "#FFFFFF",    // 我的訊息文字
      },
      other: {
        light: "#0E2C2D",   // 對方訊息文字
        dark: "#FFFFFF",    // 對方訊息文字
      },
    },
  },

  // 遮罩/疊加層
  overlay: {
    light: "rgba(0, 0, 0, 0.3)",   // 亮色遮罩
    dark: "rgba(0, 0, 0, 0.5)",    // 深色遮罩
  },

  // 輸入框
  input: {
    background: {
      light: "#D1D5DB",   // 輸入框背景
      dark: "#374151",    // 輸入框背景
    },
    placeholder: {
      light: "#9CA3AF",   // placeholder 文字
      dark: "#6B7280",    // placeholder 文字
    },
  },
} as const;

// 導出類型
export type ColorConfig = typeof colors;
