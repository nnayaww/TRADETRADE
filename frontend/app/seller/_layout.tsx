import { Stack } from 'expo-router';

export default function SellerLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        animationDuration: 200,
      }}
    >
      <Stack.Screen name="Dashboard" />
      <Stack.Screen name="Orders" />
      <Stack.Screen name="OrderDetail" />
      <Stack.Screen name="ProductList" options={{ headerShown: false }} />
      <Stack.Screen name="Reviews" options={{ headerShown: false }} />
      <Stack.Screen name="Profile" options={{ headerShown: false }} />
      <Stack.Screen name="Notifications" options={{ headerShown: false }} />
      <Stack.Screen name="AddProduct" options={{ headerShown: false }} />
      <Stack.Screen name="Live" options={{ headerShown: false }} />
      <Stack.Screen name="Analytics" options={{ headerShown: false }} />
      <Stack.Screen name="Inventory" options={{ headerShown: false }} />
      <Stack.Screen name="Discounts" options={{ headerShown: false }} />
      <Stack.Screen name="CustomerMessages" options={{ headerShown: false }} />
      <Stack.Screen name="Payout" options={{ headerShown: false }} />
      <Stack.Screen 
        name="EditProduct" 
        options={{ 
          headerShown: true, 
          title: 'Edit Product', 
          headerStyle: { backgroundColor: '#5C6AC4' }, 
          headerTintColor: '#FFF',
          animation: 'fade',
        }} 
      />
      <Stack.Screen 
        name="SalesSummary" 
        options={{ 
          headerShown: true, 
          title: 'Sales Summary', 
          headerStyle: { backgroundColor: '#5C6AC4' }, 
          headerTintColor: '#FFF',
          animation: 'fade',
        }} 
      />
    </Stack>
  );
}
