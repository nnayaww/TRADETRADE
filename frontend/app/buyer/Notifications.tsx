import { darkColors, lightColors } from '@/constants/theme';
import { useNotifications } from '@/contexts/NotificationsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

type FilterType = 'all' | 'order' | 'promo' | 'system';

const FILTERS: { key: FilterType; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: 'apps-outline' },
  { key: 'order', label: 'Orders', icon: 'cube-outline' },
  { key: 'promo', label: 'Promos', icon: 'pricetag-outline' },
  { key: 'system', label: 'System', icon: 'settings-outline' },
];

const TYPE_ICON: Record<string, string> = {
  order: 'cube-outline',
  promo: 'pricetag-outline',
  system: 'settings-outline',
};
const TYPE_COLOR: Record<string, string> = {
  order: '#5C6AC4',
  promo: '#F59E0B',
  system: '#10B981',
};




export default function BuyerNotifications() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.type === filter);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = (now.getTime() - d.getTime()) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        ) : <View style={{ width: 90 }} />}
      </View>

      {/* Filter tabs */}
      <View style={[styles.filterRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
            onPress={() => setFilter(f.key)}
          >
            <Ionicons name={f.icon as any} size={16} color={filter === f.key ? PRIMARY : colors.textMuted} />
            <Text style={[styles.filterLabel, { color: filter === f.key ? PRIMARY : colors.textMuted }]}>{f.label}</Text>
            {f.key === 'all' && unreadCount > 0 && (
              <View style={styles.badge}><Text style={styles.badgeText}>{unreadCount}</Text></View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card }, !item.read && { borderLeftWidth: 3, borderLeftColor: PRIMARY }]}
            onPress={() => markRead(item.id)}
            activeOpacity={0.85}
          >
            <View style={[styles.iconWrap, { backgroundColor: (TYPE_COLOR[item.type] ?? PRIMARY) + '18' }]}>
              <Ionicons name={(TYPE_ICON[item.type] ?? 'notifications-outline') as any} size={22} color={TYPE_COLOR[item.type] ?? PRIMARY} />
            </View>
            <View style={styles.cardContent}>
              <View style={styles.cardTopRow}>
                <Text style={[styles.cardTitle, { color: colors.text }, !item.read && { fontWeight: '700' }]}>{item.title}</Text>
                <Text style={[styles.cardTime, { color: colors.textMuted }]}>{formatDate(item.createdAt)}</Text>
              </View>
              <Text style={[styles.cardBody, { color: colors.textSecondary }]} numberOfLines={2}>{item.body}</Text>
            </View>
            {!item.read && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No notifications</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>You're all caught up!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  markAllBtn: { paddingHorizontal: 8 },
  markAllText: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '500' },
  filterRow: { flexDirection: 'row', borderBottomWidth: 1 },
  filterTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 12 },
  filterTabActive: { borderBottomWidth: 2, borderBottomColor: PRIMARY },
  filterLabel: { fontSize: 12, fontWeight: '500' },
  badge: { backgroundColor: PRIMARY, borderRadius: 8, minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
  list: { padding: 12, gap: 8 },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 14, gap: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  cardContent: { flex: 1 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  cardTitle: { fontSize: 14, fontWeight: '500', flex: 1, marginRight: 8 },
  cardTime: { fontSize: 11 },
  cardBody: { fontSize: 13, lineHeight: 18 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: PRIMARY },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptySub: { fontSize: 14 },
});
