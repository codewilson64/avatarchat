import React, {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
} from "react";

import { useLLMChatSession, type LLMChatTurnResult } from "react-native-executorch";

import { CHAT_MODEL, GENERATION_CONFIG } from "./modelConfig";
import { createCharacterSystemPrompt } from "./prompts";

import type { Character } from "../types/character";
import type { ChatMessage } from "../types/chat";

type AIContextType = {
  isReady: boolean;
  downloadProgress: number;
  error?: string;
  sendCharacterMessage: (
    character: Character,
    history: ChatMessage[],
    text: string,
    onToken: (token: string) => void
  ) => Promise<LLMChatTurnResult>;
};

const AIContext = createContext<AIContextType | null>(null);

export function AIProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionOptions = useMemo(
    () => ({
        initialMessages: [
        {
            role: "system" as const,
            content:
            "You are a conversational roleplay assistant. Follow the character instructions provided in each request. Never mix identities or conversation histories between characters.",
        },
        ],
        generationConfig: GENERATION_CONFIG,
        resetOnTurn: true,
    }),
    []
    );

  const session = useLLMChatSession(CHAT_MODEL, sessionOptions);

  const busyRef = useRef(false);

  const sendCharacterMessage = useCallback(
    async (
      character: Character,
      history: ChatMessage[],
      text: string,
      onToken: (token: string) => void
    ) => {
      if (!session.isReady || !session.sendMessage) {
        throw new Error("AI model is not ready.");
      }

      if (busyRef.current) {
        throw new Error("The AI is currently generating another response.");
      }

      busyRef.current = true;

      try {
        const transcript = history
          .slice(-12)
          .map((message) => {
            const speaker =
              message.sender === "user"
                ? "User"
                : character.name;

            return `${speaker}: ${message.text}`;
          })
          .join("\n");

        const prompt = `
            ${createCharacterSystemPrompt(character)}

            PREVIOUS CONVERSATION:
            ${transcript || "No previous conversation."}

            NEW USER MESSAGE:
            ${text}

            Respond naturally as ${character.name}.
            Do not repeat the conversation transcript.
            `;

        const result = await session.sendMessage(
          prompt,
          onToken
        );

        if (!result) {
          throw new Error("AI session is not available.");
        }

        return result;
      } finally {
        busyRef.current = false;
      }
    },
    [session.isReady, session.sendMessage]
  );

  const value = useMemo(
    () => ({
      isReady: session.isReady,
      downloadProgress: session.downloadProgress,
      error: session.error?.message,
      sendCharacterMessage,
    }),
    [
      session.isReady,
      session.downloadProgress,
      session.error,
      sendCharacterMessage,
    ]
  );

  return (
    <AIContext.Provider value={value}>
      {children}
    </AIContext.Provider>
  );
}

export function useAI() {
  const context = useContext(AIContext);

  if (!context) {
    throw new Error("useAI must be used inside AIProvider.");
  }

  return context;
}