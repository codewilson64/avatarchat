import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";

import {
  featuredCharacter,
  popularCharacters,
} from "../data/characters";

import { getFavoriteIds, removeFavorite } from "../database/favoriteDatabase";
import type { Character } from "../types/character";

const allCharacters: Character[] = [
  featuredCharacter,
  ...popularCharacters,
];

export default function FavoritesScreen() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    try {
      setIsLoading(true);

      const ids = await getFavoriteIds();
      setFavoriteIds(ids);
    } catch (error) {
      console.error("Failed to load favorites:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refresh whenever the Favorites tab becomes active.
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  const favoriteCharacters = favoriteIds
    .map((id) => allCharacters.find((character) => character.id === id))
    .filter((character): character is Character => !!character);

  const handleRemoveFavorite = async (characterId: string) => {
    try {
      await removeFavorite(characterId);

      setFavoriteIds((previous) =>
        previous.filter((id) => id !== characterId)
      );
    } catch (error) {
      console.error("Failed to remove favorite:", error);
    }
  };

  const renderCharacter = ({ item }: { item: Character }) => (
    <View style={styles.characterCard}>
      <Pressable
        style={styles.imageContainer}
        onPress={() =>
          router.push({
            pathname: "/character/[id]",
            params: { id: item.id },
          })
        }
      >
        <Image
          source={item.image}
          style={styles.characterImage}
          resizeMode="cover"
        />
      </Pressable>

      <Pressable
        style={styles.heartButton}
        onPress={() => handleRemoveFavorite(item.id)}
      >
        <Ionicons
          name="heart"
          size={19}
          color="#F472B6"
        />
      </Pressable>

      <View style={styles.characterInfo}>
        <Text style={styles.characterName} numberOfLines={1}>
          {item.name}
        </Text>

        <Text style={styles.characterDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <Pressable
          style={styles.chatButton}
          onPress={() =>
            router.push({
              pathname: "/chat/[id]",
              params: { id: item.id },
            })
          }
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={15}
            color="#FFFFFF"
          />
          <Text style={styles.chatButtonText}>Chat</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Favorites</Text>
            <Text style={styles.subtitle}>
              Your favorite AI companions.
            </Text>
          </View>

          <View style={styles.countContainer}>
            <Ionicons name="heart" size={16} color="#F472B6" />
            <Text style={styles.countText}>
              {favoriteCharacters.length}
            </Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#A78BFA" />
          </View>
        ) : favoriteCharacters.length > 0 ? (
          <FlatList
            data={favoriteCharacters}
            renderItem={renderCharacter}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="heart-outline"
                size={42}
                color="#A78BFA"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No Favorites Yet
            </Text>

            <Text style={styles.emptyDescription}>
              Save your favorite AI companions and they'll appear here.
            </Text>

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
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 15,
    paddingBottom: 24,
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

  countContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 15,
    backgroundColor: "#30205D",
  },

  countText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  // Grid
  listContent: {
    paddingBottom: 25,
  },

  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 15,
  },

  characterCard: {
    width: "48%",
    backgroundColor: "#17152F",
    borderRadius: 17,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#302653",
  },

  imageContainer: {
    width: "100%",
    aspectRatio: 0.85,
  },

  characterImage: {
    width: "100%",
    height: "100%",
  },

  heartButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: "rgba(11, 11, 36, 0.85)",
    justifyContent: "center",
    alignItems: "center",
  },

  characterInfo: {
    padding: 12,
  },

  characterName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  characterDescription: {
    color: "#85809F",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
    minHeight: 32,
  },

  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#8246F5",
    paddingVertical: 10,
    borderRadius: 11,
    marginTop: 10,
  },

  chatButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  // Empty state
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

  emptyIcon: {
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
  },

  emptyDescription: {
    color: "#85809F",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 9,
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
