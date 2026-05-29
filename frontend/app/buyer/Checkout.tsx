import { darkColors, lightColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useNotifications } from '@/contexts/NotificationsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const SAVED_ADDRESSES = [
  { id: '1', label: 'Home', name: 'Kwame Mensah', street: '12 Accra Road', city: 'Accra', phone: '0244123456' },
  { id: '2', label: 'Work', name: 'Kwame Mensah', street: '5 Liberation Ave', city: 'Kumasi', phone: '0244123456' },
];

const PAYMENT_METHODS = [
  { id: '1', type: 'momo', label: 'MTN Mobile Money', detail: '024 *** 3456', icon: 'phone-portrait-outline' },
  { id: '2', type: 'card', label: 'Visa Card', detail: '**** 4242', icon: 'card-outline' },
  { id: '3', type: 'wallet', label: 'TradePay Wallet', detail: '', icon: 'wallet-outline' },
];

export default function Checkout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { items, totalPrice, clearCart } = useCart();
  const { balance, placeOrder } = useWallet();
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const [selectedAddress, setSelectedAddress] = useState(SAVED_ADDRESSES[0].id);
  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_METHODS[2].id);
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');

  const discount = couponApplied ? totalPrice * 0.1 : 0;
  const finalTotal = totalPrice - discount;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'SAVE10') {
      setCouponApplied(true);
      setCouponError('');
    } else {
      setCouponApplied(false);
      setCouponError('Invalid coupon code');
    }
  };

  const handlePlaceOrder = () => {
    const paymentMethod = PAYMENT_METHODS.find(p => p.id === selectedPayment);
    if (paymentMethod?.type === 'wallet' && finalTotal > balance) {
      Alert.alert('Insufficient balance', `You need GH₵${finalTotal.toFixed(2)} but have GH₵${balance.toFixed(2)}. Top up in Wallet.`);
      return;
    }
    const order = placeOrder({
      userId: user?.id ?? 'guest',
      items: items.map(i => ({
        productId: i.product.id,
        productName: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
        image: i.product.image,
      })),
      total: finalTotal,
    });
    addNotification({ title: 'Order placed', body: `Order #${order.id.slice(-8)} — GH₵${order.total.toFixed(2)}`, type: 'order' });
    clearCart();
    router.replace({ pathname: '/buyer/OrderConfirmation', params: { orderId: order.id } });
  };

  const address = SAVED_ADDRESSES.find(a => a.id === selectedAddress);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} showsVerticalScrollIndicator={false}>

        {/* Delivery Address */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Delivery Address</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {SAVED_ADDRESSES.map(a => (
            <TouchableOpacity key={a.id} style={[styles.optionRow, { borderBottomColor: colors.border }]} onPress={() => setSelectedAddress(a.id)}>
              <View style={[styles.radio, { borderColor: selectedAddress === a.id ? PRIMARY : colors.border }]}>
                {selectedAddress === a.id && <View style={styles.radioFill} />}
              </View>
              <View style={styles.optionInfo}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>{a.label} — {a.name}</Text>
                <Text style={[styles.optionSub, { color: colors.textSecondary }]}>{a.street}, {a.city}</Text>
                <Text style={[styles.optionSub, { color: colors.textSecondary }]}>{a.phone}</Text>
              </View>
              {selectedAddress === a.id && <Ionicons name="checkmark-circle" size={20} color={PRIMARY} />}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.addNewRow} onPress={() => router.push('/buyer/Addresses' as any)}>
            <Ionicons name="add-circle-outline" size={18} color={PRIMARY} />
            <Text style={[styles.addNewText, { color: PRIMARY }]}>Add new address</Text>
          </TouchableOpacity>
        </View>

        {/* Payment Method */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Payment Method</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {PAYMENT_METHODS.map((p, i) => (
            <TouchableOpacity
              key={p.id}
              style={[styles.optionRow, i < PAYMENT_METHODS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
              onPress={() => setSelectedPayment(p.id)}
            >
              <View style={[styles.radio, { borderColor: selectedPayment === p.id ? PRIMARY : colors.border }]}>
                {selectedPayment === p.id && <View style={styles.radioFill} />}
              </View>
              <Ionicons name={p.icon as any} size={20} color={colors.textSecondary} style={{ marginRight: 8 }} />
              <View style={styles.optionInfo}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>{p.label}</Text>
                {p.type === 'wallet'
                  ? <Text style={[styles.optionSub, { color: colors.textSecondary }]}>Balance: GH₵{balance.toFixed(2)}</Text>
                  : <Text style={[styles.optionSub, { color: colors.textSecondary }]}>{p.detail}</Text>
                }
              </View>
              {selectedPayment === p.id && <Ionicons name="checkmark-circle" size={20} color={PRIMARY} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Summary */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Order Summary</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {items.map(i => (
            <View key={i.product.id} style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.summaryName, { color: colors.text }]} numberOfLines={1}>{i.product.name} × {i.quantity}</Text>
              <Text style={[styles.summaryPrice, { color: colors.text }]}>GH₵{(i.product.price * i.quantity).toFixed(2)}</Text>
            </View>
          ))}
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryName, { color: colors.textSecondary }]}>Subtotal</Text>
            <Text style={[styles.summaryPrice, { color: colors.text }]}>GH₵{totalPrice.toFixed(2)}</Text>
          </View>
          {couponApplied && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryName, { color: '#10B981' }]}>Coupon (SAVE10)</Text>
              <Text style={[styles.summaryPrice, { color: '#10B981' }]}>-GH₵{discount.toFixed(2)}</Text>
            </View>
          )}
          <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={styles.totalValue}>GH₵{finalTotal.toFixed(2)}</Text>
          </View>
        </View>

        {/* Coupon */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Coupon Code</Text>
        <View style={[styles.couponRow, { backgroundColor: colors.card }]}>
          <TextInput
            style={[styles.couponInput, { color: colors.text }]}
            placeholder="Enter coupon code (try SAVE10)"
            placeholderTextColor={colors.textMuted}
            value={coupon}
            onChangeText={v => { setCoupon(v); setCouponError(''); setCouponApplied(false); }}
            autoCapitalize="characters"
          />
          <TouchableOpacity style={[styles.applyBtn, { backgroundColor: PRIMARY }]} onPress={applyCoupon}>
            <Text style={styles.applyBtnText}>Apply</Text>
          </TouchableOpacity>
        </View>
        {couponError ? <Text style={styles.couponError}>{couponError}</Text> : null}
        {couponApplied ? <Text style={styles.couponSuccess}>10% discount applied!</Text> : null}

      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: colors.card, paddingBottom: insets.bottom + 12, borderTopColor: colors.border }]}>
        <View style={styles.footerTotal}>
          <Text style={[styles.footerTotalLabel, { color: colors.textSecondary }]}>Total</Text>
          <Text style={styles.footerTotalValue}>GH₵{finalTotal.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={styles.placeBtn} onPress={handlePlaceOrder}>
          <Text style={styles.placeBtnText}>Place Order</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 8 },
  sectionLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 8, marginBottom: 4 },
  card: { borderRadius: 16, overflow: 'hidden', marginBottom: 4 },
  optionRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  radioFill: { width: 10, height: 10, borderRadius: 5, backgroundColor: PRIMARY },
  optionInfo: { flex: 1 },
  optionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  optionSub: { fontSize: 12, lineHeight: 18 },
  addNewRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14 },
  addNewText: { fontSize: 14, fontWeight: '500' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: 1 },
  summaryName: { flex: 1, fontSize: 13, marginRight: 8 },
  summaryPrice: { fontSize: 13, fontWeight: '600' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, borderTopWidth: 1 },
  totalLabel: { fontSize: 15, fontWeight: '700' },
  totalValue: { fontSize: 17, fontWeight: '800', color: PRIMARY },
  couponRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4, gap: 8 },
  couponInput: { flex: 1, fontSize: 14, paddingVertical: 12 },
  applyBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  applyBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  couponError: { fontSize: 12, color: '#EF4444', marginTop: 4 },
  couponSuccess: { fontSize: 12, color: '#10B981', marginTop: 4, fontWeight: '600' },
  footer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, gap: 16 },
  footerTotal: { flex: 1 },
  footerTotalLabel: { fontSize: 12 },
  footerTotalValue: { fontSize: 20, fontWeight: '800', color: PRIMARY },
  placeBtn: { backgroundColor: PRIMARY, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  placeBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
