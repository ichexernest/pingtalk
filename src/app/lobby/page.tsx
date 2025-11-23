import TopicInput from "@/components/TopicInput";
import NavBar from "@/components/NavBar";
import Link from "next/link";

export default function Home() {
  const example = [
    "Discuss the future of AI in education.",
    "Share your thoughts on climate change solutions.",
    "What are the best practices for remote work?",
    "How can we improve mental health awareness?",
    "Debate the pros and cons of electric vehicles.",
       "Discuss the future of AI in education.",
    "Share your thoughts on climate change solutions.",
    "What are the best practices for remote work?",
    "How can we improve mental health awareness?",
    "Debate the pros and cons of electric vehicles.",
       "Discuss the future of AI in education.",
    "Share your thoughts on climate change solutions.",
    "What are the best practices for remote work?",
    "How can we improve mental health awareness?",
    "Debate the pros and cons of electric vehicles.",
       "Discuss the future of AI in education.",
    "Share your thoughts on climate change solutions.",
    "What are the best practices for remote work?",
    "How can we improve mental health awareness?",
    "Debate the pros and cons of electric vehicles.",
       "Discuss the future of AI in education.",
    "Share your thoughts on climate change solutions.",
    "What are the best practices for remote work?",
    "How can we improve mental health awareness?",
    "Debate the pros and cons of electric vehicles.",

  ];
  const isActive = "bg-[var(--status-active)]";

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] transition-colors flex flex-col">
      <NavBar
        title="Topic Lobby"
        subtitle="Choose a topic to discuss"
        showBackButton={true}
        backHref="/"
      />
      <div className="container mx-auto flex flex-col items-center p-4 overflow-auto flex-1">
        {example.map((item, index) => (
          <Link
            key={index}
            href="/chat"
            className="font-inria text-[var(--text-secondary)] p-6 border-b border-[var(--border)] w-full flex justify-start items-center hover:bg-[var(--interactive-hover)] transition-colors cursor-pointer"
          >
            <div className={`h-2 w-2 rounded-full mr-4 ${isActive}`}></div>
            {item}
          </Link>
        ))}
      </div>
    </div>
  );
}
