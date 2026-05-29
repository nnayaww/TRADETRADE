import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import type { OrderStatus } from '@/data/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const STATUS_LABELS: Record<OrderStatus, string> = {
  placed: 'Placed', confirmed: 'Confirmed', shipped: 'Shipped',
  delivered: 'Delivered', cancelled: 'Cancelled',
};
const STATUS_COLORS: Record<OrderStatus, string> = {
  placed: '#5C6AC4', confirmed: '#47C1BF', shipped: '#F59E0B',
  delivered: '#10B981', cancelled: '#EF4444',
};

export default function Orders() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { orders } = useWallet();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString() + ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { backgroundColor: PRIMARY }]}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card }]}
            onPress={() => router.push({ pathname: '/buyer/OrderTracking', params: { id: item.id } } as any)}
            activeOpacity={0.85}
          >
            <View style={styles.cardHeader}>
              <Text style={[styles.orderId, { color: colors.text }]}>#{item.id.slice(-8).toUpperCase()}</Text>
              <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
                <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>
                  {STATUS_LABELS[item.status]}
                </Text>
              </View>
            </View>
            {item.trackingId && (
              <Text style={[styles.tracking, { color: colors.textMuted }]}>Tracking: {item.trackingId}</Text>
            )}
            <Text style={[styles.date, { color: colors.textMuted }]}>{formatDate(item.createdAt)}</Text>
            {item.items.slice(0, 2).map((i) => (
              <Text key={i.productId} style={[styles.itemRow, { color: colors.textSecondary }]} numberOfLines={1}>
                • {i.productName} × {i.quantity}
              </Text>
            ))}
            {item.items.length > 2 && (
              <Text style={[styles.more, { color: colors.textMuted }]}>+{item.items.length - 2} more items</Text>
            )}
            <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
              <Text style={styles.total}>GH₵{item.total.toFixed(2)}</Text>
              <View style={styles.trackBtn}>
                <Ionicons name="navigate-outline" size={14} color={PRIMARY} />
                <Text style={styles.trackBtnText}>Track</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={64} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No orders yet</Text>
            <TouchableOpacity onPress={() => router.replace('/buyer')}>
              <Text style={styles.shopNow}>Start Shopping →</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 16 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFF' },
  list: { padding: 12 },
  card: { borderRadius: 14, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderId: { fontSize: 15, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  tracking: { fontSize: 12, marginBottom: 2 },
  date: { fontSize: 12, marginBottom: 8 },
  itemRow: { fontSize: 13, marginBottom: 2 },
  more: { fontSize: 12, marginBottom: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1 },
  total: { fontSize: 16, fontWeight: '700', color: PRIMARY },
  trackBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  trackBtnText: { fontSize: 13, color: PRIMARY, fontWeight: '600' },
  empty: { paddingTop: 80, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 16 },
  shopNow: { fontSize: 15, color: PRIMARY, fontWeight: '600' },
});
