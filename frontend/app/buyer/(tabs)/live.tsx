import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList, Image, ScrollView, StyleSheet, Text,
  TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const LIVE_SESSIONS = [
  { id: '1', sellerName: 'Fashion Hub', title: 'New arrivals – 30% off everything', thumbnail: 'https://picsum.photos/seed/live1/400/300', viewerCount: 234, category: 'Fashion' },
  { id: '2', sellerName: 'Tech Deals GH', title: 'Phones & accessories flash sale', thumbnail: 'https://picsum.photos/seed/live2/400/300', viewerCount: 891, category: 'Gadgets' },
  { id: '3', sellerName: 'Home & Living', title: 'Furniture clearance — last day!', thumbnail: 'https://picsum.photos/seed/live3/400/300', viewerCount: 156, category: 'Home' },
  { id: '4', sellerName: 'Beauty World', title: 'Skincare routine + giveaway', thumbnail: 'https://picsum.photos/seed/live4/400/300', viewerCount: 412, category: 'Beauty' },
];

const FLASH_SALES = [
  { id: 'f1', name: 'Wireless Earbuds Pro', image: 'https://picsum.photos/seed/flash1/200/200', originalPrice: 180, salePrice: 89, endsIn: 7800, sold: 67, total: 100 },
  { id: 'f2', name: 'Smart Watch Series 5', image: 'https://picsum.photos/seed/flash2/200/200', originalPrice: 350, salePrice: 199, endsIn: 18000, sold: 43, total: 80 },
  { id: 'f3', name: 'Portable Speaker', image: 'https://picsum.photos/seed/flash3/200/200', originalPrice: 120, salePrice: 65, endsIn: 3600, sold: 88, total: 100 },
  { id: 'f4', name: 'USB-C Hub 7-in-1', image: 'https://picsum.photos/seed/flash4/200/200', originalPrice: 95, salePrice: 45, endsIn: 10800, sold: 55, total: 120 },
];

