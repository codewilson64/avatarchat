import type { ChatMessage } from "../types/chat";

export const chatMessages: Record<string, ChatMessage[]> = {
  luna: [
    {
      id: "1",
      sender: "character",
      text: "Hey! I've been waiting for you. ✨",
      time: "10:30",
    },
  ],

  aria: [
    {
      id: "1",
      sender: "character",
      text: "Hello there. It's lovely to see you again. 💜",
      time: "10:30",
    },
  ],

  mika: [
    {
      id: "1",
      sender: "character",
      text: "Hiiii!! You're finally here! 🥰",
      time: "10:30",
    },
  ],
};
