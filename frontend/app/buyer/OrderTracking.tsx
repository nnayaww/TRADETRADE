import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import type { Order, OrderStatus } from '@/data/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const STEPS: { status: OrderStatus; label: string; icon: string; desc: string }[] = [
  { status: 'placed',     label: 'Order Placed',    icon: 'receipt-outline',       desc: 'Your order has been received' },
  { status: 'confirmed',  label: 'Confirmed',        icon: 'checkmark-circle-outline', desc: 'Seller confirmed your order' },
  { status: 'shipped',    label: 'Shipped',          icon: 'cube-outline',          desc: 'Your order is on the way' },
  { status: 'delivered',  label: 'Delivered',        icon: 'home-outline',          desc: 'Order delivered successfully' },
];

const STATUS_ORDER: OrderStatus[] = ['placed', 'confirmed', 'shipped', 'delivered'];

export default function OrderTracking() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { orders } = useWallet();
  const { id } = useLocalSearchParams<{ id: string }>();

  const order: Order | undefined = id ? orders.find(o => o.id === id) : orders[orders.length - 1];

  if (!order) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Tracking</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.empty}>
          <Ionicons name="cube-outline" size={64} color={colors.border} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No order found</Text>
        </View>
      </View>
    );
  }

  const currentIndex = STATUS_ORDER.indexOf(order.status);

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Track Order</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        {/* Order Info */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.orderTopRow}>
            <View>
              <Text style={[styles.orderId, { color: colors.text }]}>#{order.id.slice(-8).toUpperCase()}</Text>
              <Text style={[styles.orderDate, { color: colors.textMuted }]}>{formatDate(order.createdAt)}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: order.status === 'delivered' ? '#ECFDF5' : '#EEEDF8' }]}>
              <Text style={[styles.statusText, { color: order.status === 'delivered' ? '#10B981' : PRIMARY }]}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Text>
            </View>
          </View>
          {order.trackingId && (
            <View style={styles.trackingRow}>
              <Ionicons name="barcode-outline" size={16} color={colors.textMuted} />
              <Text style={[styles.trackingId, { color: colors.textSecondary }]}>Tracking: {order.trackingId}</Text>
            </View>
          )}
        </View>

        {/* Timeline */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Status</Text>
          {STEPS.map((step, index) => {
            const done = index <= currentIndex;
            const active = index === currentIndex;
            return (
              <View key={step.status} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <View style={[styles.timelineDot, { backgroundColor: done ? PRIMARY : colors.border, borderColor: done ? PRIMARY : colors.border }]}>
                    {done && <Ionicons name="checkmark" size={12} color="#FFF" />}
                  </View>
                  {index < STEPS.length - 1 && (
                    <View style={[styles.timelineLine, { backgroundColor: index < currentIndex ? PRIMARY : colors.border }]} />
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={[styles.stepLabel, { color: done ? colors.text : colors.textMuted, fontWeight: active ? '700' : '500' }]}>{step.label}</Text>
                  <Text style={[styles.stepDesc, { color: colors.textMuted }]}>{step.desc}</Text>
                  {active && <Text style={[styles.stepTime, { color: PRIMARY }]}>{formatDate(order.updatedAt)}</Text>}
                </View>
              </View>
            );
          })}
        </View>

        {/* Items */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Items ({order.items.length})</Text>
          {order.items.map((item, i) => (
            <View key={i} style={[styles.itemRow, i < order.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
              <Image source={{ uri: item.image }} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={2}>{item.productName}</Text>
                <Text style={[styles.itemQty, { color: colors.textMuted }]}>Qty: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>GH₵{(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
          <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={styles.totalValue}>GH₵{order.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Actions */}
        {order.status !== 'delivered' && order.status !== 'cancelled' && (
          <TouchableOpacity style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>Cancel Order</Text>
          </TouchableOpacity>
        )}
        {order.status === 'delivered' && (
          <TouchableOpacity style={[styles.reviewBtn, { backgroundColor: PRIMARY }]} onPress={() => router.push({ pathname: '/buyer/RateReview', params: { orderId: order.id } } as any)}>
            <Ionicons name="star-outline" size={18} color="#FFF" />
            <Text style={styles.reviewBtnText}>Rate & Review</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  content: { padding: 16, gap: 16 },
  card: { borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  orderTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  orderId: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  orderDate: { fontSize: 13 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { fontSize: 13, fontWeight: '600' },
  trackingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trackingId: { fontSize: 13 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  timelineRow: { flexDirection: 'row', marginBottom: 4 },
  timelineLeft: { alignItems: 'center', marginRight: 16, width: 24 },
  timelineDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  timelineLine: { width: 2, flex: 1, minHeight: 32, marginVertical: 4 },
  timelineContent: { flex: 1, paddingBottom: 20 },
  stepLabel: { fontSize: 15, marginBottom: 2 },
  stepDesc: { fontSize: 12, marginBottom: 2 },
  stepTime: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  itemImage: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#EEE' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  itemQty: { fontSize: 12 },
  itemPrice: { fontSize: 14, fontWeight: '700', color: PRIMARY },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, borderTopWidth: 1, marginTop: 4 },
  totalLabel: { fontSize: 15, fontWeight: '600' },
  totalValue: { fontSize: 16, fontWeight: '700', color: PRIMARY },
  cancelBtn: { borderWidth: 1.5, borderColor: '#EF4444', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  cancelBtnText: { color: '#EF4444', fontSize: 15, fontWeight: '600' },
  reviewBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, paddingVertical: 14 },
  reviewBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 16 },
});
