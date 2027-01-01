import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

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
    <View className="w-[48%] overflow-hidden rounded-[17px] border border-[#302653] bg-[#17152F]">
      <Pressable
        className="aspect-[0.85] w-full"
        onPress={() =>
          router.push({
            pathname: "/character/[id]",
            params: { id: item.id },
          })
        }
      >
        <Image
          source={item.image}
          className="h-full w-full"
          resizeMode="cover"
        />
      </Pressable>

      <Pressable
        className="absolute right-[10px] top-[10px] h-[35px] w-[35px] items-center justify-center rounded-[18px] bg-[rgba(11,11,36,0.85)]"
        onPress={() => handleRemoveFavorite(item.id)}
      >
        <Ionicons name="heart" size={19} color="#F472B6" />
      </Pressable>

      <View className="p-3">
        <Text
          className="text-[15px] font-bold text-white"
          numberOfLines={1}
        >
          {item.name}
        </Text>

        <Text
          className="mt-[5px] min-h-8 text-[11px] leading-4 text-[#85809F]"
          numberOfLines={2}
        >
          {item.description}
        </Text>

        <Pressable
          className="mt-[10px] flex-row items-center justify-center gap-[7px] rounded-[11px] bg-[#8246F5] py-[10px]"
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

          <Text className="text-[12px] font-bold text-white">
            Chat
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#0B0B24]" edges={["top"]}>
      <View className="flex-1 bg-[#0B0B24] px-5">
        {/* Header */}
        <View className="flex-row items-center justify-between pb-6 pt-[15px]">
          <View>
            <Text className="text-[27px] font-extrabold text-white">
              Favorites
            </Text>

            <Text className="mt-[5px] text-[13px] text-[#85809F]">
              Your favorite AI companions.
            </Text>
          </View>

          <View className="flex-row items-center gap-[7px] rounded-[15px] bg-[#30205D] px-[13px] py-[9px]">
            <Ionicons name="heart" size={16} color="#F472B6" />

            <Text className="text-[13px] font-bold text-white">
              {favoriteCharacters.length}
            </Text>
          </View>
        </View>

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#A78BFA" />
          </View>
        ) : favoriteCharacters.length > 0 ? (
          <FlatList
            data={favoriteCharacters}
            renderItem={renderCharacter}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperClassName="mb-[15px] justify-between"
            contentContainerClassName="pb-[25px]"
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View className="flex-1 items-center justify-center px-[25px] pb-[70px]">
            <View className="mb-5 h-[85px] w-[85px] items-center justify-center rounded-[28px] bg-[#211C3D]">
              <Ionicons
                name="heart-outline"
                size={42}
                color="#A78BFA"
              />
            </View>

            <Text className="text-[19px] font-bold text-white">
              No Favorites Yet
            </Text>

            <Text className="mt-[9px] text-center text-[13px] leading-[21px] text-[#85809F]">
              Save your favorite AI companions and they'll appear here.
            </Text>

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
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}