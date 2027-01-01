import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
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
      <SafeAreaView className="flex-1 bg-[#0B0B24]">
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator size="large" color="#A78BFA" />
          <Text className="text-[13px] text-[#85809F]">
            Loading profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#0B0B24]" edges={["top"]}>
      <ScrollView
        contentContainerClassName="px-5 pb-[35px] pt-[25px]"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="mb-[30px]">
          <Text className="text-[26px] font-bold text-white">
            My Profile
          </Text>

          <Text className="mt-[6px] text-[13px] text-[#85809F]">
            Manage your personal information
          </Text>
        </View>

        {/* Profile Picture */}
        <View className="mb-8 items-center">
          <Pressable
            className="relative"
            onPress={handleChangeProfileImage}
            disabled={imageLoading}
          >
            {profile.profileImage ? (
              <Image
                source={{ uri: profile.profileImage }}
                className="h-28 w-28 rounded-full border-2 border-[#8246F5] bg-[#211C3D]"
              />
            ) : (
              <View className="h-28 w-28 items-center justify-center rounded-full border-2 border-[#8246F5] bg-[#211C3D]">
                <Ionicons
                  name="person"
                  size={55}
                  color="#A78BFA"
                />
              </View>
            )}

            <View className="absolute bottom-[2px] right-0 h-[35px] w-[35px] items-center justify-center rounded-[18px] border-[3px] border-[#0B0B24] bg-[#8246F5]">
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

          <Text className="mt-[14px] text-[13px] font-semibold text-[#A78BFA]">
            Change Profile Photo
          </Text>

          <Text className="mt-[5px] text-[11px] text-[#77728F]">
            Choose a picture that represents you
          </Text>
        </View>

        {/* Personal Information */}
        <View className="mb-[25px]">
          <View className="mb-[13px] flex-row items-center gap-[9px]">
            <Ionicons
              name="person-outline"
              size={19}
              color="#A78BFA"
            />

            <Text className="text-[15px] font-bold text-white">
              Personal Information
            </Text>
          </View>

          <View className="gap-5 rounded-[17px] border border-[#25213E] bg-[#15132F] p-[17px]">
            <View className="gap-[9px]">
              <Text className="text-[12px] font-semibold text-[#B8B2D1]">
                Display Name
              </Text>

              <TextInput
                className="h-[49px] rounded-[11px] border border-[#30294F] bg-[#211C3D] px-[14px] text-[13px] text-white"
                value={profile.displayName}
                onChangeText={(value) =>
                  updateProfile("displayName", value)
                }
                placeholder="Enter your name"
                placeholderTextColor="#85809F"
              />
            </View>

            <View className="gap-[9px]">
              <Text className="text-[12px] font-semibold text-[#B8B2D1]">
                Username
              </Text>

              <View className="h-[49px] flex-row items-center gap-[9px] rounded-[11px] border border-[#30294F] bg-[#211C3D] px-[14px]">
                <Text className="text-[15px] font-semibold text-[#A78BFA]">
                  @
                </Text>

                <TextInput
                  className="flex-1 text-[13px] text-white"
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

            <View className="gap-[9px]">
              <Text className="text-[12px] font-semibold text-[#B8B2D1]">
                About Me
              </Text>

              <TextInput
                className="min-h-[95px] rounded-[11px] border border-[#30294F] bg-[#211C3D] px-[14px] py-3 text-[13px] text-white"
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

              <Text className="-mt-[3px] text-right text-[10px] text-[#77728F]">
                {profile.bio.length} / 150
              </Text>
            </View>
          </View>
        </View>

        {/* Account Information */}
        <View className="mb-[25px]">
          <View className="mb-[13px] flex-row items-center gap-[9px]">
            <Ionicons
              name="shield-checkmark-outline"
              size={19}
              color="#A78BFA"
            />

            <Text className="text-[15px] font-bold text-white">
              Account Information
            </Text>
          </View>

          <View className="gap-5 rounded-[17px] border border-[#25213E] bg-[#15132F] p-[17px]">
            <View className="gap-[9px]">
              <Text className="text-[12px] font-semibold text-[#B8B2D1]">
                Email Address
              </Text>

              <View className="h-[49px] flex-row items-center gap-[9px] rounded-[11px] border border-[#30294F] bg-[#211C3D] px-[14px]">
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color="#85809F"
                />

                <TextInput
                  className="flex-1 text-[13px] text-white"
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

            <View className="flex-row items-center justify-between border-t border-[#30294F] pt-4">
              <View>
                <Text className="text-[12px] font-semibold text-[#B8B2D1]">
                  Member Since
                </Text>

                <Text className="mt-[7px] text-[13px] text-white">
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
          className={`mt-[3px] h-[53px] flex-row items-center justify-center gap-[9px] rounded-[14px] bg-[#8246F5] ${
            saving ? "opacity-60" : ""
          }`}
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

              <Text className="text-[15px] font-bold text-white">
                Save Profile
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}