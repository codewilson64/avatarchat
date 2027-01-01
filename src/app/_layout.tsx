import { AIProvider } from "@/ai/AIProvider";
import { Stack } from "expo-router";
import "../../global.css";

export default function RootLayout() {
  return (
    <AIProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </AIProvider>
  );
}
