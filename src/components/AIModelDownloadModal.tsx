import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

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
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* AI Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.iconGlow}>
              <Ionicons
                name="sparkles"
                size={38}
                color="#C4A5FF"
              />
            </View>
          </View>

          {/* Heading */}
          <Text style={styles.title}>
            Meet Your AI Companions
          </Text>

          <Text style={styles.description}>
            To start chatting, AvatarChat needs to download
            its AI model to your device.
          </Text>

          {/* Information */}
          <View style={styles.infoContainer}>
            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="cloud-download-outline"
                  size={19}
                  color="#B794F6"
                />
              </View>

              <View style={styles.infoTextContainer}>
                <Text style={styles.infoTitle}>
                  One-time Download
                </Text>
                <Text style={styles.infoDescription}>
                  Download the model once and keep it on your device.
                </Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="wifi-outline"
                  size={19}
                  color="#B794F6"
                />
              </View>

              <View style={styles.infoTextContainer}>
                <Text style={styles.infoTitle}>
                  Chat Offline
                </Text>
                <Text style={styles.infoDescription}>
                  Chat with your AI companions without an internet connection
                  after setup.
                </Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="phone-portrait-outline"
                  size={19}
                  color="#B794F6"
                />
              </View>

              <View style={styles.infoTextContainer}>
                <Text style={styles.infoTitle}>
                  Runs on Your Device
                </Text>
                <Text style={styles.infoDescription}>
                  Your conversations are processed locally.
                </Text>
              </View>
            </View>
          </View>

          {/* Download Button */}
          <Pressable
            style={styles.downloadButton}
            onPress={onDownload}
          >
            <Ionicons
              name="download-outline"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.downloadButtonText}>
              Download AI Model
            </Text>
          </Pressable>

          {/* Later Button */}
          <Pressable
            style={styles.laterButton}
            onPress={onClose}
          >
            <Text style={styles.laterButtonText}>
              Maybe Later
            </Text>
          </Pressable>

          <Text style={styles.footerText}>
            We recommend using Wi-Fi for the initial download.
          </Text>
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

  modalContainer: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#17112F",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#493274",
    padding: 24,
    alignItems: "center",
  },

  iconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#281B4B",
    borderWidth: 1,
    borderColor: "#7048B9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  iconGlow: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#382363",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },

  description: {
    color: "#B9B1D0",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 24,
  },

  infoContainer: {
    width: "100%",
    gap: 19,
    marginBottom: 26,
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
  },

  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#2B2048",
    alignItems: "center",
    justifyContent: "center",
  },

  infoTextContainer: {
    flex: 1,
  },

  infoTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },

  infoDescription: {
    color: "#A9A1C0",
    fontSize: 12,
    lineHeight: 18,
  },

  downloadButton: {
    width: "100%",
    height: 53,
    borderRadius: 15,
    backgroundColor: "#8146E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: 10,
  },

  downloadButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  laterButton: {
    width: "100%",
    height: 45,
    alignItems: "center",
    justifyContent: "center",
  },

  laterButtonText: {
    color: "#B9A5E8",
    fontSize: 14,
    fontWeight: "600",
  },

  footerText: {
    color: "#817899",
    fontSize: 10,
    textAlign: "center",
    marginTop: 10,
  },
});
