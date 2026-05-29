import { darkColors, lightColors } from '@/constants/theme';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

export default function Cart() {
  const router = useRouter();
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  if (items.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background, paddingTop: insets.top + 48 }]}>
        <Ionicons name="cart-outline" size={80} color={colors.border} />
        <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Your cart is empty</Text>
        <Text style={[styles.emptySub, { color: colors.textMuted }]}>Add items from Home to get started</Text>
        <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace('/buyer')}>
          <Text style={styles.shopBtnText}>Start Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: PRIMARY }]}>
        <Text style={styles.headerTitle}>Cart ({totalItems} items)</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.cartItem, { backgroundColor: colors.card }]}>
            <Image source={{ uri: item.product.image }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
              <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={2}>
                {item.product.name}
              </Text>
              {item.product.shopName && (
                <Text style={[styles.shopName, { color: colors.textMuted }]}>{item.product.shopName}</Text>
              )}
              <Text style={styles.itemPrice}>GH₵{item.product.price.toFixed(2)}</Text>
              <View style={styles.quantityRow}>
                <TouchableOpacity
                  style={[styles.qtyBtn, { backgroundColor: colors.background }]}
                  onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.qtyText, { color: colors.text }]}>{item.quantity}</Text>
                <TouchableOpacity
                  style={[styles.qtyBtn, { backgroundColor: colors.background }]}
                  onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.rightCol}>
              <TouchableOpacity onPress={() => removeFromCart(item.product.id)}>
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </TouchableOpacity>
              <Text style={[styles.lineTotal, { color: colors.text }]}>
                GH₵{(item.product.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      />

      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 36 }]}>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total</Text>
          <Text style={styles.totalPrice}>GH₵{totalPrice.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => router.push('/buyer/Checkout')}>
          <Text style={styles.checkoutText}>Checkout</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 14, paddingHorizontal: 16 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  list: { padding: 12, paddingBottom: 140 },
  cartItem: { flexDirection: 'row', borderRadius: 12, padding: 12, marginBottom: 10, alignItems: 'flex-start', gap: 12 },
  itemImage: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#EEE' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '500', marginBottom: 2, lineHeight: 20 },
  shopName: { fontSize: 11, marginBottom: 4 },
  itemPrice: { fontSize: 15, fontWeight: '700', color: PRIMARY, marginBottom: 8 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  qtyBtn: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  qtyText: { fontSize: 15, fontWeight: '600', minWidth: 24, textAlign: 'center' },
  rightCol: { alignItems: 'flex-end', justifyContent: 'space-between', paddingVertical: 4, minHeight: 80 },
  lineTotal: { fontSize: 14, fontWeight: '700' },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 16, paddingTop: 14, borderTopWidth: 1,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 },
  totalLabel: { fontSize: 14 },
  totalPrice: { fontSize: 22, fontWeight: '800', color: PRIMARY },
  checkoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: PRIMARY, paddingVertical: 14, borderRadius: 24,
  },
  checkoutText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptySub: { fontSize: 14 },
  shopBtn: { marginTop: 8, backgroundColor: PRIMARY, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24 },
  shopBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
