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
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const ALL_CATEGORIES = [
  { id: '1', name: 'Beauty', image: 'https://picsum.photos/seed/beauty/112/112' },
  { id: '2', name: 'Fashion', image: 'https://picsum.photos/seed/fashion/112/112' },
  { id: '3', name: 'Kids', image: 'https://picsum.photos/seed/kids/112/112' },
  { id: '4', name: 'Men', image: 'https://picsum.photos/seed/men/112/112' },
  { id: '5', name: 'Women', image: 'https://picsum.photos/seed/women/112/112' },
  { id: '6', name: 'Gadgets', image: 'https://picsum.photos/seed/gadgets/112/112' },
  { id: '7', name: 'Sports', image: 'https://picsum.photos/seed/sports/112/112' },
  { id: '8', name: 'Home', image: 'https://picsum.photos/seed/home/112/112' },
  { id: '9', name: 'Food', image: 'https://picsum.photos/seed/food/112/112' },
  { id: '10', name: 'Books', image: 'https://picsum.photos/seed/books/112/112' },
  { id: '11', name: 'Toys', image: 'https://picsum.photos/seed/toys/112/112' },
  { id: '12', name: 'Health', image: 'https://picsum.photos/seed/health/112/112' },
];

type SortKey = 'popular' | 'price_asc' | 'price_desc' | 'newest';

export default function Category() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { name } = useLocalSearchParams<{ name?: string }>();
  const { products } = useSellerProducts();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [selectedCategory, setSelectedCategory] = useState(name || 'All');
  const [sortBy, setSortBy] = useState<SortKey>('popular');
  const [showSort, setShowSort] = useState(false);

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'popular', label: 'Most Popular' },
    { key: 'price_asc', label: 'Price: Low to High' },
    { key: 'price_desc', label: 'Price: High to Low' },
    { key: 'newest', label: 'Newest First' },
  ];

  const filteredProducts = useMemo(() => {
    let list = [...products];
    switch (sortBy) {
      case 'price_asc': list.sort((a, b) => a.price - b.price); break;
      case 'price_desc': list.sort((a, b) => b.price - a.price); break;
      case 'newest': list.sort((a, b) => b.id.localeCompare(a.id)); break;
      default: list.sort((a, b) => b.soldCount - a.soldCount);
    }
    return list;
  }, [products, sortBy]);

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
        <Text style={styles.headerTitle}>All Categories</Text>
        <TouchableOpacity style={styles.searchBtn}>
          <Ionicons name="search-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Category Tabs */}
      <View style={styles.tabsContainer}>
        <FlatList
          data={[{ id: '0', name: 'All', image: '' }, ...ALL_CATEGORIES]}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.tab, selectedCategory === item.name && styles.tabActive]}
              onPress={() => setSelectedCategory(item.name)}
            >
              <Text style={[styles.tabText, selectedCategory === item.name && styles.tabTextActive]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Sort Bar */}
      <View style={styles.sortBar}>
        <Text style={styles.resultCount}>{filteredProducts.length} products</Text>
        <TouchableOpacity style={styles.sortBtn} onPress={() => setShowSort(!showSort)}>
          <Ionicons name="swap-vertical" size={16} color={PRIMARY} />
          <Text style={styles.sortBtnText}>{sortOptions.find(s => s.key === sortBy)?.label}</Text>
          <Ionicons name="chevron-down" size={14} color={PRIMARY} />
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

      {/* Products Grid + Similar Section */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.productsList, { paddingBottom: insets.bottom + 24 }]}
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
  tabsContainer: { backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  tabsList: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F4F6F8', marginRight: 8 },
  tabActive: { backgroundColor: PRIMARY },
  tabText: { fontSize: 13, color: '#637381', fontWeight: '500' },
  tabTextActive: { color: '#FFF', fontWeight: '600' },
  sortBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFF', marginBottom: 8,
  },
  resultCount: { fontSize: 13, color: '#637381' },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sortBtnText: { fontSize: 13, color: PRIMARY, fontWeight: '500' },
  sortDropdown: {
    position: 'absolute', top: 160, right: 16, backgroundColor: '#FFF',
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
  productsList: { padding: 12 },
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
