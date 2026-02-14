/**
 * Example topics for PingTalk
 * Hoisted outside components for better performance (rendering-hoist-jsx)
 */

export const EXAMPLE_TOPICS = [
  "Discuss the future of AI in education.",
  "Share your thoughts on climate change solutions.",
  "What are the best practices for remote work?",
  "How can we improve mental health awareness?",
  "Debate the pros and cons of electric vehicles.",
] as const;

/**
 * Mock chat messages for demo
 */
export const MOCK_CHAT_MESSAGES = [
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
] as const;
