import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, Text, View } from "react-native";

type Props = {
  visible: boolean;
  onDownload: () => void;
  onClose: () => void;
};

export default function AIModelDownloadModal({
  visible,
  onDownload,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-[rgba(5,4,18,0.82)] px-6">
        <View className="w-full max-w-[400px] items-center rounded-[26px] border border-[#493274] bg-[#17112F] p-6">
          {/* AI Icon */}
          <View className="mb-[22px] h-[88px] w-[88px] items-center justify-center rounded-full border border-[#7048B9] bg-[#281B4B]">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-[#382363]">
              <Ionicons
                name="sparkles"
                size={38}
                color="#C4A5FF"
              />
            </View>
          </View>

          {/* Heading */}
          <Text className="mb-[10px] text-center text-[23px] font-extrabold text-white">
            Meet Your AI Companions
          </Text>

          <Text className="mb-6 text-center text-sm leading-[21px] text-[#B9B1D0]">
            To start chatting, AvatarChat needs to download
            its AI model to your device.
          </Text>

          {/* Information */}
          <View className="mb-[26px] w-full gap-[19px]">
            <View className="flex-row items-start gap-[13px]">
              <View className="h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#2B2048]">
                <Ionicons
                  name="cloud-download-outline"
                  size={19}
                  color="#B794F6"
                />
              </View>

              <View className="flex-1">
                <Text className="mb-1 text-sm font-bold text-white">
                  One-time Download
                </Text>
                <Text className="text-xs leading-[18px] text-[#A9A1C0]">
                  Download the model once and keep it on your device.
                </Text>
              </View>
            </View>

            <View className="flex-row items-start gap-[13px]">
              <View className="h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#2B2048]">
                <Ionicons
                  name="wifi-outline"
                  size={19}
                  color="#B794F6"
                />
              </View>

              <View className="flex-1">
                <Text className="mb-1 text-sm font-bold text-white">
                  Chat Offline
                </Text>
                <Text className="text-xs leading-[18px] text-[#A9A1C0]">
                  Chat with your AI companions without an internet connection
                  after setup.
                </Text>
              </View>
            </View>

            <View className="flex-row items-start gap-[13px]">
              <View className="h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#2B2048]">
                <Ionicons
                  name="phone-portrait-outline"
                  size={19}
                  color="#B794F6"
                />
              </View>

              <View className="flex-1">
                <Text className="mb-1 text-sm font-bold text-white">
                  Runs on Your Device
                </Text>
                <Text className="text-xs leading-[18px] text-[#A9A1C0]">
                  Your conversations are processed locally.
                </Text>
              </View>
            </View>
          </View>

          {/* Download Button */}
          <Pressable
            className="mb-[10px] h-[53px] w-full flex-row items-center justify-center gap-[9px] rounded-[15px] bg-[#8146E8]"
            onPress={onDownload}
          >
            <Ionicons
              name="download-outline"
              size={20}
              color="#FFFFFF"
            />
            <Text className="text-[15px] font-bold text-white">
              Download AI Model
            </Text>
          </Pressable>

          {/* Later Button */}
          <Pressable
            className="h-[45px] w-full items-center justify-center"
            onPress={onClose}
          >
            <Text className="text-sm font-semibold text-[#B9A5E8]">
              Maybe Later
            </Text>
          </Pressable>

          <Text className="mt-[10px] text-center text-[10px] text-[#817899]">
            We recommend using Wi-Fi for the initial download.
          </Text>
        </View>
      </View>
    </Modal>
  );
}