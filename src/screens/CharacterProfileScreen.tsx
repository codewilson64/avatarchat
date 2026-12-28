import { useAI } from "@/ai/AIProvider";
import AIModelDownloadModal from "@/components/AIModelDownloadModal";
import AIModelProgressModal from "@/components/AIModelProgressModal";
import { featuredCharacter, popularCharacters } from "@/data/characters";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { isFavorite, toggleFavorite } from "../database/favoriteDatabase";

export default function CharacterProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const character = [featuredCharacter, ...popularCharacters].find((item) => item.id === id) ?? featuredCharacter;

  const { isDownloaded, startDownload, status, downloadProgress, isDownloadStateLoaded } = useAI();
  const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);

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

  const handleDownload = () => {
    setIsDownloadModalVisible(false);

    if (status !== "downloading") {
      startDownload();
      router.back();
    }
  };

  const handleStartChat = () => {
    // Wait until the saved download state is restored.
    if (!isDownloadStateLoaded) return;

    if (isDownloaded) {
      router.push({
        pathname: "/chat/[id]",
        params: { id: character.id },
      });
      return;
    }

    setIsDownloadModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.container}>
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

            {/* Navigation */}
            <View style={styles.topBar}>
              <Pressable
                style={styles.iconButton}
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
              </Pressable>

              <Pressable
                style={styles.iconButton}
                onPress={() => Alert.alert("More", "More options coming soon.")}
              >
                <Ionicons name="ellipsis-horizontal" size={23} color="#FFFFFF" />
              </Pressable>
            </View>

            {/* Character Information */}
            <View style={styles.heroContent}>
              <View style={styles.nameRow}>
                <View style={styles.characterInfo}>
                  <View style={styles.nameContainer}>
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
                </View>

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
                </Pressable>
              </View>
            </View>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="sparkles" size={22} color="#A78BFA" />

              <Text style={styles.sectionTitle}>
                About {character.name}
              </Text>
            </View>

            <Text style={styles.aboutText}>
              {character.about}
            </Text>
          </View>

          {/* Interests */}
          <View style={styles.interestsSection}>
            <View style={styles.interestsTitleRow}>
              <Ionicons
                name="game-controller"
                size={21}
                color="#D66BFF"
              />

              <Text style={styles.interestsTitle}>
                Interests
              </Text>
            </View>

            <View style={styles.interestsGrid}>
              {character.interests.map((interest, index) => (
                <View key={`${interest.name}-${index}`} style={styles.interestItem}>
                  <View style={styles.interestIconContainer}>
                    <Ionicons
                      name={interest.icon as keyof typeof Ionicons.glyphMap}
                      size={24}
                      color="#A78BFA"
                    />
                  </View>

                  <Text style={styles.interestName} numberOfLines={2}>
                    {interest.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Chat Button */}
        <View style={styles.bottomContainer}>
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
          </Pressable>
        </View>

        {status === "downloading" ? (
          <AIModelProgressModal
            visible={isDownloadModalVisible}
            progress={downloadProgress}
            onClose={() => setIsDownloadModalVisible(false)}
          />
        ) : (
          <AIModelDownloadModal
            visible={isDownloadModalVisible}
            onDownload={handleDownload}
            onClose={() => setIsDownloadModalVisible(false)}
          />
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

  scrollContent: {
    paddingBottom: 25,
  },

  container: {
    flex: 1,
  },

  // Hero
  heroContainer: {
    height: 470,
    position: "relative",
    justifyContent: "flex-end",
    overflow: "hidden",
  },

  bottomContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: "rgba(11, 11, 36, 0.65)",
  },

  heroImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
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
    backgroundColor: "rgba(11, 11, 36, 0.65)",
  },

nameRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
},

characterInfo: {
  flex: 1,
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
  width: 46,
  height: 46,
  borderRadius: 23,
  backgroundColor: "#30205D",
  borderWidth: 1,
  borderColor: "#6845A5",
  justifyContent: "center",
  alignItems: "center",
},

  favoriteText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  nameContainer: {
  flexDirection: "row",
  alignItems: "center",
  gap: 9,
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
},

// Conversation Interests
interestsSection: {
  marginHorizontal: 20,
  marginTop: 15,
  padding: 18,
  borderRadius: 19,
  backgroundColor: "#17152F",
  borderWidth: 1,
  borderColor: "#302653",
},

interestsTitleRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
  marginBottom: 15,
},

interestsTitle: {
  color: "#FFFFFF",
  fontSize: 16,
  fontWeight: "700",
},

interestsGrid: {
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "space-between",
  rowGap: 15,
},

interestItem: {
  width: "31%",
  alignItems: "center",
  gap: 7,
},

interestIconContainer: {
  width: 55,
  height: 48,
  borderRadius: 12,
  backgroundColor: "#211C43",
  borderWidth: 1,
  borderColor: "#493578",
  justifyContent: "center",
  alignItems: "center",
},

interestName: {
  color: "#D4CDE8",
  fontSize: 11,
  fontWeight: "500",
  textAlign: "center",
  lineHeight: 15,
},
});
