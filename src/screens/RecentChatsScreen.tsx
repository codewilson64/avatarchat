import { clearAllConversations, getRecentChats } from "@/database/chatDatabase";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Button, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { featuredCharacter, popularCharacters } from "../data/characters";
import type { RecentChat } from "../types/chat";

const allCharacters = [
  featuredCharacter,
  ...popularCharacters,
];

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

    return character?.name
      .toLowerCase()
      .includes(search.toLowerCase());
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
      item.sender === "user"
        ? `You: ${item.text}`
        : item.text;

    return (
      <Pressable
        style={styles.chatItem}
        onPress={() =>
          router.push({
            pathname: "/chat/[id]",
            params: { id: character.id },
          })
        }
      >
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <Image
            source={character.image}
            style={styles.avatar}
          />
          <View style={styles.onlineIndicator} />
        </View>

        {/* Conversation information */}
        <View style={styles.chatInfo}>
          <View style={styles.chatTopRow}>
            <Text style={styles.characterName}>
              {character.name}
            </Text>

            <Text style={styles.chatTime}>
              {formatTime(item.time)}
            </Text>
          </View>

          <Text
            style={styles.messagePreview}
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
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Messages</Text>
            <Text style={styles.subtitle}>
              Your conversations, all in one place.
            </Text>
          </View>

          <Pressable
            style={styles.headerButton}
            onPress={() =>
              router.push("/(tabs)")
            }
          >
            {/* <Ionicons
              name="add"
              size={25}
              color="#FFFFFF"
            /> */}
            <Button
              title="Clear All"
              color="red"
              onPress={handleClearConversations}
            />
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={21}
            color="#85809F"
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search conversations..."
            placeholderTextColor="#85809F"
            value={search}
            onChangeText={setSearch}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={19}
                color="#85809F"
              />
            </Pressable>
          )}
        </View>

        {/* Recent Conversations */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Recent Conversations
          </Text>

          <Text style={styles.conversationCount}>
            {filteredChats.length}
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator
              size="large"
              color="#A78BFA"
            />
          </View>
        ) : filteredChats.length > 0 ? (
          <FlatList
            data={filteredChats}
            keyExtractor={(item) => item.character_id}
            renderItem={renderChatItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name="chatbubbles-outline"
                size={42}
                color="#A78BFA"
              />
            </View>

            <Text style={styles.emptyTitle}>
              {search
                ? "No conversations found"
                : "No conversations yet"}
            </Text>

            <Text style={styles.emptyDescription}>
              {search
                ? "Try searching for another character."
                : "Discover interesting characters and start your first conversation!"}
            </Text>

            {!search && (
              <Pressable
                style={styles.discoverButton}
                onPress={() => router.push("/(tabs)")}
              >
                <Text style={styles.discoverButtonText}>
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0B0B24",
  },

  container: {
    flex: 1,
    backgroundColor: "#0B0B24",
    paddingHorizontal: 20,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 15,
    paddingBottom: 22,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "800",
  },

  subtitle: {
    color: "#85809F",
    fontSize: 13,
    marginTop: 5,
  },

  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#8246F5",
    justifyContent: "center",
    alignItems: "center",
  },

  // Search
  searchContainer: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 15,
    borderRadius: 15,
    backgroundColor: "#17152F",
    borderWidth: 1,
    borderColor: "#302653",
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
  },

  // Section
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 27,
    marginBottom: 12,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  conversationCount: {
    color: "#C4A7FF",
    fontSize: 11,
    fontWeight: "700",
    backgroundColor: "#30205D",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },

  // Chat Item
  listContent: {
    paddingBottom: 25,
  },

  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#25213E",
    gap: 13,
  },

  avatarContainer: {
    position: "relative",
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: "#6845A5",
  },

  onlineIndicator: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4ADE80",
    borderWidth: 2,
    borderColor: "#0B0B24",
  },

  chatInfo: {
    flex: 1,
    gap: 7,
  },

  chatTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  characterName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  chatTime: {
    color: "#85809F",
    fontSize: 11,
  },

  messagePreview: {
    color: "#A5A1C0",
    fontSize: 12,
    lineHeight: 18,
  },

  // Loading and Empty State
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingBottom: 70,
  },

  emptyIconContainer: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: "#211C3D",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
  },

  emptyDescription: {
    color: "#85809F",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 9,
    maxWidth: 270,
  },

  discoverButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#8246F5",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 23,
  },

  discoverButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
