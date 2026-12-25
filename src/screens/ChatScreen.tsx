import { getChatMessages, saveChatMessage } from "@/database/chatDatabase";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { LLMChatTurnResult } from "react-native-executorch";
import { SafeAreaView } from "react-native-safe-area-context";
import AIChatEngine from "../ai/AIChatEngine";
import { featuredCharacter, popularCharacters } from "../data/characters";
import { chatMessages } from "../data/chatMessages";
import type { ChatMessage } from "../types/chat";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const character = [featuredCharacter, ...popularCharacters].find(
    (item) => item.id === id) ?? featuredCharacter;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  type AISendMessage = (
    text: string,
    onToken: (token: string) => void
  ) => Promise<LLMChatTurnResult>;

  const aiSendRef = useRef<AISendMessage | null>(null);

  const [aiReady, setAIReady] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [aiError, setAIError] = useState<string | undefined>();
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [input, setInput] = useState("");

  const handleAIReady = useCallback((send: AISendMessage | null) => {
    aiSendRef.current = send;
    setAIReady(!!send);
  }, []);

  const handleAIStatus = useCallback(
    (status: {
      ready: boolean;
      progress: number;
      error?: string;
    }) => {
      setAIReady(status.ready);
      setDownloadProgress(status.progress);
      setAIError(status.error);
    },
    []
  );

  useEffect(() => {
    let isMounted = true;

    async function loadMessages() {
      try {
        setIsLoading(true);

        const initialMessages = chatMessages[character.id] ?? [
          {
            id: "1",
            sender: "character" as const,
            text: `Hey! I'm ${character.name}. Nice to meet you! 💜`,
            time: "10:30",
          },
        ];

        const storedMessages = await getChatMessages(
          character.id,
          initialMessages
        );

        if (isMounted) {
          setMessages(storedMessages);
        }
      } catch (error) {
        console.error("Failed to load chat messages:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadMessages();

    return () => {
      isMounted = false;
    };
  }, [character.id]);


  const handleSend = async () => {
    const trimmedMessage = input.trim();

    if (!trimmedMessage || isGenerating || !aiSendRef.current) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: trimmedMessage,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    };

    try {
      setIsGenerating(true);
      setStreamingText("");

      await saveChatMessage(character.id, userMessage);

      setMessages((previous) => [...previous, userMessage]);
      setInput("");

      let generatedText = "";

      await aiSendRef.current(
        trimmedMessage,
        (token) => {
          generatedText += token;
          setStreamingText(generatedText);
        }
      );

      const responseText = generatedText.trim();

      if (!responseText) {
        throw new Error("The model returned an empty response.");
      }

      const aiMessage: ChatMessage = {
        id: `${Date.now()}-ai`,
        sender: "character",
        text: responseText,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }),
      };

      await saveChatMessage(character.id, aiMessage);

      setMessages((previous) => [...previous, aiMessage]);
      setStreamingText("");
    } catch (error) {
      console.error("AI generation failed:", error);
      setAIError(
        error instanceof Error ? error.message : "AI generation failed."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {!isLoading && (
        <AIChatEngine
          character={character}
          messages={messages}
          onReady={handleAIReady}
          onStatus={handleAIStatus}
        />
      )}

      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior="padding"
          keyboardVerticalOffset={0}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons
                name="arrow-back"
                size={23}
                color="#FFFFFF"
              />
            </Pressable>

            <Image
              source={character.image}
              style={styles.avatar}
            />

            <View style={styles.headerInfo}>
              <Text style={styles.characterName}>
                {character.name}
              </Text>

              <View style={styles.statusContainer}>
                <View style={styles.onlineIndicator} />
                <Text style={styles.statusText}>Online</Text>
              </View>
            </View>

            <Pressable
              style={styles.headerAction}
              onPress={() => router.push({
                pathname: "/character/[id]",
                params: { id: character.id },
              })}
            >
              <Ionicons
                name="person-circle-outline"
                size={25}
                color="#FFFFFF"
              />
            </Pressable>

            <Pressable
              style={styles.headerAction}
              onPress={() => {}}
            >
              <Ionicons
                name="ellipsis-vertical"
                size={22}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          {/* Messages */}
          <ScrollView
            style={styles.messagesArea}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.dateSeparator}>
              <Text style={styles.dateText}>TODAY</Text>
            </View>

            {messages.map((message) => {
              const isUser = message.sender === "user";

              return (
                <View
                  key={message.id}
                  style={[
                    styles.messageRow,
                    isUser
                      ? styles.userMessageRow
                      : styles.characterMessageRow,
                  ]}
                >
                  {!isUser && (
                    <Image
                      source={character.image}
                      style={styles.messageAvatar}
                    />
                  )}

                  <View
                    style={[
                      styles.messageContent,
                      isUser
                        ? styles.userMessageContent
                        : styles.characterMessageContent,
                    ]}
                  >
                    <View
                      style={[
                        styles.messageBubble,
                        isUser
                          ? styles.userBubble
                          : styles.characterBubble,
                      ]}
                    >
                      <Text
                        style={[
                          styles.messageText,
                          isUser
                            ? styles.userMessageText
                            : styles.characterMessageText,
                        ]}
                      >
                        {message.text}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.messageTime,
                        isUser && styles.userMessageTime,
                      ]}
                    >
                      {message.time}
                    </Text>
                  </View>
                </View>
              );
            })}

            {/* Streaming AI Response */}
            {isGenerating && (
              <View
                style={[
                  styles.messageRow,
                  styles.characterMessageRow,
                ]}
              >
                <Image
                  source={character.image}
                  style={styles.messageAvatar}
                />

                <View
                  style={[
                    styles.messageContent,
                    styles.characterMessageContent,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      styles.characterBubble,
                    ]}
                  >
                    {streamingText.length > 0 ? (
                      <Text
                        style={[
                          styles.messageText,
                          styles.characterMessageText,
                        ]}
                      >
                        {streamingText}
                      </Text>
                    ) : (
                      <Text
                        style={[
                          styles.messageText,
                          styles.characterMessageText,
                        ]}
                      >
                        {character.name} is typing...
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          <Text style={{ color: "#FFFFFF", textAlign: "center" }}>
            {aiError
              ? `AI Error: ${aiError}`
              : aiReady
                ? "AI Ready"
                : `Loading AI model... ${Math.round(downloadProgress)}%`}
          </Text>

          {/* Message Input */}
          <View style={styles.inputContainer}>
            <Pressable
              style={styles.emojiButton}
              onPress={() => setInput((previous) => previous + "😊")}
            >
              <Ionicons
                name="happy-outline"
                size={24}
                color="#A78BFA"
              />
            </Pressable>

            <TextInput
              style={styles.textInput}
              placeholder={
                !aiReady
                  ? `Loading AI model... ${Math.round(downloadProgress)}%`
                  : isGenerating
                    ? `${character.name} is typing...`
                    : `Message ${character.name}...`
              }
              placeholderTextColor="#85809F"
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={2000}
              editable={!isLoading}
            />

            <Pressable
              style={[
                styles.sendButton,
                !input.trim() && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={
                !input.trim() ||
                isLoading ||
                !aiReady ||
                isGenerating
              }
            >
              <Ionicons
                name="send"
                size={19}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0B0B24",
  },

  container: {
    flex: 1,
    backgroundColor: "#0B0B24",
  },

  // Header
  header: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#25213E",
    gap: 12,
  },

  backButton: {
    width: 32,
    justifyContent: "center",
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "#A78BFA",
  },

  headerInfo: {
    flex: 1,
    gap: 4,
  },

  characterName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  onlineIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4ADE80",
  },

  statusText: {
    color: "#A5A1C0",
    fontSize: 11,
  },

  headerAction: {
    width: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  // Messages
  messagesArea: {
    flex: 1,
  },

  messagesContent: {
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 25,
  },

  dateSeparator: {
    alignSelf: "center",
    backgroundColor: "#1B1935",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 24,
  },

  dateText: {
    color: "#9690B4",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  welcomeContainer: {
    alignItems: "center",
    marginBottom: 28,
    paddingHorizontal: 20,
  },

  welcomeAvatar: {
    width: 75,
    height: 75,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: "#A78BFA",
    marginBottom: 12,
  },

  welcomeTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },

  welcomeDescription: {
    color: "#85809F",
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },

  messageRow: {
    flexDirection: "row",
    marginBottom: 17,
    alignItems: "flex-end",
    gap: 9,
  },

  characterMessageRow: {
    justifyContent: "flex-start",
  },

  userMessageRow: {
    justifyContent: "flex-end",
  },

  messageAvatar: {
    width: 29,
    height: 29,
    borderRadius: 15,
  },

  messageContent: {
    maxWidth: "78%",
  },

  userMessageContent: {
    alignItems: "flex-end",
  },

  characterMessageContent: {
    alignItems: "flex-start",
  },

  messageBubble: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 19,
  },

  characterBubble: {
    backgroundColor: "#211C3D",
    borderBottomLeftRadius: 5,
  },

  userBubble: {
    backgroundColor: "#8246F5",
    borderBottomRightRadius: 5,
  },

  messageText: {
    fontSize: 14,
    lineHeight: 21,
  },

  characterMessageText: {
    color: "#EAE6F7",
  },

  userMessageText: {
    color: "#FFFFFF",
  },

  messageTime: {
    color: "#77728F",
    fontSize: 10,
    marginTop: 5,
    marginHorizontal: 4,
  },

  userMessageTime: {
    textAlign: "right",
  },

  // Input
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 12,
    gap: 9,
    borderTopWidth: 1,
    borderTopColor: "#25213E",
    backgroundColor: "#11102A",
  },

  emojiButton: {
    width: 35,
    alignItems: "center",
    justifyContent: "center",
  },

  textInput: {
    flex: 1,
    maxHeight: 100,
    minHeight: 45,
    backgroundColor: "#211C3D",
    borderRadius: 23,
    paddingHorizontal: 17,
    paddingTop: 12,
    paddingBottom: 10,
    color: "#FFFFFF",
    fontSize: 14,
  },

  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#8246F5",
    alignItems: "center",
    justifyContent: "center",
  },

  sendButtonDisabled: {
    backgroundColor: "#49366F",
    opacity: 0.6,
  },
});
