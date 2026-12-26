import { useEffect, useMemo, useRef } from "react";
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

  const startTimeRef = useRef<number | null>(null);
  const downloadFinishedRef = useRef<number | null>(null)
  const measurementFinishedRef = useRef(false);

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
    // Start measurement when the engine mounts.
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();

      console.log("========== AI LOADING MEASUREMENT ==========");
      console.log("Loading started");
    }

    // Record download completion.
    if (
      session.downloadProgress >= 100 &&
      downloadFinishedRef.current === null
    ) {
      downloadFinishedRef.current = Date.now();

      const downloadTime = (downloadFinishedRef.current - startTimeRef.current) / 1000;

      console.log(`DOWNLOAD COMPLETED: ${downloadTime.toFixed(2)} seconds`);
    }

    // Record when the model is ready.
    if (
      session.isReady &&
      downloadFinishedRef.current !== null &&
      !measurementFinishedRef.current
    ) {
      measurementFinishedRef.current = true;

      const readyTime = Date.now();

      const downloadTime = (downloadFinishedRef.current - startTimeRef.current!) / 1000;
      const initializationTime = (readyTime - downloadFinishedRef.current) / 1000;
      const totalTime = (readyTime - startTimeRef.current!) / 1000;

      console.log("========== LOADING RESULTS ==========");
      console.log(`Download time: ${downloadTime.toFixed(2)} seconds`);
      console.log(`Initialization time: ${initializationTime.toFixed(2)} seconds`);
      console.log(`Total loading time: ${totalTime.toFixed(2)} seconds`);
      console.log("=====================================");
    }

    if (session.error) {
      console.log("AI LOADING ERROR:", session.error.message);
    }
  }, [
    session.downloadProgress,
    session.isReady,
    session.error,
  ]);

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