import type { ChatMessage } from "../types/chat";

export const chatMessages: Record<string, ChatMessage[]> = {
  luna: [
    {
      id: "1",
      sender: "character",
      text: "Hey! I've been waiting for you. ✨",
      time: "10:30",
    },
    {
      id: "2",
      sender: "user",
      text: "Hey Luna! What are you doing?",
      time: "10:31",
    },
    {
      id: "3",
      sender: "character",
      text: "Just looking at the stars and wondering about the universe. 🌙",
      time: "10:31",
    },
    {
      id: "4",
      sender: "character",
      text: "Have you ever wondered how big the universe really is?",
      time: "10:32",
    },
  ],

  aria: [
    {
      id: "1",
      sender: "character",
      text: "Hello there. It's lovely to see you again. 💜",
      time: "10:30",
    },
    {
      id: "2",
      sender: "user",
      text: "How has your day been?",
      time: "10:31",
    },
    {
      id: "3",
      sender: "character",
      text: "Quite peaceful, actually. I've been enjoying a little quiet time.",
      time: "10:32",
    },
  ],

  mika: [
    {
      id: "1",
      sender: "character",
      text: "Hiiii!! You're finally here! 🥰",
      time: "10:30",
    },
    {
      id: "2",
      sender: "user",
      text: "Haha, what's up Mika?",
      time: "10:31",
    },
    {
      id: "3",
      sender: "character",
      text: "Nothing much! I was just thinking about what fun things we could do today!",
      time: "10:32",
    },
  ],
};
