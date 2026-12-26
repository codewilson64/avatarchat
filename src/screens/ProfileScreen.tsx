import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  getUserProfile,
  initProfileDatabase,
  saveUserProfile,
} from "../database/profileDatabase";

import { deleteProfileImage, useProfileImage } from "@/hooks/useProfileImage";
import type { UserProfile } from "../types/profile";

const DEFAULT_PROFILE: UserProfile = {
  id: "user_001",
  displayName: "",
  username: "",
  bio: "",
  email: "",
  profileImage: null,
  memberSince: new Date().toISOString(),
};

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { handlePickImage, loading: imageLoading } = useProfileImage();

  const handleChangeProfileImage = async () => {
    const newUri = await handlePickImage();

    if (!newUri) return;

    const previousUri = profile.profileImage;

    const updatedProfile = {
      ...profile,
      profileImage: newUri,
    };

    try {
      // Save new image URI first.
      await saveUserProfile(updatedProfile);

      // Update UI after successful persistence.
      setProfile(updatedProfile);

      // Delete previous image only after successful save.
      if (previousUri && previousUri !== newUri) {
        await deleteProfileImage(previousUri);
      }
    } catch (error) {
      console.error("Failed to update profile image:", error);

      // Remove newly copied image if saving failed.
      await deleteProfileImage(newUri);

      Alert.alert(
        "Error",
        "Failed to save your new profile picture."
      );
    }
  };

  useEffect(() => {
    async function loadProfile() {
      try {
        await initProfileDatabase();

        const savedProfile = await getUserProfile();

        if (savedProfile) {
          setProfile({
            ...DEFAULT_PROFILE,
            ...savedProfile,
          });
        }
      } catch (error) {
        console.error("Failed to load profile:", error);
        Alert.alert("Error", "Failed to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const updateProfile = <K extends keyof UserProfile>(
    field: K,
    value: UserProfile[K]
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      await saveUserProfile({
        ...profile,
        displayName: profile.displayName.trim(),
        username: profile.username.trim(),
        bio: profile.bio.trim(),
        email: profile.email.trim(),
      });

      Alert.alert("Success", "Your profile has been saved.");
    } catch (error) {
      console.error("Failed to save profile:", error);
      Alert.alert("Error", "Failed to save your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#A78BFA" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>My Profile</Text>
          <Text style={styles.subtitle}>
            Manage your personal information
          </Text>
        </View>

        {/* Profile Picture */}
        <View style={styles.avatarSection}>
          <Pressable
            style={styles.avatarContainer}
            onPress={handleChangeProfileImage}
            disabled={imageLoading}
          >
            {profile.profileImage ? (
              <Image
                source={{ uri: profile.profileImage }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatar}>
                <Ionicons
                  name="person"
                  size={55}
                  color="#A78BFA"
                />
              </View>
            )}

            <View style={styles.editIcon}>
              {imageLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons
                  name="camera"
                  size={17}
                  color="#FFFFFF"
                />
              )}
            </View>
          </Pressable>

          <Text style={styles.changePhoto}>
            Change Profile Photo
          </Text>

          <Text style={styles.avatarHint}>
            Choose a picture that represents you
          </Text>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name="person-outline"
              size={19}
              color="#A78BFA"
            />
            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Display Name</Text>

              <TextInput
                style={styles.input}
                value={profile.displayName}
                onChangeText={(value) =>
                  updateProfile("displayName", value)
                }
                placeholder="Enter your name"
                placeholderTextColor="#85809F"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username</Text>

              <View style={styles.inputWithIcon}>
                <Text style={styles.inputPrefix}>@</Text>

                <TextInput
                  style={styles.usernameInput}
                  value={profile.username}
                  onChangeText={(value) =>
                    updateProfile("username", value)
                  }
                  placeholder="Enter username"
                  placeholderTextColor="#85809F"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>About Me</Text>

              <TextInput
                style={styles.bioInput}
                value={profile.bio}
                onChangeText={(value) =>
                  updateProfile("bio", value)
                }
                placeholder="Tell us something about yourself..."
                placeholderTextColor="#85809F"
                multiline
                textAlignVertical="top"
                maxLength={150}
              />

              <Text style={styles.characterCount}>
                {profile.bio.length} / 150
              </Text>
            </View>
          </View>
        </View>

        {/* Account Information */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name="shield-checkmark-outline"
              size={19}
              color="#A78BFA"
            />
            <Text style={styles.sectionTitle}>
              Account Information
            </Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>

              <View style={styles.inputWithIcon}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color="#85809F"
                />

                <TextInput
                  style={styles.accountInput}
                  value={profile.email}
                  onChangeText={(value) =>
                    updateProfile("email", value)
                  }
                  placeholder="Email address"
                  placeholderTextColor="#85809F"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.accountRow}>
              <View>
                <Text style={styles.label}>Member Since</Text>

                <Text style={styles.accountValue}>
                  {new Date(profile.memberSince).toLocaleDateString(
                    "en-US",
                    {
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </Text>
              </View>

              <Ionicons
                name="calendar-outline"
                size={20}
                color="#85809F"
              />
            </View>
          </View>
        </View>

        {/* Save Button */}
        <Pressable
          style={[
            styles.saveButton,
            saving && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.saveButtonText}>
                Save Profile
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0B0B24",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 35,
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  loadingText: {
    color: "#85809F",
    fontSize: 13,
  },

  header: {
    marginBottom: 30,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  subtitle: {
    fontSize: 13,
    color: "#85809F",
    marginTop: 6,
  },

  avatarSection: {
    alignItems: "center",
    marginBottom: 32,
  },

  avatarContainer: {
    position: "relative",
  },

  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: "#211C3D",
    borderWidth: 2,
    borderColor: "#8246F5",
    alignItems: "center",
    justifyContent: "center",
  },

  editIcon: {
    position: "absolute",
    right: 0,
    bottom: 2,
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: "#8246F5",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#0B0B24",
  },

  changePhoto: {
    color: "#A78BFA",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 14,
  },

  avatarHint: {
    color: "#77728F",
    fontSize: 11,
    marginTop: 5,
  },

  section: {
    marginBottom: 25,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 13,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  formCard: {
    backgroundColor: "#15132F",
    borderRadius: 17,
    padding: 17,
    borderWidth: 1,
    borderColor: "#25213E",
    gap: 20,
  },

  inputGroup: {
    gap: 9,
  },

  label: {
    color: "#B8B2D1",
    fontSize: 12,
    fontWeight: "600",
  },

  input: {
    height: 49,
    backgroundColor: "#211C3D",
    borderRadius: 11,
    paddingHorizontal: 14,
    fontSize: 13,
    color: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#30294F",
  },

  inputWithIcon: {
    height: 49,
    backgroundColor: "#211C3D",
    borderRadius: 11,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: "#30294F",
  },

  inputPrefix: {
    color: "#A78BFA",
    fontSize: 15,
    fontWeight: "600",
  },

  usernameInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
  },

  accountInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
  },

  bioInput: {
    minHeight: 95,
    backgroundColor: "#211C3D",
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
    color: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#30294F",
  },

  characterCount: {
    color: "#77728F",
    fontSize: 10,
    textAlign: "right",
    marginTop: -3,
  },

  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#30294F",
  },

  accountValue: {
    color: "#FFFFFF",
    fontSize: 13,
    marginTop: 7,
  },

  saveButton: {
    height: 53,
    backgroundColor: "#8246F5",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 3,
  },

  saveButtonDisabled: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  footerText: {
    color: "#77728F",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 17,
    marginTop: 17,
    paddingHorizontal: 15,
  },
});
