import { useAI } from "@/ai/AIProvider";
import AIModelDownloadModal from "@/components/AIModelDownloadModal";
import AIModelProgressButton from "@/components/AIModelProgressButton";
import AIModelProgressModal from "@/components/AIModelProgressModal";
import { popularCharacters } from "@/data/characters";
import { Character } from "@/types/character";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DiscoverScreen() {
  const { startDownload, downloadProgress, status, isDownloaded } = useAI();

  const [showDownloadModal, setShowDownloadModal] = useState(true);
  const [showProgressModal, setShowProgressModal] = useState(false);

  const handleDownload = () => {
    startDownload();
    setShowDownloadModal(false);
  };

  const handleStartChat = (character: Character) => {
    router.push({
      pathname: "/character/[id]",
      params: { id: character.id },
    });
  };

  useEffect(() => {
    if (!isDownloaded && status !== "downloading") {
      setShowDownloadModal(true);
    } else {
      setShowDownloadModal(false);
    }
  }, [isDownloaded, status]);

  return (
    <SafeAreaView className="flex-1 bg-[#0B0B24]" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-5 pt-3"
      >
        {/* Header */}
        <View className="mb-7 flex-row items-center justify-between">
          <View className="flex-row items-center gap-[9px]">
            <Ionicons name="sparkles" size={28} color="#A78BFA" />

            <Text className="text-[23px] font-extrabold text-white">
              Avatar<Text className="text-[#A78BFA]">Chat</Text>
            </Text>
          </View>

          <View className="flex-row items-center gap-[10px]">
            {status === "downloading" && (
              <AIModelProgressButton
                progress={downloadProgress}
                onPress={() => setShowProgressModal(true)}
              />
            )}
          </View>
        </View>

        {/* Page Heading */}
        <View className="mb-[22px]">
          <Text className="mb-[7px] text-[29px] font-extrabold text-white">
            Discover Characters
          </Text>

          <Text className="text-[15px] text-[#A5A1C0]">
            Find someone interesting to talk to.
          </Text>
        </View>

        {/* Character Grid */}
        <View className="flex-row flex-wrap justify-between gap-y-[14px]">
          {popularCharacters.map((character) => (
            <Pressable
              key={character.id}
              className="h-[265px] w-[48.5%] overflow-hidden rounded-[17px] border border-[#443078] bg-[#211542]"
              onPress={() => handleStartChat(character)}
            >
              <Image
                source={character.image}
                className="absolute inset-0 h-full w-full"
                resizeMode="cover"
              />

              {/* Dark bar only at the bottom */}
              <View className="absolute bottom-0 left-0 right-0 flex-row items-end justify-between bg-[rgba(10,8,30,0.72)] p-[11px]">
                <View className="flex-1">
                  <Text className="mb-1 text-[16px] font-extrabold text-white">
                    {character.name}
                  </Text>

                  <Text className="text-[10px] text-[#D1CBE8]">
                    {character.description}
                  </Text>
                </View>

                <View className="ml-[5px] h-[29px] w-[29px] items-center justify-center rounded-full bg-[rgba(125,78,220,0.65)]">
                  <Ionicons
                    name="arrow-forward"
                    size={17}
                    color="#FFFFFF"
                  />
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        <View className="h-[105px]" />
      </ScrollView>

      <AIModelDownloadModal
        visible={showDownloadModal}
        onDownload={handleDownload}
        onClose={() => setShowDownloadModal(false)}
      />

      <AIModelProgressModal
        visible={showProgressModal}
        progress={downloadProgress}
        onClose={() => setShowProgressModal(false)}
      />
    </SafeAreaView>
  );
}