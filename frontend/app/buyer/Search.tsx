import { darkColors, lightColors } from '@/constants/theme';
import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import type { Product } from '@/data/mockProducts';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    FlatList, Image,
    ScrollView,
    StyleSheet, Text,
    TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const RECENT_SEARCHES = ['Wireless earbuds', 'Smart watch', 'Phone case', 'Laptop bag'];
const POPULAR_SEARCHES = ['Bluetooth speaker', 'USB-C cable', 'Power bank', 'Headphones', 'Fitness tracker', 'Keyboard'];
const TRENDING_SEARCHES = ['Flash sale', 'New arrivals', 'Summer deals', 'Electronics', 'Fashion week', 'Home decor'];

type SortKey = 'popular' | 'price_asc' | 'price_desc' | 'rating';

export default function Search() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { products } = useSellerProducts();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('popular');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    let list = products.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      (p.shopName ?? '').toLowerCase().includes(query.toLowerCase())
    );
    if (minPrice) list = list.filter(p => p.price >= parseFloat(minPrice));
    if (maxPrice) list = list.filter(p => p.price <= parseFloat(maxPrice));
    if (minRating > 0) list = list.filter(p => (p.rating ?? 0) >= minRating);
    switch (sortBy) {
      case 'price_asc': return list.sort((a, b) => a.price - b.price);
      case 'price_desc': return list.sort((a, b) => b.price - a.price);
      case 'rating': return list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      default: return list.sort((a, b) => b.soldCount - a.soldCount);
    }
  }, [query, products, sortBy, minPrice, maxPrice, minRating]);

  const openProduct = (p: Product) =>
    router.push({ pathname: '/buyer/ProductDetail', params: { id: p.id } });

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity style={[styles.card, { backgroundColor: colors.card }]} onPress={() => openProduct(item)} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <Text style={[styles.cardName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
        {item.shopName && <Text style={[styles.shopName, { color: colors.textMuted }]}>{item.shopName}</Text>}
        {item.rating != null && (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={12} color="#FFD700" />
            <Text style={[styles.ratingText, { color: colors.text }]}>{item.rating}</Text>
            <Text style={[styles.soldText, { color: colors.textMuted }]}>({item.soldCount.toLocaleString()} sold)</Text>
          </View>
        )}
        <View style={styles.priceRow}>
          <Text style={styles.price}>GH₵{item.price.toFixed(2)}</Text>
          {item.originalPrice != null && (
            <Text style={[styles.originalPrice, { color: colors.textMuted }]}>GH₵{item.originalPrice.toFixed(2)}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity style={styles.wishBtn} onPress={() => toggleWishlist(item)}>
        <Ionicons name={isInWishlist(item.id) ? 'heart' : 'heart-outline'} size={20} color={PRIMARY} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />

      {/* Search Header */}
      <View style={[styles.header, { backgroundColor: PRIMARY }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products, brands..."
            placeholderTextColor="#999"
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color="#999" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name="options-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <View style={[styles.filtersPanel, { backgroundColor: colors.card }]}>
          <Text style={[styles.filterTitle, { color: colors.text }]}>Sort by</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortRow}>
            {([['popular', 'Popular'], ['price_asc', 'Price ↑'], ['price_desc', 'Price ↓'], ['rating', 'Rating']] as [SortKey, string][]).map(([key, label]) => (
              <TouchableOpacity key={key} style={[styles.sortChip, sortBy === key && styles.sortChipActive]} onPress={() => setSortBy(key)}>
                <Text style={[styles.sortChipText, sortBy === key && styles.sortChipTextActive]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={[styles.filterTitle, { color: colors.text }]}>Price Range (GH₵)</Text>
          <View style={styles.priceInputRow}>
            <TextInput style={[styles.priceInput, { color: colors.text, borderColor: colors.border }]} placeholder="Min" placeholderTextColor={colors.textMuted} value={minPrice} onChangeText={setMinPrice} keyboardType="numeric" />
            <Text style={[styles.priceSep, { color: colors.textMuted }]}>—</Text>
            <TextInput style={[styles.priceInput, { color: colors.text, borderColor: colors.border }]} placeholder="Max" placeholderTextColor={colors.textMuted} value={maxPrice} onChangeText={setMaxPrice} keyboardType="numeric" />
          </View>
          <Text style={[styles.filterTitle, { color: colors.text }]}>Min Rating</Text>
          <View style={styles.ratingFilter}>
            {[0, 3, 4, 4.5].map(r => (
              <TouchableOpacity key={r} style={[styles.ratingChip, minRating === r && styles.sortChipActive]} onPress={() => setMinRating(r)}>
                <Text style={[styles.sortChipText, minRating === r && styles.sortChipTextActive]}>{r === 0 ? 'All' : `${r}★+`}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {query.trim() === '' ? (
        <ScrollView contentContainerStyle={styles.suggestions}>
          <Text style={[styles.suggestTitle, { color: colors.text }]}>Recent Searches</Text>
          {RECENT_SEARCHES.map(s => (
            <TouchableOpacity key={s} style={styles.suggestRow} onPress={() => setQuery(s)}>
              <Ionicons name="time-outline" size={18} color={colors.textMuted} />
              <Text style={[styles.suggestText, { color: colors.textSecondary }]}>{s}</Text>
            </TouchableOpacity>
          ))}
          <Text style={[styles.suggestTitle, { color: colors.text }]}>Popular</Text>
          <View style={styles.popularWrap}>
            {POPULAR_SEARCHES.map(s => (
              <TouchableOpacity key={s} style={[styles.popularChip, { backgroundColor: colors.card }]} onPress={() => setQuery(s)}>
                <Text style={[styles.popularChipText, { color: colors.textSecondary }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.suggestTitle, { color: colors.text }]}>🔥 Trending</Text>
          <View style={styles.popularWrap}>
            {TRENDING_SEARCHES.map(s => (
              <TouchableOpacity key={s} style={[styles.trendingChip, { backgroundColor: '#FFF3E0' }]} onPress={() => setQuery(s)}>
                <Ionicons name="trending-up-outline" size={12} color="#F59E0B" />
                <Text style={styles.trendingChipText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.id}
          renderItem={renderProduct}
          contentContainerStyle={[styles.resultsList, { paddingBottom: insets.bottom + 24 }]}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={64} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No results for "{query}"</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, gap: 8 },
  backBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#333', padding: 0 },
  filterBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  filtersPanel: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  filterTitle: { fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 8 },
  sortRow: { flexDirection: 'row', marginBottom: 4 },
  sortChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: '#F4F6F8', marginRight: 8 },
  sortChipActive: { backgroundColor: PRIMARY },
  sortChipText: { fontSize: 13, color: '#637381', fontWeight: '500' },
  sortChipTextActive: { color: '#FFF', fontWeight: '600' },
  priceInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  priceInput: { flex: 1, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  priceSep: { fontSize: 16 },
  ratingFilter: { flexDirection: 'row', gap: 8 },
  ratingChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: '#F4F6F8' },
  suggestions: { padding: 20 },
  suggestTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  suggestRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  suggestText: { fontSize: 15 },
  popularWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  popularChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  popularChipText: { fontSize: 13 },
  trendingChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  trendingChipText: { fontSize: 13, color: '#F59E0B', fontWeight: '500' },
  resultsList: { padding: 12 },
  card: { flexDirection: 'row', borderRadius: 12, marginBottom: 12, overflow: 'hidden', padding: 12, gap: 12 },
  cardImage: { width: 90, height: 90, borderRadius: 8, backgroundColor: '#EEE' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: '500', marginBottom: 4, lineHeight: 20 },
  shopName: { fontSize: 12, marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  ratingText: { fontSize: 12, fontWeight: '600' },
  soldText: { fontSize: 11 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 15, fontWeight: '700', color: PRIMARY },
  originalPrice: { fontSize: 11, textDecorationLine: 'line-through' },
  wishBtn: { justifyContent: 'flex-start', paddingTop: 4 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 16 },
});
