import NavBar from "@/components/NavBar";

export default function ChatPage() {
  // 模擬聊天訊息資料
  const messages = [
    { id: 1, text: "Hey! What do you think about AI in education?", sender: "other", time: "10:30" },
    { id: 2, text: "I think it's really promising! It can personalize learning for each student.", sender: "me", time: "10:32" },
    { id: 3, text: "That's a great point. But what about the ethical concerns?", sender: "other", time: "10:33" },
    { id: 4, text: "True, we need to be careful about data privacy and bias in algorithms.", sender: "me", time: "10:35" },
    { id: 5, text: "Exactly! Also, teachers shouldn't be replaced by AI.", sender: "other", time: "10:36" },
    { id: 6, text: "Agreed. AI should augment teachers, not replace them. It's a tool to help, not a substitute.", sender: "me", time: "10:38" },
    { id: 7, text: "What are your thoughts on climate change solutions?", sender: "other", time: "10:40" },
    { id: 8, text: "I believe renewable energy is key. Solar and wind power are becoming more affordable.", sender: "me", time: "10:42" },
    { id: 9, text: "Absolutely! But we also need to focus on reducing consumption and waste.", sender: "other", time: "10:44" },
    { id: 10, text: "Good point. Individual actions matter too, not just policy changes.", sender: "me", time: "10:45" },
    { id: 11, text: "Speaking of policies, what do you think about carbon taxes?", sender: "other", time: "10:47" },
    { id: 12, text: "I think they can be effective if implemented properly. They create economic incentives for businesses to reduce emissions.", sender: "me", time: "10:50" },
    { id: 13, text: "True, but they can also be regressive if not designed carefully.", sender: "other", time: "10:52" },
    { id: 14, text: "That's why revenue recycling is important - using the tax revenue to support low-income households.", sender: "me", time: "10:54" },
    { id: 15, text: "Makes sense. What about electric vehicles? Are they really the solution?", sender: "other", time: "10:56" },
    { id: 16, text: "They're part of the solution, but we also need better public transportation and walkable cities.", sender: "me", time: "10:58" },
    { id: 17, text: "Agreed! Urban planning is so important but often overlooked.", sender: "other", time: "11:00" },
    { id: 18, text: "Exactly. We need a holistic approach to climate action.", sender: "me", time: "11:02" },
    { id: 19, text: "On a different note, how do you feel about remote work becoming the norm?", sender: "other", time: "11:05" },
    { id: 20, text: "I love the flexibility! But I do miss the in-person collaboration sometimes.", sender: "me", time: "11:07" },
    { id: 21, text: "Same here. Finding the right balance is key.", sender: "other", time: "11:09" },
    { id: 22, text: "Hybrid models seem to work well for many companies.", sender: "me", time: "11:11" },
    { id: 23, text: "True, though it requires good communication tools and practices.", sender: "other", time: "11:13" },
    { id: 24, text: "Definitely. Clear expectations and regular check-ins are essential.", sender: "me", time: "11:15" },
  ];

  return (
    <div className="h-screen bg-[var(--bg-secondary)] flex flex-col">
      {/* Header - 固定在頂部 */}
      <NavBar
        title="AI in Education"
        subtitle="5 participants online"
        showLeaveButton={true}
        backHref="/lobby"
      />

      {/* Chat Messages - 可滾動區域 */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === "me" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[70%] ${
                message.sender === "me"
                  ? "bg-[var(--chat-bubble-me)] text-[var(--chat-text-me)]"
                  : "bg-[var(--chat-bubble-other)] text-[var(--chat-text-other)]"
              } rounded-2xl px-4 py-2 shadow-sm`}
            >
              <p className="font-inria text-sm leading-relaxed">{message.text}</p>
              <span
                className={`text-xs mt-1 block ${
                  message.sender === "me" ? "text-white/70" : "text-[var(--text-secondary)]"
                }`}
              >
                {message.time}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Input Area - 固定在底部 */}
      <div className="sticky bottom-0 backdrop-blur-lg bg-[var(--bg-primary)]/80 border-t border-[var(--border)]/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 rounded-full bg-[var(--input-bg)] text-[var(--text-primary)] placeholder:text-[var(--input-placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] font-inria"
          />
          <button className="w-10 h-10 rounded-full bg-[var(--primary-dark)] text-white flex items-center justify-center transition-colors hover:opacity-90">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
