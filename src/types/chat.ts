export type ChatMessage = {
  id: string;
  sender: "user" | "character";
  text: string;
  time: string;
};

export type RecentChat = {
  character_id: string;
  text: string;
  sender: "user" | "character";
  time: string;
  created_at: number;
};