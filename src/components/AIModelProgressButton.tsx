import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  progress?: number;
  onPress?: () => void;
};

export default function AIModelProgressButton({ progress = 64, onPress }: Props) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
    >
      <Ionicons
        name="download-outline"
        size={17}
        color="#D8C3FF"
      />

      <Text style={styles.progressText}>
        {Math.round(clampedProgress)}%
      </Text>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${clampedProgress}%` },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 38,
    minWidth: 91,
    paddingHorizontal: 11,
    borderRadius: 20,
    backgroundColor: "#261A42",
    borderWidth: 1,
    borderColor: "#65449B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  progressText: {
    color: "#E9DFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  progressTrack: {
    width: 24,
    height: 4,
    backgroundColor: "#49365F",
    borderRadius: 4,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#B58AFF",
    borderRadius: 4,
  },
});
