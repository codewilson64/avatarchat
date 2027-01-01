import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, Text, View } from "react-native";

type Props = {
  visible: boolean;
  progress?: number;
  isComplete?: boolean;
  onClose: () => void;
};

export default function AIModelProgressModal({
  visible,
  progress = 0,
  isComplete = false,
  onClose,
}: Props) {
  const clampedProgress = isComplete
    ? 100
    : Math.min(100, Math.max(0, progress));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-[rgba(5,4,18,0.82)] px-6">
        <View className="w-full max-w-[400px] items-center rounded-[25px] border border-[#493274] bg-[#17112F] p-[25px]">
          <Pressable
            className="absolute right-[15px] top-[15px] z-10 p-[5px]"
            onPress={onClose}
          >
            <Ionicons name="close" size={22} color="#AFA5C8" />
          </Pressable>

          <View className="mb-5 mt-3 h-[76px] w-[76px] items-center justify-center rounded-full border border-[#7048B9] bg-[#2B1D4B]">
            <Ionicons
              name={
                isComplete
                  ? "checkmark-circle-outline"
                  : "cloud-download-outline"
              }
              size={34}
              color={isComplete ? "#86E3B0" : "#C4A5FF"}
            />
          </View>

          <Text className="mb-[10px] text-center text-[21px] font-extrabold text-white">
            {isComplete ? "AI Model Ready!" : "Downloading AI Model"}
          </Text>

          <Text className="mb-7 text-center text-[13px] leading-5 text-[#AFA6C9]">
            {isComplete
              ? "Your AI companions are ready! The AI model has been successfully downloaded and is stored on your device."
              : "Your AI companions are getting ready. You can continue exploring AvatarChat while the download is in progress."}
          </Text>

          {/* Percentage */}
          <View className="mb-[17px] items-center">
            <Text
              className={`text-4xl font-extrabold ${
                isComplete ? "text-[#86E3B0]" : "text-[#C5A5FF]"
              }`}
            >
              {Math.round(clampedProgress)}%
            </Text>

            <Text className="mt-[3px] text-xs text-[#AFA6C9]">
              {isComplete ? "Download complete!" : "Download in progress"}
            </Text>
          </View>

          {/* Progress bar */}
          <View className="h-2 w-full overflow-hidden rounded-lg bg-[#392B50]">
            <View
              className={`h-full rounded-lg ${
                isComplete ? "bg-[#65C995]" : "bg-[#A779F5]"
              }`}
              style={{ width: `${clampedProgress}%` }}
            />
          </View>

          <View className="mb-6 mt-[22px] w-full flex-row items-start gap-2">
            <Ionicons
              name={
                isComplete
                  ? "checkmark-circle-outline"
                  : "information-circle-outline"
              }
              size={17}
              color={isComplete ? "#86E3B0" : "#A78BFA"}
            />

            <Text className="flex-1 text-[11px] leading-[17px] text-[#9F96B8]">
              {isComplete
                ? "You can now chat with your AI companions, even offline."
                : "Keep your internet connection active until the download is complete."}
            </Text>
          </View>

          <Pressable
            className={`h-[49px] w-full items-center justify-center rounded-[14px] ${
              isComplete ? "bg-[#6842B5]" : "bg-[#7543D5]"
            }`}
            onPress={onClose}
          >
            <Text className="text-sm font-bold text-white">
              {isComplete ? "Start Exploring" : "Continue Exploring"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}