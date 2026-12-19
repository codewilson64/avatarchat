import { featuredCharacter, popularCharacters } from "@/data/characters";
import { Character } from "@/types/character";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DiscoverScreen() {
  const handleStartChat = (character: Character) => {
    router.push({
      pathname: "/character/[id]",
      params: { id: character.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="sparkles" size={28} color="#A78BFA" />
            <Text style={styles.logoText}>
              Avatar<Text style={styles.logoAccent}>Chat</Text>
            </Text>
          </View>

          <Pressable
            style={styles.profileButton}
            onPress={() =>
              Alert.alert("Profile", "Profile screen coming soon.")
            }
          >
            <Ionicons name="person" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Page Heading */}
        <View style={styles.headingContainer}>
          <Text style={styles.heading}>Discover Characters</Text>
          <Text style={styles.subtitle}>
            Find someone interesting to talk to.
          </Text>
        </View>

        {/* Featured Character */}
        <View style={styles.featuredCard}>
          <Image
            source={featuredCharacter.image}
            style={styles.featuredImage}
            resizeMode="cover"
          />

          {/* Only the bottom part is darkened */}
          <View style={styles.featuredOverlay}>
            <Text style={styles.featuredName}>{featuredCharacter.name}</Text>
            <Text style={styles.featuredDescription}>
              {featuredCharacter.description}
            </Text>

            <View style={styles.tagsContainer}>
              {featuredCharacter.tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>

            <Pressable
              style={styles.chatButton}
              onPress={() => handleStartChat(featuredCharacter)}
            >
              <Ionicons
                name="chatbubble-ellipses"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.chatButtonText}>Start Chatting</Text>
              <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        {/* Popular Characters */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <View style={styles.sectionIndicator} />
            <Text style={styles.sectionTitle}>Popular Characters</Text>
          </View>

          <Pressable
            onPress={() =>
              Alert.alert("Characters", "Character discovery coming soon.")
            }
            style={styles.seeAllButton}
          >
            <Text style={styles.seeAllText}>See All</Text>
            <Ionicons name="chevron-forward" size={17} color="#A78BFA" />
          </Pressable>
        </View>

        {/* Character Grid */}
        <View style={styles.characterGrid}>
          {popularCharacters.map((character) => (
            <Pressable
              key={character.id}
              style={styles.characterCard}
              onPress={() => handleStartChat(character)}
            >
              <Image
                source={character.image}
                style={styles.characterImage}
                resizeMode="cover"
              />

              {/* Dark bar only at the bottom */}
              <View style={styles.characterOverlay}>
                <View style={styles.characterInfo}>
                  <Text style={styles.characterName}>{character.name}</Text>
                  <Text style={styles.characterDescription}>
                    {character.description}
                  </Text>
                </View>

                <View style={styles.arrowButton}>
                  <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={styles.bottomSpacing} />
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
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  logoText: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
  },

  logoAccent: {
    color: "#A78BFA",
  },

  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#30205D",
    borderWidth: 1,
    borderColor: "#7446CF",
    alignItems: "center",
    justifyContent: "center",
  },

  // Heading
  headingContainer: {
    marginBottom: 22,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
    marginBottom: 7,
  },

  subtitle: {
    color: "#A5A1C0",
    fontSize: 15,
  },

  // Featured Character
  featuredCard: {
    height: 410,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#7544CE",
    marginBottom: 30,
    backgroundColor: "#211542",
  },

  featuredImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },

  // Only covers the bottom – image remains visible above
  featuredOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 18,
    gap: 12,
    backgroundColor: "rgba(10, 8, 30, 0.72)",
  },

  featuredName: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
    marginBottom: 4,
  },

  featuredDescription: {
    color: "#F0EDFF",
    fontSize: 14,
    lineHeight: 21,
  },

  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },

  tag: {
    backgroundColor: "rgba(126, 75, 220, 0.45)",
    borderWidth: 1,
    borderColor: "rgba(180, 145, 255, 0.35)",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },

  tagText: {
    color: "#E8DDFF",
    fontSize: 11,
    fontWeight: "600",
  },

  chatButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#8246F5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 18,
    elevation: 5,
  },

  chatButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  // Section Header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  sectionIndicator: {
    width: 4,
    height: 27,
    borderRadius: 4,
    backgroundColor: "#9747FF",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
  },

  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  seeAllText: {
    color: "#A78BFA",
    fontSize: 13,
    fontWeight: "600",
  },

  // Character Grid
  characterGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },

  characterCard: {
    width: "48.5%",
    height: 185,
    borderRadius: 17,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#443078",
    backgroundColor: "#211542",
  },

  characterImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },

  // Dark bar only at the bottom
  characterOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(10, 8, 30, 0.72)",
    padding: 11,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },

  characterInfo: {
    flex: 1,
  },

  characterName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },

  characterDescription: {
    color: "#D1CBE8",
    fontSize: 10,
  },

  arrowButton: {
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: "rgba(125, 78, 220, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 5,
  },

  bottomSpacing: {
    height: 105,
  },
});