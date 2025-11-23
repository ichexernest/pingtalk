"use client";

import { useState } from "react";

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

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value.slice(0, maxLength);
    setTopic(newValue);
    onTopicChange?.(newValue);
  };

  return (
    <div className="w-full max-w-2xl mb-8">
      <textarea
        className="w-full px-4 py-3 text-lg font-inria text-[var(--text-primary)] bg-transparent border-0 focus:outline-none resize-none placeholder:text-[var(--input-placeholder)]"
        placeholder={placeholder}
        value={topic}
        onChange={handleChange}
        maxLength={maxLength}
        rows={3}
      />
      <div className="flex justify-end">
        <span className={`text-sm font-inria ${topic.length >= maxLength ? 'text-[var(--status-error)]' : 'text-[var(--text-tertiary)]'}`}>
          {topic.length}/{maxLength}
        </span>
      </div>
    </div>
  );
}
