import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  createLLMChatSession,
  useResourceDownload,
  type LLMChatSession,
  type LLMChatTurnResult,
} from "react-native-executorch";

import type { Character } from "@/types/character";
import type { ChatMessage } from "@/types/chat";

import { CHAT_MODEL, GENERATION_CONFIG } from "./modelConfig";
import { createCharacterSystemPrompt } from "./prompts";

import AsyncStorage from "@react-native-async-storage/async-storage";

type AIStatus =
  | "idle"
  | "downloading"
  | "downloaded"
  | "initializing"
  | "ready"
  | "error";

type SendMessage = (
  text: string,
  onToken: (token: string) => void
) => Promise<LLMChatTurnResult>;

type AIContextType = {
  status: AIStatus;
  downloadProgress: number;
  isDownloaded: boolean;
  isReady: boolean;
  isDownloadStateLoaded: boolean;
  error: string | undefined;

  startDownload: () => void;

  openChat: (
    character: Character,
    messages: ChatMessage[]
  ) => Promise<void>;

  sendMessage: SendMessage;
};

const AIContext = createContext<AIContextType | null>(null);
const AI_MODEL_DOWNLOADED_KEY = "ai_model_downloaded";

export function AIProvider({ children }: { children: ReactNode }) {
  const [downloadRequested, setDownloadRequested] = useState(false);
  const [isDownloadStateLoaded, setIsDownloadStateLoaded] = useState(false);

  const [isDownloaded, setIsDownloaded] = useState(false);
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string>();

  const sessionRef = useRef<LLMChatSession | null>(null);
  const activeCharacterRef = useRef<string | null>(null);
  const initializationIdRef = useRef(0);

  const initializationQueueRef = useRef<Promise<void>>(Promise.resolve());

  // This hook does nothing until downloadRequested becomes true.
  const {
    resource,
    downloadProgress,
    downloadError,
  } = useResourceDownload(
    downloadRequested ? CHAT_MODEL : undefined
  );

  // Start downloading when the user requests it.
  const startDownload = useCallback(() => {
    setError(undefined);
    setDownloadRequested(true);
  }, []);

  // Track download completion.
  useEffect(() => {
    if (downloadError) {
      setError(downloadError.message);
      return;
    }

    if (resource) {
      setIsDownloaded(true);
      setError(undefined);

      AsyncStorage.setItem(
        AI_MODEL_DOWNLOADED_KEY,
        "true"
      ).catch((error) => {
        console.error("Failed to save AI download state:", error);
      });
    }
  }, [resource, downloadError]);

  // Create a character-specific session.
  const openChat = useCallback(
    async (character: Character, messages: ChatMessage[]) => {
      if (!resource) {
        throw new Error("AI model has not been downloaded yet.");
      }

      // Reuse an already initialized session.
      if (
        sessionRef.current &&
        activeCharacterRef.current === character.id
      ) {
        return;
      }

      const initializationId = ++initializationIdRef.current;

      setIsInitializing(true);
      setIsSessionReady(false);
      setError(undefined);

      // Queue initialization to prevent concurrent native model loading.
      const task = initializationQueueRef.current.then(async () => {
        // Ignore outdated initialization requests before loading.
        if (initializationId !== initializationIdRef.current) {
          return;
        }

        // Dispose the previous session before loading another.
        sessionRef.current?.dispose();
        sessionRef.current = null;
        activeCharacterRef.current = null;

        try {
          const initialMessages = [
            {
              role: "system" as const,
              content: createCharacterSystemPrompt(character),
            },
            ...messages.slice(-12).map((message) => ({
              role:
                message.sender === "user"
                  ? ("user" as const)
                  : ("assistant" as const),
              content: message.text,
            })),
          ];

          const session = await createLLMChatSession(resource, {
            initialMessages,
            generationConfig: GENERATION_CONFIG,
          });

          // Another character may have been requested during loading.
          if (initializationId !== initializationIdRef.current) {
            session.dispose();
            return;
          }

          sessionRef.current = session;
          activeCharacterRef.current = character.id;

          setIsSessionReady(true);
        } catch (err) {
          if (initializationId === initializationIdRef.current) {
            setError(
              err instanceof Error
                ? err.message
                : "Failed to initialize AI model."
            );
          }
        } finally {
          if (initializationId === initializationIdRef.current) {
            setIsInitializing(false);
          }
        }
      });

      // Keep the queue alive even if an initialization fails.
      initializationQueueRef.current = task.catch(() => {});

      await task;
    },
    [resource]
  );


  // Send a message through the active character session.
  const sendMessage = useCallback<SendMessage>(
    async (text, onToken) => {
      const session = sessionRef.current;

      if (!session) {
        throw new Error("AI session is not ready.");
      }

      return await session.sendMessage(text, onToken);
    },
    []
  );

  // Dispose native resources when the app provider unmounts.
  useEffect(() => {
    return () => {
      initializationIdRef.current += 1;
      sessionRef.current?.dispose();
      sessionRef.current = null;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const restoreDownloadState = async () => {
      try {
        const downloaded = await AsyncStorage.getItem(
          AI_MODEL_DOWNLOADED_KEY
        );

        if (isMounted && downloaded === "true") {
          setDownloadRequested(true);
        }
      } catch (error) {
        console.error("Failed to restore AI download state:", error);
      } finally {
        if (isMounted) {
          setIsDownloadStateLoaded(true);
        }
      }
    };

    restoreDownloadState();

    return () => {
      isMounted = false;
    };
  }, []);

  const status: AIStatus = error
    ? "error"
    : isSessionReady
      ? "ready"
      : isInitializing
        ? "initializing"
        : isDownloaded
          ? "downloaded"
          : downloadRequested
            ? "downloading"
            : "idle";

  return (
    <AIContext.Provider
      value={{
        status,
        downloadProgress,
        isDownloaded,
        isReady: isSessionReady,
        isDownloadStateLoaded,
        error,
        startDownload,
        openChat,
        sendMessage,
      }}
    >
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
