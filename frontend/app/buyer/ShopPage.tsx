import { darkColors, lightColors } from '@/constants/theme';
import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import type { Product } from '@/data/mockProducts';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

export default function ShopPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { products } = useSellerProducts();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { shopName } = useLocalSearchParams<{ shopName: string }>();
  const [activeTab, setActiveTab] = useState<'products' | 'reviews'>('products');
  const [isFollowing, setIsFollowing] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const shopProducts = shopName
    ? products.filter(p => p.shopName === shopName)
    : products;

  const displayName = shopName ?? 'Shop';

  const openProduct = (p: Product) =>
    router.push({ pathname: '/buyer/ProductDetail', params: { id: p.id } });

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity style={[styles.productCard, { backgroundColor: colors.card }]} onPress={() => openProduct(item)} activeOpacity={0.9}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: item.image }} style={styles.productImage} />
        {item.originalPrice != null && item.originalPrice > item.price && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{Math.round((1 - item.price / item.originalPrice) * 100)}%</Text>
          </View>
        )}
        <TouchableOpacity style={styles.wishBtn} onPress={() => toggleWishlist(item)}>
          <Ionicons name={isInWishlist(item.id) ? 'heart' : 'heart-outline'} size={16} color={PRIMARY} />
        </TouchableOpacity>
      </View>
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productPrice}>GH₵{item.price.toFixed(2)}</Text>
        <Text style={[styles.soldCount, { color: colors.textMuted }]}>{item.soldCount.toLocaleString()} sold</Text>
      </View>
    </TouchableOpacity>
  );

  const mockReviews = [
    { id: '1', user: 'Sarah J.', rating: 5, comment: 'Great shop! Fast delivery and quality products.', date: '2 days ago' },
    { id: '2', user: 'Michael C.', rating: 4, comment: 'Good products, packaging could be better.', date: '1 week ago' },
    { id: '3', user: 'Emma W.', rating: 5, comment: 'Excellent seller, highly recommend!', date: '2 weeks ago' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{displayName}</Text>
        <TouchableOpacity style={styles.shareBtn}>
          <Ionicons name="share-outline" size={24} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowReport(!showReport)}>
          <Ionicons name="flag-outline" size={22} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Shop Banner */}
      <View style={[styles.shopBanner, { backgroundColor: PRIMARY }]}>
        <View style={styles.shopAvatarWrap}>
          <Image source={{ uri: `https://picsum.photos/seed/${displayName}/100/100` }} style={styles.shopAvatar} />
        </View>
        <View style={styles.shopInfo}>
          <Text style={styles.shopName}>{displayName}</Text>
          <View style={styles.shopMeta}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.shopRating}>4.8</Text>
            <Text style={styles.shopDot}>·</Text>
            <Text style={styles.shopProducts}>{shopProducts.length} products</Text>
          </View>
          <View style={styles.shopBadges}>
            <View style={styles.badge}><Text style={styles.badgeText}>✓ Verified</Text></View>
            <View style={styles.badge}><Text style={styles.badgeText}>⚡ Fast Ship</Text></View>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.followBtn, isFollowing && styles.followingBtn]}
          onPress={() => setIsFollowing(!isFollowing)}
        >
          <Text style={[styles.followBtnText, isFollowing && styles.followingBtnText]}>
            {isFollowing ? 'Following' : 'Follow'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={[styles.statsRow, { backgroundColor: colors.card }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>1.2k</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Followers</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>98%</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Positive</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>2.4k</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Sales</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>3yr</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Member</Text>
        </View>
      </View>

      {/* Report dropdown */}
      {showReport && (
        <View style={[styles.reportBox, { backgroundColor: colors.card }]}>
          {['Fake shop', 'Selling prohibited items', 'Scam / fraud', 'Other'].map(r => (
            <TouchableOpacity key={r} style={styles.reportOption} onPress={() => { setShowReport(false); Alert.alert('Reported', 'Thank you. We will review this shop.'); }}>
              <Text style={styles.reportOptionText}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Tabs */}
      <View style={[styles.tabs, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={[styles.tab, activeTab === 'products' && styles.tabActive]} onPress={() => setActiveTab('products')}>
          <Text style={[styles.tabText, { color: activeTab === 'products' ? PRIMARY : colors.textMuted }]}>Products</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'reviews' && styles.tabActive]} onPress={() => setActiveTab('reviews')}>
          <Text style={[styles.tabText, { color: activeTab === 'reviews' ? PRIMARY : colors.textMuted }]}>Reviews</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'products' ? (
        <FlatList
          key="products"
          data={shopProducts}
          renderItem={renderProduct}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          key="reviews"
          data={mockReviews}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
          renderItem={({ item }) => (
            <View style={[styles.reviewCard, { backgroundColor: colors.card }]}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewAvatar}><Text style={styles.reviewAvatarText}>{item.user[0]}</Text></View>
                <View style={styles.reviewMeta}>
                  <Text style={[styles.reviewUser, { color: colors.text }]}>{item.user}</Text>
                  <View style={styles.starsRow}>
                    {[1,2,3,4,5].map(s => <Ionicons key={s} name="star" size={12} color={s <= item.rating ? '#FFD700' : colors.border} />)}
                  </View>
                </View>
                <Text style={[styles.reviewDate, { color: colors.textMuted }]}>{item.date}</Text>
              </View>
              <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>{item.comment}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: '#FFF', textAlign: 'center' },
  shareBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  shopBanner: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  shopAvatarWrap: { position: 'relative' },
  shopAvatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderColor: '#FFF' },
  shopInfo: { flex: 1 },
  shopName: { fontSize: 16, fontWeight: '700', color: '#FFF', marginBottom: 4 },
  shopMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  shopRating: { fontSize: 13, color: '#FFF', fontWeight: '600' },
  shopDot: { color: 'rgba(255,255,255,0.6)' },
  shopProducts: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  shopBadges: { flexDirection: 'row', gap: 6 },
  badge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeText: { fontSize: 11, color: '#FFF', fontWeight: '500' },
  followBtn: { backgroundColor: '#FFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  followingBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: '#FFF' },
  followBtnText: { fontSize: 13, fontWeight: '700', color: PRIMARY },
  followingBtnText: { color: '#FFF' },
  statsRow: { flexDirection: 'row', paddingVertical: 12 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  statLabel: { fontSize: 11 },
  statDivider: { width: 1 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: PRIMARY },
  tabText: { fontSize: 14, fontWeight: '600' },
  list: { padding: 12 },
  row: { justifyContent: 'space-between', marginBottom: 12 },
  productCard: { width: '48.5%', borderRadius: 12, overflow: 'hidden' },
  imageWrap: { width: '100%', aspectRatio: 1, position: 'relative' },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  discountBadge: { position: 'absolute', top: 0, left: 0, backgroundColor: PRIMARY, paddingHorizontal: 6, paddingVertical: 3, borderBottomRightRadius: 8 },
  discountText: { fontSize: 10, fontWeight: '700', color: '#FFF' },
  wishBtn: { position: 'absolute', top: 6, right: 6, backgroundColor: '#FFF', borderRadius: 12, width: 26, height: 26, justifyContent: 'center', alignItems: 'center' },
  productInfo: { padding: 10 },
  productName: { fontSize: 12, fontWeight: '500', marginBottom: 4, lineHeight: 16, height: 32 },
  productPrice: { fontSize: 14, fontWeight: '700', color: PRIMARY, marginBottom: 2 },
  soldCount: { fontSize: 11 },
  reviewCard: { borderRadius: 12, padding: 16, marginBottom: 12 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: PRIMARY, justifyContent: 'center', alignItems: 'center' },
  reviewAvatarText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  reviewMeta: { flex: 1 },
  reviewUser: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  starsRow: { flexDirection: 'row', gap: 2 },
  reviewDate: { fontSize: 12 },
  reviewComment: { fontSize: 14, lineHeight: 20 },
  reportBox: { paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  reportOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#FEE2E2' },
  reportOptionText: { fontSize: 14, color: '#EF4444' },
});
