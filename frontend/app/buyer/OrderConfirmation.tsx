import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';
const GREEN = '#10B981';

const STATUS_STEPS = [
  { key: 'placed', label: 'Order Placed', icon: 'checkmark-circle-outline' },
  { key: 'confirmed', label: 'Confirmed', icon: 'shield-checkmark-outline' },
  { key: 'shipped', label: 'Shipped', icon: 'car-outline' },
  { key: 'delivered', label: 'Delivered', icon: 'home-outline' },
];

export default function OrderConfirmation() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { getOrderById } = useWallet();
  const order = orderId ? getOrderById(orderId) : null;
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  // Animate the checkmark in
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 6 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  if (!order) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={64} color="#9CA3AF" />
        <Text style={styles.errorTitle}>Order not found</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.replace('/buyer')}>
          <Text style={styles.primaryBtnText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.key === order.status);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: colors.background }]} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      >
        {/* Success animation */}
        <View style={styles.heroSection}>
          <Animated.View style={[styles.successCircle, { transform: [{ scale: scaleAnim }] }]}>
            <Ionicons name="checkmark" size={56} color="#FFF" />
          </Animated.View>
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.heroTitle}>Order Placed!</Text>
            <Text style={styles.heroSubtitle}>
              Thank you for your order. We'll notify you when it's confirmed.
            </Text>
          </Animated.View>
        </View>

        {/* Order info card */}
        <View style={styles.card}>
          <View style={styles.orderRefRow}>
            <View>
              <Text style={styles.cardLabel}>Order ID</Text>
              <Text style={styles.orderIdText}>#{order.id.slice(-10).toUpperCase()}</Text>
            </View>
            {order.trackingId && (
              <View style={styles.trackingWrap}>
                <Text style={styles.cardLabel}>Tracking</Text>
                <Text style={styles.trackingText}>{order.trackingId}</Text>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={16} color="#9CA3AF" />
            <Text style={styles.infoText}>
              {new Date(order.createdAt).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'long', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="wallet-outline" size={16} color="#9CA3AF" />
            <Text style={styles.infoText}>Paid via TradePay Wallet</Text>
          </View>
        </View>

        {/* Order status stepper */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Status</Text>
          <View style={styles.stepper}>
            {STATUS_STEPS.map((step, i) => {
              const done = i <= currentStepIndex;
              const active = i === currentStepIndex;
              return (
                <View key={step.key} style={styles.stepItem}>
                  {/* Connector line */}
                  {i > 0 && (
                    <View style={[styles.stepLine, done && styles.stepLineDone]} />
                  )}
                  <View style={[styles.stepCircle, done && styles.stepCircleDone, active && styles.stepCircleActive]}>
                    <Ionicons
                      name={done ? 'checkmark' : step.icon as any}
                      size={16}
                      color={done ? '#FFF' : '#9CA3AF'}
                    />
                  </View>
                  <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{step.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Items */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Items Ordered</Text>
          {order.items.map((item, i) => (
            <View key={item.productId} style={[styles.itemRow, i < order.items.length - 1 && styles.itemRowBorder]}>
              <Image source={{ uri: item.image }} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{item.productName}</Text>
                <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>GH₵{(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Order Total</Text>
            <Text style={styles.totalValue}>GH₵{order.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* What's next */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>What's Next?</Text>
          {[
            { icon: 'notifications-outline', text: "You'll get a notification when your order is confirmed." },
            { icon: 'car-outline', text: 'Track your delivery in real time from My Orders.' },
            { icon: 'chatbubble-outline', text: 'Have a question? Message the seller directly.' },
          ].map((item, i) => (
            <View key={i} style={styles.nextRow}>
              <View style={styles.nextIcon}>
                <Ionicons name={item.icon as any} size={18} color={PRIMARY} />
              </View>
              <Text style={styles.nextText}>{item.text}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => router.push({ pathname: '/buyer/OrderTracking', params: { orderId: order.id } } as any)}
        >
          <Ionicons name="navigate-outline" size={18} color="#FFF" />
          <Text style={styles.primaryBtnText}>Track Order</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => router.replace('/buyer/Orders')}
        >
          <Text style={styles.secondaryBtnText}>View All Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.ghostBtn}
          onPress={() => router.replace('/buyer')}
        >
          <Text style={styles.ghostBtnText}>Continue Shopping</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBar: {},
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, gap: 16 },
  errorTitle: { fontSize: 18, fontWeight: '600', color: '#374151' },
  content: { padding: 16, gap: 14 },

  // Hero
  heroSection: { alignItems: 'center', paddingVertical: 28 },
  successCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: GREEN,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#1F2937', textAlign: 'center', marginBottom: 8 },
  heroSubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22, paddingHorizontal: 16 },

  // Card
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 14 },

  // Order ref
  orderRefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardLabel: { fontSize: 11, color: '#9CA3AF', fontWeight: '600', textTransform: 'uppercase', marginBottom: 4 },
  orderIdText: { fontSize: 17, fontWeight: '800', color: PRIMARY },
  trackingWrap: { alignItems: 'flex-end' },
  trackingText: { fontSize: 14, fontWeight: '700', color: '#1D4ED8' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  infoText: { flex: 1, fontSize: 13, color: '#374151', lineHeight: 20 },

  // Stepper
  stepper: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  stepItem: { flex: 1, alignItems: 'center', position: 'relative' },
  stepLine: {
    position: 'absolute', top: 16, right: '50%', left: '-50%',
    height: 2, backgroundColor: '#E5E7EB',
  },
  stepLineDone: { backgroundColor: GREEN },
  stepCircle: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#F3F4F6', borderWidth: 2, borderColor: '#E5E7EB',
    justifyContent: 'center', alignItems: 'center', marginBottom: 6, zIndex: 1,
  },
  stepCircleDone: { backgroundColor: GREEN, borderColor: GREEN },
  stepCircleActive: {
    backgroundColor: PRIMARY, borderColor: PRIMARY,
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  stepLabel: { fontSize: 10, color: '#9CA3AF', textAlign: 'center', fontWeight: '500' },
  stepLabelDone: { color: '#1F2937', fontWeight: '600' },

  // Items
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  itemRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  itemImage: { width: 56, height: 56, borderRadius: 10, backgroundColor: '#F3F4F6' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: '500', color: '#1F2937', lineHeight: 18, marginBottom: 4 },
  itemQty: { fontSize: 12, color: '#9CA3AF' },
  itemPrice: { fontSize: 14, fontWeight: '700', color: PRIMARY },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 15, fontWeight: '700', color: '#1F2937' },
  totalValue: { fontSize: 20, fontWeight: '800', color: PRIMARY },

  // What's next
  nextRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  nextIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EEEDF8', justifyContent: 'center', alignItems: 'center' },
  nextText: { flex: 1, fontSize: 13, color: '#374151', lineHeight: 20, paddingTop: 8 },

  // Buttons
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: PRIMARY, borderRadius: 16, paddingVertical: 16,
  },
  primaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: '#FFF', borderRadius: 16, paddingVertical: 14,
    alignItems: 'center', borderWidth: 1.5, borderColor: PRIMARY,
  },
  secondaryBtnText: { color: PRIMARY, fontSize: 15, fontWeight: '700' },
  ghostBtn: { alignItems: 'center', paddingVertical: 12 },
  ghostBtnText: { color: '#9CA3AF', fontSize: 14 },
});
