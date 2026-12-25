import { useEffect, useMemo } from "react";
import {
  useLLMChatSession,
  type LLMChatTurnResult
} from "react-native-executorch";

import type { Character } from "../types/character";
import type { ChatMessage } from "../types/chat";
import { CHAT_MODEL } from "./modelConfig";
import { createCharacterSystemPrompt } from "./prompts";

type SendMessage = (
  text: string,
  onToken: (token: string) => void
) => Promise<LLMChatTurnResult>;

type Props = {
  character: Character;
  messages: ChatMessage[];
  onReady: (send: SendMessage | null) => void;
  onStatus: (status: {
    ready: boolean;
    progress: number;
    error?: string;
  }) => void;
};

export default function AIChatEngine({
  character,
  messages,
  onReady,
  onStatus,
}: Props) {
  // Capture existing messages only when the engine is first mounted.
  const initialMessages = useMemo(
    () => [
      {
        role: "system" as const,
        content: createCharacterSystemPrompt(character),
      },
      ...messages.slice(-12).map((message) => ({
        role: message.sender === "user"
          ? ("user" as const)
          : ("assistant" as const),
        content: message.text,
      })),
    ],
    []
  );

  const options = useMemo(
    () => ({
      initialMessages,
      generationConfig: {
        temperature: 0.8,
        maxNewTokens: 256,
      },
    }),
    [initialMessages]
  );

  const session = useLLMChatSession(
    CHAT_MODEL,
    options
  );

useEffect(() => {
  console.log("===== EXECUTORCH STATUS =====");
  console.log("Download progress:", session.downloadProgress);
  console.log("Is ready:", session.isReady);
  console.log("Has sendMessage:", !!session.sendMessage);
  console.log("Error:", session.error);

  onStatus({
    ready: session.isReady,
    progress: session.downloadProgress,
    error: session.error?.message,
  });

  if (session.isReady && session.sendMessage) {
    const send: SendMessage = async (text, onToken) => {
      const result = await session.sendMessage!(text, onToken);

      if (!result) {
        throw new Error("AI session is not ready.");
      }

      return result;
    };

    onReady(send);
  } else {
    onReady(null);
  }
}, [
  session.isReady,
  session.downloadProgress,
  session.error,
  session.sendMessage,
  onReady,
  onStatus,
]);

  return null;
}