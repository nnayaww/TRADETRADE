import { Stack } from 'expo-router';

export default function BuyerLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#5C6AC4' },
        headerTintColor: '#FFF',
        headerTitleStyle: { fontWeight: '600', fontSize: 17 },
        headerBackTitle: '',
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="Orders" options={{ title: 'Orders', headerBackTitle: '' }} />
      <Stack.Screen name="Notifications" options={{ headerShown: false }} />
      <Stack.Screen name="Checkout" options={{ title: 'Checkout', headerBackTitle: '' }} />
      <Stack.Screen name="OrderConfirmation" options={{ title: 'Order Placed', headerBackTitle: '' }} />
      <Stack.Screen name="ProductDetail" options={{ title: 'Product', headerBackTitle: '' }} />
      <Stack.Screen name="QRScanner" options={{ title: 'Scan QR Code', headerShown: false }} />
      <Stack.Screen name="Wallet" options={{ title: 'My Wallet', headerBackTitle: '' }} />
      <Stack.Screen name="Category" options={{ headerShown: false }} />
      <Stack.Screen name="ProductListing" options={{ headerShown: false }} />
      <Stack.Screen name="Search" options={{ headerShown: false }} />
      <Stack.Screen name="OrderTracking" options={{ headerShown: false }} />
      <Stack.Screen name="BuyerProfile" options={{ headerShown: false }} />
      <Stack.Screen name="ShopPage" options={{ headerShown: false }} />
      <Stack.Screen name="Messages" options={{ headerShown: false }} />
      <Stack.Screen name="RateReview" options={{ headerShown: false }} />
      <Stack.Screen name="Addresses" options={{ headerShown: false }} />
      <Stack.Screen name="PaymentMethods" options={{ headerShown: false }} />
      <Stack.Screen name="Returns" options={{ headerShown: false }} />
      <Stack.Screen name="Coupons" options={{ headerShown: false }} />
      <Stack.Screen name="Referral" options={{ headerShown: false }} />
      <Stack.Screen name="Compare" options={{ headerShown: false }} />
      <Stack.Screen name="Dispute" options={{ headerShown: false }} />
    </Stack>
  );
}
