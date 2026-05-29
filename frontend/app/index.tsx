import { darkColors, lightColors } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ONBOARDING_KEY } from "./onboarding";

const LOGO_SOURCE = require("../assets/images/ivcon.jpeg");

export default function Index() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { width } = useWindowDimensions();
  const logoSize = Math.min(width * 0.5, 200);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (user) {
      if (user.role === "buyer") router.replace("/buyer");
      else router.replace("/seller/Dashboard");
      return;
    }
    timerRef.current = setTimeout(async () => {
      const onboarded = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (onboarded) {
        router.replace("/auth/login");
      } else {
        router.replace("/onboarding");
      }
    }, 2000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading...</Text>
      </View>
    );
  }

  if (user) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top", "bottom"]}>
      <View style={styles.inner}>
        <Image
          source={LOGO_SOURCE}
          style={[styles.logo, { width: logoSize, height: logoSize }]}
          resizeMode="contain"
          accessibilityLabel="TradePay Logo"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  inner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logo: {
    borderRadius: 16,
  },
});
