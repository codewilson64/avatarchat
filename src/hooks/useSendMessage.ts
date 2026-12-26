import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LLMChatTurnResult } from "react-native-executorch";

import { saveChatMessage, updateChatMessageStatus } from "@/database/chatDatabase";
import type { ChatMessage } from "../types/chat";

type AISendMessage = (
  text: string,
  onToken: (token: string) => void
) => Promise<LLMChatTurnResult>;

interface UseSendMessageParams {
  characterId: string;
  sendAI: AISendMessage | null;
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  setInput: Dispatch<SetStateAction<string>>;
  setIsGenerating: Dispatch<SetStateAction<boolean>>;
  setStreamingText: Dispatch<SetStateAction<string>>;
  setAIError: Dispatch<SetStateAction<string | undefined>>;
}

interface PendingMessage {
  id: string;
  text: string;
  saved: Promise<void>;
}

const getCurrentTime = () =>
  new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

export function useSendMessage({
  characterId,
  sendAI,
  setMessages,
  setInput,
  setIsGenerating,
  setStreamingText,
  setAIError,
}: UseSendMessageParams) {
  const queueRef = useRef<PendingMessage[]>([]);
  const processingRef = useRef(false);

  const [queueVersion, setQueueVersion] = useState(0);

  // Add user message to the queue.
  const handleSend = useCallback(
    (input: string) => {
      const text = input.trim();

      if (!text) return;

      const userMessage: ChatMessage = {
        id: `${Date.now()}-${Math.random()}`,
        sender: "user",
        text,
        time: getCurrentTime(),
        status: "pending",
      };

      // Display message immediately.
      setMessages((prev) => [...prev, userMessage]);
      setInput("");

      // Save user message.
      const saved = saveChatMessage(characterId, userMessage)
        .then(() => undefined)
        .catch((error) => {
          console.error("Failed to save user message:", error);
        });

      // Add message to queue.
      queueRef.current.push({
        id: userMessage.id,
        text,
        saved,
      });

      setQueueVersion((prev) => prev + 1);
    },
    [characterId, setMessages, setInput]
  );

  // Process queued messages when AI is ready.
  useEffect(() => {
    if (
      !sendAI ||
      processingRef.current ||
      queueRef.current.length === 0
    ) {
      return;
    }

    const aiSend = sendAI;

    processingRef.current = true;
    setIsGenerating(true);

    async function processQueue() {
      try {
        while (queueRef.current.length > 0) {
          const pending = queueRef.current.shift()!;

          try {
            // Wait until user message is saved.
            await pending.saved;

            setAIError(undefined);
            setStreamingText("");

            let generatedText = "";

            // Generate AI response.
            await aiSend(pending.text, (token) => {
              generatedText += token;
              setStreamingText(generatedText);
            });

            const responseText = generatedText.trim();

            if (!responseText) {
              throw new Error("The model returned an empty response.");
            }

            const aiMessage: ChatMessage = {
              id: `${Date.now()}-ai`,
              sender: "character",
              text: responseText,
              time: getCurrentTime(),
            };

            // Save AI response.
            await saveChatMessage(characterId, aiMessage);

            // Persist user message status in SQLite.
            await updateChatMessageStatus(pending.id, "read");

            // Update user message status and add AI response.
            setMessages((prev) => [
              ...prev.map((message) =>
                message.id === pending.id
                  ? { ...message, status: "read" as const }
                  : message
              ),
              aiMessage,
            ]);
          } catch (error) {
            console.error("AI generation failed:", error);

            setAIError(
              error instanceof Error
                ? error.message
                : "AI generation failed."
            );
          } finally {
            setStreamingText("");
          }
        }
      } finally {
        processingRef.current = false;
        setIsGenerating(false);
      }
    }

    processQueue();
  }, [
    sendAI,
    queueVersion,
    characterId,
    setMessages,
    setIsGenerating,
    setStreamingText,
    setAIError,
  ]);

  return { handleSend };
}
