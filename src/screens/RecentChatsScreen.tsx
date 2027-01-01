import { clearAllConversations, getRecentChats } from "@/database/chatDatabase";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { featuredCharacter, popularCharacters } from "../data/characters";
import type { RecentChat } from "../types/chat";

const allCharacters = [featuredCharacter, ...popularCharacters];

export default function RecentChatsScreen() {
  const [recentChats, setRecentChats] = useState<RecentChat[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const handleClearConversations = () => {
    Alert.alert(
      "Clear All Conversations",
      "Are you sure you want to delete all chat history?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete All",
          style: "destructive",
          onPress: async () => {
            try {
              await clearAllConversations();
              Alert.alert("Success", "All conversations have been deleted.");
            } catch (error) {
              console.error("Failed to clear conversations:", error);
              Alert.alert("Error", "Could not delete conversations.");
            }
          },
        },
      ]
    );
  };

  const loadRecentChats = useCallback(async () => {
    try {
      setIsLoading(true);

      const chats = await getRecentChats();
      setRecentChats(chats);
    } catch (error) {
      console.error("Failed to load recent chats:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Reload whenever the user opens the Chats tab.
  useFocusEffect(
    useCallback(() => {
      loadRecentChats();
    }, [loadRecentChats])
  );

  const filteredChats = recentChats.filter((chat) => {
    const character = allCharacters.find(
      (item) => item.id === chat.character_id
    );

    return character?.name.toLowerCase().includes(search.toLowerCase());
  });

  const formatTime = (time: string) => {
    return time;
  };

  const renderChatItem = ({ item }: { item: RecentChat }) => {
    const character = allCharacters.find(
      (character) => character.id === item.character_id
    );

    if (!character) return null;

    const preview =
      item.sender === "user" ? `You: ${item.text}` : item.text;

    return (
      <Pressable
        className="flex-row items-center gap-[13px] border-b border-[#25213E] py-4"
        onPress={() =>
          router.push({
            pathname: "/chat/[id]",
            params: { id: character.id },
          })
        }
      >
        {/* Avatar */}
        <View className="relative">
          <Image
            source={character.image}
            className="h-[55px] w-[55px] rounded-[28px] border-[1.5px] border-[#6845A5]"
          />

          <View className="absolute bottom-px right-px h-3 w-3 rounded-full border-2 border-[#0B0B24] bg-[#4ADE80]" />
        </View>

        {/* Conversation information */}
        <View className="flex-1 gap-[7px]">
          <View className="flex-row items-center justify-between">
            <Text className="text-[15px] font-bold text-white">
              {character.name}
            </Text>

            <Text className="text-[11px] text-[#85809F]">
              {formatTime(item.time)}
            </Text>
          </View>

          <Text
            className="text-[12px] leading-[18px] text-[#A5A1C0]"
            numberOfLines={1}
          >
            {preview}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={17}
          color="#77728F"
        />
      </Pressable>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0B0B24]" edges={["top"]}>
      <View className="flex-1 bg-[#0B0B24] px-5">
        {/* Header */}
        <View className="flex-row items-center justify-between pb-[22px] pt-[15px]">
          <View>
            <Text className="text-[27px] font-extrabold text-white">
              Messages
            </Text>

            <Text className="mt-[5px] text-[13px] text-[#85809F]">
              Your conversations, all in one place.
            </Text>
          </View>

          <Pressable
            className="h-[43px] w-[43px] items-center justify-center rounded-[15px] bg-[#8246F5]"
            onPress={() => router.push("/(tabs)")}
          >
            <Button
              title="Clear All"
              color="red"
              onPress={handleClearConversations}
            />
          </Pressable>
        </View>

        {/* Recent Conversations */}
        <View className="mb-3 mt-[27px] flex-row items-center gap-[9px]">
          <Text className="text-[16px] font-bold text-white">
            Recent Conversations
          </Text>

          <Text className="rounded-[10px] bg-[#30205D] px-2 py-[3px] text-[11px] font-bold text-[#C4A7FF]">
            {filteredChats.length}
          </Text>
        </View>

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#A78BFA" />
          </View>
        ) : filteredChats.length > 0 ? (
          <FlatList
            data={filteredChats}
            keyExtractor={(item) => item.character_id}
            renderItem={renderChatItem}
            showsVerticalScrollIndicator={false}
            contentContainerClassName="pb-[25px]"
          />
        ) : (
          <View className="flex-1 items-center justify-center px-[25px] pb-[70px]">
            <View className="mb-5 h-[85px] w-[85px] items-center justify-center rounded-[28px] bg-[#211C3D]">
              <Ionicons
                name="chatbubbles-outline"
                size={42}
                color="#A78BFA"
              />
            </View>

            <Text className="text-center text-[19px] font-bold text-white">
              {search
                ? "No conversations found"
                : "No conversations yet"}
            </Text>

            <Text className="mt-[9px] max-w-[270px] text-center text-[13px] leading-[21px] text-[#85809F]">
              {search
                ? "Try searching for another character."
                : "Discover interesting characters and start your first conversation!"}
            </Text>

            {!search && (
              <Pressable
                className="mt-[23px] flex-row items-center gap-[10px] rounded-[14px] bg-[#8246F5] px-5 py-[13px]"
                onPress={() => router.push("/(tabs)")}
              >
                <Text className="text-[13px] font-bold text-white">
                  Discover Characters
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={17}
                  color="#FFFFFF"
                />
              </Pressable>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}