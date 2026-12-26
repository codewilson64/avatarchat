import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useState } from "react";
import { Alert } from "react-native";

export function useProfileImage() {
  const [loading, setLoading] = useState(false);

  const handlePickImage = useCallback(async (): Promise<string | null> => {
    try {
      setLoading(true);

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow AvatarChat to access your photos."
        );
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets.length) {
        return null;
      }

      const selectedImage = result.assets[0];
      const documentDirectory = FileSystem.documentDirectory;

      if (!documentDirectory) {
        throw new Error("App storage directory is unavailable.");
      }

      const imageDirectory = `${documentDirectory}profile-images/`;

      const directoryInfo = await FileSystem.getInfoAsync(imageDirectory);

      if (!directoryInfo.exists) {
        await FileSystem.makeDirectoryAsync(imageDirectory, {
          intermediates: true,
        });
      }

      const extension =
        selectedImage.fileName?.split(".").pop() ||
        selectedImage.mimeType?.split("/").pop() ||
        "jpg";

      const destination = `${imageDirectory}profile-${Date.now()}.${extension}`;

      await FileSystem.copyAsync({
        from: selectedImage.uri,
        to: destination,
      });

      return destination;
    } catch (error) {
      console.error("Failed to pick profile image:", error);

      Alert.alert(
        "Error",
        "Failed to select your profile picture."
      );

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    handlePickImage,
    loading,
  };
}

// Delete only images managed by AvatarChat.
export async function deleteProfileImage(uri: string | null) {
  if (!uri) return;

  const documentDirectory = FileSystem.documentDirectory;

  if (!documentDirectory) return;

  const imageDirectory = `${documentDirectory}profile-images/`;

  // Prevent deleting images outside the app's profile image directory.
  if (!uri.startsWith(imageDirectory)) return;

  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);

    if (fileInfo.exists) {
      await FileSystem.deleteAsync(uri, {
        idempotent: true,
      });
    }
  } catch (error) {
    console.error("Failed to delete previous profile image:", error);
  }
}
