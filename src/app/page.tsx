import TopicInput from "@/components/TopicInput";

export default function Home() {

  const example = [
    "Discuss the future of AI in education.",
    "Share your thoughts on climate change solutions.",
    "What are the best practices for remote work?",
    "How can we improve mental health awareness?",
    "Debate the pros and cons of electric vehicles.",
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] transition-colors">
      {/* 主容器 */}
      <div className="container mx-auto flex flex-col items-center px-4 py-16">

        {/* 標題區 - 使用 Leckerli One */}
        <h1 className="font-leckerli text-6xl text-[var(--text-primary)] mb-8 text-center">
          Welcome to PingTalk
        </h1>

        <p className="font-inria text-center text-[var(--text-muted)]/60 leading-relaxed mb-4">
          Create a topic to get started
        </p>

        {/* Topic Input Component */}
        <TopicInput maxLength={300} />

        <p className="font-inria text-[var(--text-secondary)] leading-relaxed mb-4">
          You can try to chat with...
        </p>

        {example.map((item, index) => (
          <p key={index} className="font-inria text-[var(--text-secondary)] leading-relaxed">
            "{item}"
          </p>
        ))}

        <button className="font-inria mt-6 py-4 px-4 w-xl text-xl bg-[var(--primary-dark)] text-white rounded-full hover:opacity-90 transition-all">
          Start
        </button>

      </div>
    </div>
  );
}
