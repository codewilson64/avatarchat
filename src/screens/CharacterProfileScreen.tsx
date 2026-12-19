import { featuredCharacter, popularCharacters } from "@/data/characters";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  isFavorite,
  toggleFavorite,
} from "../database/favoriteDatabase";

export default function CharacterProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const character = [featuredCharacter, ...popularCharacters].find((item) => item.id === id) ?? featuredCharacter;

  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadFavoriteStatus() {
      try {
        const favorite = await isFavorite(character.id);

        if (isMounted) {
          setIsFavorited(favorite);
        }
      } catch (error) {
        console.error("Failed to load favorite status:", error);
      } finally {
        if (isMounted) {
          setFavoriteLoading(false);
        }
      }
    }

    loadFavoriteStatus();

    return () => {
      isMounted = false;
    };
  }, [character.id]);

  const handleToggleFavorite = async () => {
    if (favoriteLoading) return;

    try {
      const newStatus = await toggleFavorite(character.id);
      setIsFavorited(newStatus);
    } catch (error) {
      console.error("Failed to update favorite:", error);
    }
  };

  const handleStartChat = () => {
    router.push({
      pathname: "/chat/[id]",
      params: { id: character.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image
            source={character.image}
            style={styles.heroImage}
            resizeMode="cover"
          />

          <View style={styles.imageOverlay} />

          {/* Navigation */}
          <View style={styles.topBar}>
            <Pressable
              style={styles.iconButton}
              onPress={() => router.back()}
            >
              <Ionicons
                name="arrow-back"
                size={23}
                color="#FFFFFF"
              />
            </Pressable>

            <Pressable
              style={styles.iconButton}
              onPress={() => Alert.alert("More", "More options coming soon.")}
            >
              <Ionicons
                name="ellipsis-horizontal"
                size={23}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          {/* Character Information */}
          <View style={styles.heroContent}>
            <View style={styles.nameRow}>
              <Text style={styles.characterName}>
                {character.name}
              </Text>

              <Ionicons
                name="checkmark-circle"
                size={23}
                color="#A78BFA"
              />
            </View>

            <Text style={styles.description}>
              {character.description}
            </Text>

            {/* Favorite Button */}
            <Pressable
              style={styles.favoriteButton}
              onPress={handleToggleFavorite}
              disabled={favoriteLoading}
            >
              <Ionicons
                name={isFavorited ? "heart" : "heart-outline"}
                size={21}
                color={isFavorited ? "#F472B6" : "#FFFFFF"}
              />

              <Text style={styles.favoriteText}>
                {favoriteLoading
                  ? "Loading..."
                  : isFavorited
                    ? "Favorited"
                    : "Favorite"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Personality Tags */}
        <View style={styles.tagsContainer}>
          {character.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Ionicons
                name="sparkles"
                size={13}
                color="#C4A7FF"
              />
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Ionicons
              name="sparkles"
              size={22}
              color="#A78BFA"
            />
            <Text style={styles.sectionTitle}>
              About {character.name}
            </Text>
          </View>

          <Text style={styles.aboutText}>
            {character.name} is {character.description.toLowerCase()}
            {" "}Get to know her personality, share your thoughts,
            and explore interesting conversations together.
          </Text>
        </View>

        {/* Character Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Personality
          </Text>

          <View style={styles.detailsContainer}>
            {character.tags.map((tag) => (
              <View key={tag} style={styles.detailRow}>
                <Ionicons
                  name="checkmark-circle"
                  size={19}
                  color="#A78BFA"
                />
                <Text style={styles.detailText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Start Chat Button */}
        <Pressable
          style={styles.startChatButton}
          onPress={handleStartChat}
        >
          <Ionicons
            name="chatbubble-ellipses"
            size={21}
            color="#FFFFFF"
          />

          <Text style={styles.startChatText}>
            Start Chatting
          </Text>

          <Ionicons
            name="chevron-forward"
            size={21}
            color="#FFFFFF"
          />
        </Pressable>

        <View style={{ height: 25 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0B0B24",
  },

  scrollContent: {
    paddingBottom: 20,
  },

  // Hero
  heroContainer: {
    height: 470,
    position: "relative",
    justifyContent: "flex-end",
    overflow: "hidden",
  },

  heroImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },

  imageOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(11, 11, 36, 0.15)",
  },

  topBar: {
    position: "absolute",
    top: 12,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(25, 19, 55, 0.8)",
    borderWidth: 1,
    borderColor: "#6845A5",
    justifyContent: "center",
    alignItems: "center",
  },

  heroContent: {
    padding: 20,
    paddingTop: 100,
    backgroundColor: "rgba(11, 11, 36, 0.75)",
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  characterName: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
  },

  description: {
    color: "#D0C9E8",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },

  favoriteButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 15,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#30205D",
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#6845A5",
  },

  favoriteText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  // Tags
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#30205D",
    borderWidth: 1,
    borderColor: "#6845A5",
  },

  tagText: {
    color: "#E4D9FF",
    fontSize: 12,
    fontWeight: "600",
  },

  // Sections
  section: {
    marginHorizontal: 20,
    marginTop: 25,
    padding: 18,
    borderRadius: 19,
    backgroundColor: "#17152F",
    borderWidth: 1,
    borderColor: "#302653",
  },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  aboutText: {
    color: "#B8B2D0",
    fontSize: 14,
    lineHeight: 23,
  },

  detailsContainer: {
    gap: 13,
    marginTop: 16,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  detailText: {
    color: "#D4CDE8",
    fontSize: 14,
  },

  // Chat Button
  startChatButton: {
    marginHorizontal: 20,
    marginTop: 28,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#8246F5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 12,
  },

  startChatText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
});
