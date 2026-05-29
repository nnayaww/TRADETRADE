import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { useWishlist } from '@/contexts/WishlistContext';
import type { Product } from '@/data/mockProducts';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

type SortKey = 'popular' | 'price_asc' | 'price_desc' | 'newest';

const sortOptions: { key: SortKey; label: string }[] = [
  { key: 'popular', label: 'Most Popular' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'newest', label: 'Newest First' },
];

export default function ProductListing() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { title, type } = useLocalSearchParams<{ title: string; type: string }>();
  const { products } = useSellerProducts();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [sortBy, setSortBy] = useState<SortKey>('popular');
  const [showSort, setShowSort] = useState(false);

  const displayProducts = useMemo(() => {
    let list = [...products];
    if (type === 'deals') list = list.filter(p => p.originalPrice != null && p.originalPrice > p.price);
    else if (type === 'deal_of_day') list = list.slice(0, 20);
    else if (type === 'trending') list.sort((a, b) => b.soldCount - a.soldCount);
    switch (sortBy) {
      case 'price_asc': return list.sort((a, b) => a.price - b.price);
      case 'price_desc': return list.sort((a, b) => b.price - a.price);
      case 'newest': return list.sort((a, b) => b.id.localeCompare(a.id));
      default: return list.sort((a, b) => b.soldCount - a.soldCount);
    }
  }, [products, type, sortBy]);

  const openProduct = (product: Product) =>
    router.push({ pathname: '/buyer/ProductDetail', params: { id: product.id } } as any);

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity style={styles.productCard} onPress={() => openProduct(item)} activeOpacity={0.9}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: item.image }} style={styles.productImage} />
        {item.originalPrice != null && item.originalPrice > item.price && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              -{Math.round((1 - item.price / item.originalPrice) * 100)}%
            </Text>
          </View>
        )}
        <TouchableOpacity style={styles.wishlistBtn} onPress={() => toggleWishlist(item)}>
          <Ionicons name={isInWishlist(item.id) ? 'heart' : 'heart-outline'} size={18} color={PRIMARY} />
        </TouchableOpacity>
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        {item.rating != null && (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={12} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating}</Text>
            <Text style={styles.soldText}>({item.soldCount})</Text>
          </View>
        )}
        <View style={styles.priceRow}>
          <Text style={styles.price}>GH₵{item.price.toFixed(2)}</Text>
          {item.originalPrice != null && (
            <Text style={styles.originalPrice}>GH₵{item.originalPrice.toFixed(2)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.statusBarBg, { height: insets.top }]} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title || 'Products'}</Text>
        <TouchableOpacity style={styles.searchBtn}>
          <Ionicons name="search-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Sort Bar */}
      <View style={styles.sortBar}>
        <Text style={styles.resultCount}>{displayProducts.length} products</Text>
        <TouchableOpacity style={styles.sortBtn} onPress={() => setShowSort(!showSort)}>
          <Ionicons name="swap-vertical" size={16} color={PRIMARY} />
          <Text style={styles.sortBtnText}>{sortOptions.find(s => s.key === sortBy)?.label}</Text>
          <Ionicons name={showSort ? 'chevron-up' : 'chevron-down'} size={14} color={PRIMARY} />
        </TouchableOpacity>
      </View>

      {/* Sort Dropdown */}
      {showSort && (
        <View style={styles.sortDropdown}>
          {sortOptions.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[styles.sortOption, sortBy === option.key && styles.sortOptionActive]}
              onPress={() => { setSortBy(option.key); setShowSort(false); }}
            >
              <Text style={[styles.sortOptionText, sortBy === option.key && styles.sortOptionTextActive]}>
                {option.label}
              </Text>
              {sortBy === option.key && <Ionicons name="checkmark" size={16} color={PRIMARY} />}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={displayProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8' },
  statusBarBg: { backgroundColor: PRIMARY },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  searchBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  sortBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFF', marginBottom: 8,
  },
  resultCount: { fontSize: 13, color: '#637381' },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sortBtnText: { fontSize: 13, color: PRIMARY, fontWeight: '500' },
  sortDropdown: {
    position: 'absolute', top: 130, right: 16, backgroundColor: '#FFF',
    borderRadius: 12, padding: 8, zIndex: 100,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 8,
    minWidth: 200,
  },
  sortOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8,
  },
  sortOptionActive: { backgroundColor: '#EEEDF8' },
  sortOptionText: { fontSize: 14, color: '#212B36' },
  sortOptionTextActive: { color: PRIMARY, fontWeight: '600' },
  list: { padding: 12 },
  row: { justifyContent: 'space-between', marginBottom: 12 },
  productCard: {
    width: '48.5%', backgroundColor: '#FFF', borderRadius: 12, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1,
  },
  imageWrap: { width: '100%', aspectRatio: 1, position: 'relative' },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  discountBadge: {
    position: 'absolute', top: 0, left: 0, backgroundColor: PRIMARY,
    paddingHorizontal: 6, paddingVertical: 3, borderBottomRightRadius: 8,
  },
  discountText: { fontSize: 11, fontWeight: '700', color: '#FFF' },
  wishlistBtn: {
    position: 'absolute', top: 8, right: 8, backgroundColor: '#FFF',
    borderRadius: 14, width: 30, height: 30, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2,
  },
  productInfo: { padding: 10 },
  productName: { fontSize: 13, color: '#212B36', fontWeight: '500', marginBottom: 4, lineHeight: 18, height: 36 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 6 },
  ratingText: { fontSize: 12, color: '#212B36', fontWeight: '600' },
  soldText: { fontSize: 11, color: '#919EAB' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 15, fontWeight: '700', color: PRIMARY },
  originalPrice: { fontSize: 11, color: '#919EAB', textDecorationLine: 'line-through' },
});