function useCountdown(initial: number) {
  const [remaining, setRemaining] = useState(initial);
  useEffect(() => {
    const t = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function FlashCard({ item, colors }: { item: typeof FLASH_SALES[0]; colors: any }) {
  const timer = useCountdown(item.endsIn);
  const pct = Math.round((item.sold / item.total) * 100);
  const discount = Math.round((1 - item.salePrice / item.originalPrice) * 100);
  return (
    <TouchableOpacity style={[styles.flashCard, { backgroundColor: colors.card }]} activeOpacity={0.9}>
      <View style={styles.flashImgWrap}>
        <Image source={{ uri: item.image }} style={styles.flashImg} />
        <View style={styles.flashBadge}><Text style={styles.flashBadgeText}>-{discount}%</Text></View>
      </View>
      <Text style={[styles.flashName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.flashPrice}>GH₵{item.salePrice}</Text>
      <Text style={[styles.flashOriginal, { color: colors.textMuted }]}>GH₵{item.originalPrice}</Text>
      <View style={[styles.progressBg, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
      </View>
      <Text style={[styles.flashSold, { color: colors.textMuted }]}>{item.sold}/{item.total} sold</Text>
      <View style={[styles.timerPill, { backgroundColor: '#EEEDF8' }]}>
        <Ionicons name="time-outline" size={11} color={PRIMARY} />
        <Text style={styles.timerPillText}>{timer}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function LiveTab() {
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('All');
  const globalTimer = useCountdown(16200);

  const filters = ['All', 'Fashion', 'Gadgets', 'Beauty', 'Home'];
  const filtered = activeFilter === 'All' ? LIVE_SESSIONS : LIVE_SESSIONS.filter(s => s.category === activeFilter);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Live & Deals</Text>
        <TouchableOpacity onPress={() => router.push('/buyer/Notifications' as any)}>
          <Ionicons name="notifications-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>

        {/* Flash Sale Banner */}
        <View style={[styles.flashBanner, { backgroundColor: PRIMARY }]}>
          <View style={styles.flashBannerLeft}>
            <View style={styles.redDot} />
            <Text style={styles.flashBannerTitle}>Flash Sale</Text>
          </View>
          <View style={styles.timerRow}>
            <Text style={styles.endsInLabel}>Ends in  </Text>
            {globalTimer.split(':').map((seg, i) => (
              <React.Fragment key={i}>
                <View style={styles.timerBlock}><Text style={styles.timerBlockText}>{seg}</Text></View>
                {i < 2 && <Text style={styles.timerColon}>:</Text>}
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Flash Sale Products */}
        <FlatList
          data={FLASH_SALES}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.flashList}
          renderItem={({ item }) => <FlashCard item={item} colors={colors} />}
        />

        {/* Live Now header */}
        <View style={styles.sectionRow}>
          <View style={styles.liveRow}>
            <View style={styles.redDot} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Live Now</Text>
          </View>
          <Text style={[styles.sessionCount, { color: colors.textMuted }]}>{LIVE_SESSIONS.length} sessions</Text>
        </View>

        {/* Category filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
          {filters.map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, activeFilter === f && { backgroundColor: PRIMARY }]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterChipText, { color: activeFilter === f ? '#FFF' : colors.textMuted }]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Live cards */}
        {filtered.map(item => (
          <TouchableOpacity key={item.id} style={[styles.liveCard, { backgroundColor: colors.card }]} activeOpacity={0.9}>
            <View style={styles.thumbWrap}>
              <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
              <View style={styles.viewerBadge}>
                <Ionicons name="eye" size={13} color="#FFF" />
                <Text style={styles.viewerText}>{item.viewerCount.toLocaleString()}</Text>
              </View>
              <View style={styles.playOverlay}>
                <Ionicons name="play-circle" size={52} color="rgba(255,255,255,0.88)" />
              </View>
            </View>
            <View style={styles.liveBody}>
              <View style={styles.sellerRow}>
                <Image source={{ uri: `https://picsum.photos/seed/${item.id}av/40/40` }} style={styles.sellerAvatar} />
                <View>
                  <Text style={[styles.sellerName, { color: colors.text }]}>{item.sellerName}</Text>
                  <Text style={[styles.categoryTag, { color: colors.textMuted }]}>{item.category}</Text>
                </View>
              </View>
              <Text style={[styles.liveTitle, { color: colors.textSecondary }]} numberOfLines={2}>{item.title}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="videocam-outline" size={56} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No live sessions in this category</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFF' },
  flashBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  flashBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  redDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444' },
  flashBannerTitle: { fontSize: 20, fontWeight: '800', color: '#FFF' },
  timerRow: { flexDirection: 'row', alignItems: 'center' },
  endsInLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  timerBlock: { backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 4 },
  timerBlockText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  timerColon: { color: '#FFF', fontSize: 15, fontWeight: '700', marginHorizontal: 2 },
  flashList: { paddingHorizontal: 12, paddingVertical: 16, gap: 10 },
  flashCard: { width: 140, borderRadius: 12, padding: 10, marginRight: 2 },
  flashImgWrap: { width: '100%', aspectRatio: 1, borderRadius: 8, overflow: 'hidden', marginBottom: 8, position: 'relative' },
  flashImg: { width: '100%', height: '100%' },
  flashBadge: { position: 'absolute', top: 0, left: 0, backgroundColor: '#EF4444', paddingHorizontal: 6, paddingVertical: 3, borderBottomRightRadius: 8 },
  flashBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  flashName: { fontSize: 12, fontWeight: '500', marginBottom: 4, lineHeight: 16, height: 32 },
  flashPrice: { fontSize: 15, fontWeight: '700', color: PRIMARY, marginBottom: 2 },
  flashOriginal: { fontSize: 11, textDecorationLine: 'line-through', marginBottom: 6 },
  progressBg: { height: 4, borderRadius: 2, marginBottom: 4 },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: '#EF4444' },
  flashSold: { fontSize: 10, marginBottom: 6 },
  timerPill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  timerPillText: { fontSize: 11, fontWeight: '600', color: PRIMARY },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 12 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sessionCount: { fontSize: 13 },
  filterList: { paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F4F6F8' },
  filterChipText: { fontSize: 13, fontWeight: '500' },
  liveCard: { marginHorizontal: 16, marginBottom: 16, borderRadius: 16, overflow: 'hidden' },
  thumbWrap: { width: '100%', aspectRatio: 16 / 9, position: 'relative' },
  thumb: { width: '100%', height: '100%' },
  liveBadge: { position: 'absolute', left: 12, top: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: '#EF4444', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, gap: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFF' },
  liveText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  viewerBadge: { position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, gap: 4 },
  viewerText: { color: '#FFF', fontSize: 12 },
  playOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  liveBody: { padding: 14, gap: 8 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sellerAvatar: { width: 36, height: 36, borderRadius: 18 },
  sellerName: { fontSize: 14, fontWeight: '600' },
  categoryTag: { fontSize: 12 },
  liveTitle: { fontSize: 13, lineHeight: 18 },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyText: { fontSize: 15 },
});
