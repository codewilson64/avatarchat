
import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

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
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={22} color="#AFA5C8" />
          </Pressable>

          <View style={styles.iconContainer}>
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

          <Text style={styles.title}>
            {isComplete ? "AI Model Ready!" : "Downloading AI Model"}
          </Text>

          <Text style={styles.description}>
            {isComplete
              ? "Your AI companions are ready! The AI model has been successfully downloaded and is stored on your device."
              : "Your AI companions are getting ready. You can continue exploring AvatarChat while the download is in progress."}
          </Text>

          {/* Percentage */}
          <View style={styles.progressContainer}>
            <Text
              style={[
                styles.percentage,
                isComplete && styles.completePercentage,
              ]}
            >
              {Math.round(clampedProgress)}%
            </Text>

            <Text style={styles.status}>
              {isComplete ? "Download complete!" : "Download in progress"}
            </Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                isComplete && styles.completeProgressFill,
                { width: `${clampedProgress}%` },
              ]}
            />
          </View>

          <View style={styles.bottomInfo}>
            <Ionicons
              name={
                isComplete
                  ? "checkmark-circle-outline"
                  : "information-circle-outline"
              }
              size={17}
              color={isComplete ? "#86E3B0" : "#A78BFA"}
            />

            <Text style={styles.bottomInfoText}>
              {isComplete
                ? "You can now chat with your AI companions, even offline."
                : "Keep your internet connection active until the download is complete."}
            </Text>
          </View>

          <Pressable
            style={[
              styles.doneButton,
              isComplete && styles.completeButton,
            ]}
            onPress={onClose}
          >
            <Text style={styles.doneButtonText}>
              {isComplete ? "Start Exploring" : "Continue Exploring"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(5, 4, 18, 0.82)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  modal: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#17112F",
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#493274",
    padding: 25,
    alignItems: "center",
  },

  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    padding: 5,
    zIndex: 1,
  },

  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#2B1D4B",
    borderWidth: 1,
    borderColor: "#7048B9",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 20,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 10,
    textAlign: "center",
  },

  description: {
    color: "#AFA6C9",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 28,
  },

  progressContainer: {
    alignItems: "center",
    marginBottom: 17,
  },

  percentage: {
    color: "#C5A5FF",
    fontSize: 36,
    fontWeight: "800",
  },

  completePercentage: {
    color: "#86E3B0",
  },

  status: {
    color: "#AFA6C9",
    fontSize: 12,
    marginTop: 3,
  },

  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 8,
    backgroundColor: "#392B50",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#A779F5",
    borderRadius: 8,
  },

  completeProgressFill: {
    backgroundColor: "#65C995",
  },

  bottomInfo: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 22,
    marginBottom: 24,
  },

  bottomInfoText: {
    flex: 1,
    color: "#9F96B8",
    fontSize: 11,
    lineHeight: 17,
  },

  doneButton: {
    width: "100%",
    height: 49,
    borderRadius: 14,
    backgroundColor: "#7543D5",
    alignItems: "center",
    justifyContent: "center",
  },

  completeButton: {
    backgroundColor: "#6842B5",
  },

  doneButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
