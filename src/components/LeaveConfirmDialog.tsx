'use client';

interface LeaveConfirmDialogProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function LeaveConfirmDialog({
  isOpen,
  onCancel,
  onConfirm,
}: LeaveConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Dialog */}
      <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 max-w-sm w-full mx-4">
        {/* Title */}
        <h2 className="font-inria text-2xl text-[var(--text-primary)] text-center mb-4">
          Do you want to leave?
        </h2>

        {/* Description */}
        <p className="font-inria text-sm text-[var(--text-secondary)] text-center mb-8">
          No chat records will be left after leaving
        </p>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={onCancel}
            className="px-8 py-3 rounded-full font-inria text-[var(--text-primary)] hover:bg-[var(--interactive-hover)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-8 py-3 rounded-full bg-[var(--primary-dark)] text-white font-inria hover:opacity-90 transition-opacity"
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}
