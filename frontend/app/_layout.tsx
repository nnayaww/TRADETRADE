import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { RecentlyViewedProvider } from "@/contexts/RecentlyViewedContext";
import { SellerProductsProvider } from "@/contexts/SellerProductsContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { WalletProvider } from "@/contexts/WalletContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const inAuth = segments[0] === "auth";
    const inBuyer = segments[0] === "buyer";
    const inSeller = segments[0] === "seller";

    if (!user && (inBuyer || inSeller)) {
      router.replace("/auth/login");
      return;
    }

    if (user && inAuth) {
      if (user.role === "buyer") router.replace("/buyer");
      else router.replace("/seller/Dashboard");
      return;
    }

    if (user && inBuyer && user.role !== "buyer") {
      router.replace("/seller/Dashboard");
      return;
    }
    if (user && inSeller && user.role !== "seller") {
      router.replace("/buyer");
      return;
    }
  }, [user, isLoading, segments]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider>
          <WalletProvider>
            <SellerProductsProvider>
              <NotificationsProvider>
                <CartProvider>
                  <WishlistProvider>
                    <RecentlyViewedProvider>
                      <RootLayoutNav />
                    </RecentlyViewedProvider>
                  </WishlistProvider>
                </CartProvider>
              </NotificationsProvider>
            </SellerProductsProvider>
          </WalletProvider>
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
