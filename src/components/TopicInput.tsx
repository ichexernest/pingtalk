"use client";

import { useState, useRef, useEffect } from "react";

interface TopicInputProps {
  maxLength?: number;
  placeholder?: string;
  onTopicChange?: (topic: string) => void;
}

export default function TopicInput({
  maxLength = 300,
  placeholder = "Enter your topic here...",
  onTopicChange
}: TopicInputProps) {
  const [topic, setTopic] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自動調整高度
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [topic]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value.slice(0, maxLength);
    setTopic(newValue);
    onTopicChange?.(newValue);
  };

  // Enter 不換行（送出由外層按鈕負責）
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
  };

  return (
    <div className="w-full px-6 my-18 flex flex-col items-center gap-2">
      <textarea
        ref={textareaRef}
        className="w-full text-center text-lg font-inria text-text-primary bg-transparent border-none focus:outline-none resize-none overflow-hidden placeholder:text-(--input-placeholder) leading-relaxed"
        placeholder={placeholder}
        value={topic}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        maxLength={maxLength}
        rows={1}
      />

      <span className={`text-sm font-inria ${topic.length >= maxLength ? 'text-status-error' : 'text-text-tertiary'}`}>
        {topic.length}/{maxLength}
      </span>
    </div>
  );
}
