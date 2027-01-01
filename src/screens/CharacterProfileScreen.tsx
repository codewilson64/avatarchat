import { useAI } from "@/ai/AIProvider";
import AIModelDownloadModal from "@/components/AIModelDownloadModal";
import AIModelProgressModal from "@/components/AIModelProgressModal";
import RelationshipCard from "@/components/RelationshipCard";
import { featuredCharacter, popularCharacters } from "@/data/characters";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { isFavorite, toggleFavorite } from "../database/favoriteDatabase";

export default function CharacterProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const character =
    [featuredCharacter, ...popularCharacters].find((item) => item.id === id) ??
    featuredCharacter;

  const {
    isDownloaded,
    startDownload,
    status,
    downloadProgress,
    isDownloadStateLoaded,
  } = useAI();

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
    <SafeAreaView
      className="flex-1 bg-[#0B0B24]"
      edges={["top", "bottom"]}
    >
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerClassName="pb-[25px]"
        >
          {/* Hero Image */}
          <View className="relative h-[470px] justify-end overflow-hidden">
            <Image
              source={character.image}
              className="absolute inset-0 h-full w-full"
              resizeMode="cover"
            />

            {/* Navigation */}
            <View className="absolute left-5 right-5 top-3 flex-row justify-between">
              <Pressable
                className="h-11 w-11 items-center justify-center rounded-full border border-[#6845A5] bg-[rgba(25,19,55,0.8)]"
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
              </Pressable>

              <Pressable
                className="h-11 w-11 items-center justify-center rounded-full border border-[#6845A5] bg-[rgba(25,19,55,0.8)]"
                onPress={() =>
                  Alert.alert("More", "More options coming soon.")
                }
              >
                <Ionicons
                  name="ellipsis-horizontal"
                  size={23}
                  color="#FFFFFF"
                />
              </Pressable>
            </View>
          </View>

          {/* Character Information */}
          <View className="mx-5 mt-[25px]">
            <View className="bg-[rgba(11,11,36,0.65)]">
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1">
                  <View className="flex-row items-center gap-[9px]">
                    <Text className="text-[32px] font-extrabold text-white">
                      {character.name}
                    </Text>

                    <Ionicons
                      name="checkmark-circle"
                      size={23}
                      color="#A78BFA"
                    />
                  </View>
                </View>

                <Pressable
                  className="h-[46px] w-[46px] items-center justify-center rounded-full border border-[#6845A5] bg-[#30205D]"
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

            <RelationshipCard characterId={character.id} />
          </View>

          {/* About Section */}
          <View className="mx-5 mt-[25px] rounded-[19px] border border-[#302653] bg-[#17152F] p-[18px]">
            <View className="mb-3 flex-row items-center gap-[10px]">
              <Ionicons name="sparkles" size={22} color="#A78BFA" />

              <Text className="text-[18px] font-bold text-white">
                About {character.name}
              </Text>
            </View>

            <Text className="text-[14px] leading-[23px] text-[#B8B2D0]">
              {character.about}
            </Text>
          </View>

          {/* Interests */}
          <View className="mx-5 mt-[15px] rounded-[19px] border border-[#302653] bg-[#17152F] p-[18px]">
            <View className="mb-[15px] flex-row items-center gap-[10px]">
              <Ionicons
                name="game-controller"
                size={21}
                color="#D66BFF"
              />

              <Text className="text-[16px] font-bold text-white">
                Interests
              </Text>
            </View>

            <View className="flex-row flex-wrap justify-between gap-y-[15px]">
              {character.interests.map((interest, index) => (
                <View
                  key={`${interest.name}-${index}`}
                  className="w-[31%] items-center gap-[7px]"
                >
                  <View className="h-12 w-[55px] items-center justify-center rounded-xl border border-[#493578] bg-[#211C43]">
                    <Ionicons
                      name={interest.icon as keyof typeof Ionicons.glyphMap}
                      size={24}
                      color="#A78BFA"
                    />
                  </View>

                  <Text
                    className="text-center text-[11px] font-medium leading-[15px] text-[#D4CDE8]"
                    numberOfLines={2}
                  >
                    {interest.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Chat Button */}
        <View className="bg-[rgba(11,11,36,0.65)] px-5 pb-[10px] pt-3">
          <Pressable
            className="h-[58px] flex-row items-center justify-center gap-3 rounded-[18px] bg-[#8246F5] px-5"
            onPress={handleStartChat}
          >
            <Ionicons
              name="chatbubble-ellipses"
              size={21}
              color="#FFFFFF"
            />

            <Text className="text-[16px] font-bold text-white">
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