import type { Dispatch, SetStateAction } from "react";
import { useCallback } from "react";
import type { LLMChatTurnResult } from "react-native-executorch";

import { saveChatMessage } from "@/database/chatDatabase";
import type { ChatMessage } from "../types/chat";

type AISendMessage = (text: string, onToken: (token: string) => void) => Promise<LLMChatTurnResult>;

interface UseSendMessageParams {
  characterId: string;
  sendAI: AISendMessage | null;
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  setInput: Dispatch<SetStateAction<string>>;
  setIsGenerating: Dispatch<SetStateAction<boolean>>;
  setStreamingText: Dispatch<SetStateAction<string>>;
  setAIError: Dispatch<SetStateAction<string | undefined>>;
}

export function useSendMessage({
  characterId,
  sendAI,
  setMessages,
  setInput,
  setIsGenerating,
  setStreamingText,
  setAIError,
}: UseSendMessageParams) {
  const handleSend = useCallback(
    async (input: string, isGenerating: boolean) => {
      const trimmedMessage = input.trim();

      if (!trimmedMessage || isGenerating || !sendAI) return;

      const getCurrentTime = () =>
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });

      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: "user",
        text: trimmedMessage,
        time: getCurrentTime(),
      };

      try {
        setIsGenerating(true);
        setStreamingText("");
        setAIError(undefined);

        await saveChatMessage(characterId, userMessage);

        setMessages((prev) => [...prev, userMessage]);
        setInput("");

        let generatedText = "";

        await sendAI(trimmedMessage, (token) => {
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

        await saveChatMessage(characterId, aiMessage);

        setMessages((prev) => [...prev, aiMessage]);
        setStreamingText("");
      } catch (error) {
        console.error("AI generation failed:", error);

        setAIError(
          error instanceof Error
            ? error.message
            : "AI generation failed."
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [
      characterId,
      sendAI,
      setMessages,
      setInput,
      setIsGenerating,
      setStreamingText,
      setAIError,
    ]
  );

  return { handleSend };
}
