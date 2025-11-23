"use client";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "確認離開",
  message = "您確定要離開這個對話嗎？",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 模糊背景遮罩 */}
      <div
        className="absolute inset-0 backdrop-blur-sm bg-[var(--overlay)]"
        onClick={onClose}
      />

      {/* Dialog 內容 */}
      <div className="relative bg-[var(--bg-primary)] rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4 animate-scale-in">
        <h3 className="font-inria font-bold text-xl text-[var(--text-primary)] mb-2">
          {title}
        </h3>
        <p className="font-inria text-[var(--text-secondary)] mb-6">
          {message}
        </p>

        {/* 按鈕區 */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full font-inria text-[var(--text-secondary)] hover:bg-[var(--interactive-hover)] transition-colors"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2 rounded-full bg-[var(--status-error)] hover:opacity-90 text-white font-inria transition-colors"
          >
            離開
          </button>
        </div>
      </div>
    </div>
  );
}
