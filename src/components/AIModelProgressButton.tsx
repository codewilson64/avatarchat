import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type Props = {
  progress?: number;
  onPress?: () => void;
};

export default function AIModelProgressButton({
  progress = 64,
  onPress,
}: Props) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <Pressable
      className="h-[38px] min-w-[91px] flex-row items-center justify-center gap-[7px] rounded-[20px] border border-[#65449B] bg-[#261A42] px-[11px]"
      onPress={onPress}
    >
      <Ionicons
        name="download-outline"
        size={17}
        color="#D8C3FF"
      />

      <Text className="text-xs font-bold text-[#E9DFFF]">
        {Math.round(clampedProgress)}%
      </Text>

      <View className="h-1 w-6 overflow-hidden rounded bg-[#49365F]">
        <View
          className="h-full rounded bg-[#B58AFF]"
          style={{ width: `${clampedProgress}%` }}
        />
      </View>
    </Pressable>
  );
}