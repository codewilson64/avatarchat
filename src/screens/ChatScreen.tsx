import { getChatMessages } from "@/database/chatDatabase";
import { useSendMessage } from "@/hooks/useSendMessage";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAI } from "@/ai/AIProvider";
import { featuredCharacter, popularCharacters } from "../data/characters";
import { chatMessages } from "../data/chatMessages";
import type { ChatMessage } from "../types/chat";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const character =
    [featuredCharacter, ...popularCharacters].find(
      (item) => item.id === id
    ) ?? featuredCharacter;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sendError, setSendError] = useState<string>();

  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [input, setInput] = useState("");

  const {
    isReady: aiReady,
    isDownloaded,
    error: aiError,
    openChat,
    sendMessage,
  } = useAI();

  const { handleSend } = useSendMessage({
    characterId: character.id,
    sendAI: aiReady ? sendMessage : null,
    setMessages,
    setInput,
    setIsGenerating,
    setStreamingText,
    setAIError: setSendError,
  });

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

  useEffect(() => {
    if (isLoading || !isDownloaded) return;

    openChat(character, messages).catch((error) => {
      console.error("Failed to initialize character session:", error);
    });
  }, [
    character.id,
    isLoading,
    isDownloaded,
    openChat,
  ]);

  return (
    <SafeAreaView
      className="flex-1 bg-[#0B0B24]"
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        className="flex-1 bg-[#0B0B24]"
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View className="h-[68px] flex-row items-center gap-3 border-b border-[#25213E] px-[15px]">
          <Pressable
            className="w-8 justify-center"
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color="#FFFFFF"
            />
          </Pressable>

          <Pressable
            className="flex-1 flex-row items-center gap-[10px]"
            onPress={() =>
              router.push({
                pathname: "/character/[id]",
                params: { id: character.id },
              })
            }
          >
            <Image
              source={character.image}
              className="h-[43px] w-[43px] rounded-[22px] border-[1.5px] border-[#A78BFA]"
            />

            <View className="flex-1 gap-1">
              <Text className="text-[16px] font-bold text-white">
                {character.name}
              </Text>

              <View className="flex-row items-center gap-[6px]">
                <View className="h-[7px] w-[7px] rounded-full bg-[#4ADE80]" />

                <Text className="text-[11px] text-[#A5A1C0]">
                  Online
                </Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Messages */}
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-4 pb-[25px] pt-[22px]"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6 self-center rounded-[15px] bg-[#1B1935] px-[14px] py-[6px]">
            <Text className="text-[10px] font-bold tracking-[1px] text-[#9690B4]">
              TODAY
            </Text>
          </View>

          {messages.map((message) => {
            const isUser = message.sender === "user";

            return (
              <View
                key={message.id}
                className={`mb-[17px] flex-row items-end gap-[9px] ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!isUser && (
                  <Image
                    source={character.image}
                    className="h-[29px] w-[29px] rounded-[15px]"
                  />
                )}

                <View
                  className={`max-w-[78%] ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <View
                    className={`rounded-[19px] px-[15px] py-3 ${
                      isUser
                        ? "rounded-br-[5px] bg-[#8246F5]"
                        : "rounded-bl-[5px] bg-[#211C3D]"
                    }`}
                  >
                    <Text
                      className={`text-[14px] leading-[21px] ${
                        isUser
                          ? "text-white"
                          : "text-[#EAE6F7]"
                      }`}
                    >
                      {message.text}
                    </Text>
                  </View>

                  <View className="mt-1 flex-row items-center justify-end gap-[3px]">
                    <Text
                      className={`mx-1 mt-[5px] text-[10px] text-[#77728F] ${
                        isUser ? "text-right" : ""
                      }`}
                    >
                      {message.time}
                    </Text>

                    {isUser && (
                      <Text className="text-[10px] text-[#D8C5FF]">
                        {message.status === "read"
                          ? "Read"
                          : "Pending..."}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}

          {/* Streaming AI Response */}
          {isGenerating && (
            <View className="mb-[17px] flex-row items-end gap-[9px]">
              <Image
                source={character.image}
                className="h-[29px] w-[29px] rounded-[15px]"
              />

              <View className="max-w-[78%] items-start">
                <View className="rounded-[19px] rounded-bl-[5px] bg-[#211C3D] px-[15px] py-3">
                  {streamingText.length > 0 ? (
                    <Text className="text-[14px] leading-[21px] text-[#EAE6F7]">
                      {streamingText}
                    </Text>
                  ) : (
                    <Text className="text-[14px] leading-[21px] text-[#EAE6F7]">
                      {character.name} is typing...
                    </Text>
                  )}
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* AI Status */}
        <Text className="text-center text-white">
          {sendError || aiError
            ? `AI Error: ${sendError || aiError}`
            : !isDownloaded
              ? "Download the AI model from Discover."
              : aiReady
                ? "AI Ready"
                : "Initializing AI model..."}
        </Text>

        {/* Message Input */}
        <View className="flex-row items-center gap-[9px] border-t border-[#25213E] bg-[#11102A] px-[13px] py-3">
          <Pressable
            className="w-[35px] items-center justify-center"
            onPress={() => setInput((previous) => previous + "😊")}
          >
            <Ionicons
              name="happy-outline"
              size={24}
              color="#A78BFA"
            />
          </Pressable>

          <TextInput
            className="min-h-[45px] max-h-[100px] flex-1 rounded-[23px] bg-[#211C3D] px-[17px] pb-[10px] pt-3 text-[14px] text-white"
            placeholder={`Message ${character.name}...`}
            placeholderTextColor="#85809F"
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={2000}
            editable={!isLoading}
          />

          <Pressable
            className={`h-11 w-11 items-center justify-center rounded-full ${
              !input.trim()
                ? "bg-[#49366F] opacity-60"
                : "bg-[#8246F5]"
            }`}
            onPress={() => handleSend(input)}
            disabled={!input.trim() || isLoading || !aiReady}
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
  );
}