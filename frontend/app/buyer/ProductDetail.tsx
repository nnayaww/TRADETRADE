import { darkColors, lightColors } from '@/constants/theme';
import { useCart } from '@/contexts/CartContext';
import { useRecentlyViewed } from '@/contexts/RecentlyViewedContext';
import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { getReviewsForProduct } from '@/data/reviews';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PRIMARY = '#5C6AC4';

type SortOption = 'popular' | 'price_asc' | 'price_desc';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addRecentlyViewed } = useRecentlyViewed();
  const insets = useSafeAreaInsets();
  const [quantity, setQuantity] = useState(1);
  const [similarSort, setSimilarSort] = useState<SortOption>('popular');
  const [showReport, setShowReport] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { getProductById, products } = useSellerProducts();
  const product = getProductById(id ?? '');

  React.useEffect(() => {
    if (product) addRecentlyViewed(product);
  }, [product?.id]);

  const similarItems = useMemo(() => {    if (!product) return [];
    const priceRange = product.price * 0.5;
    let items = products.filter(
      (p) =>
        p.id !== product.id &&
        (p.shopName === product.shopName ||
          Math.abs(p.price - product.price) <= priceRange)
    );
    if (similarSort === 'popular') {
      items = items.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
    } else if (similarSort === 'price_asc') {
      items = items.sort((a, b) => a.price - b.price);
    } else {
      items = items.sort((a, b) => b.price - a.price);
    }
    return items.slice(0, 10);
  }, [product, products, similarSort]);

  const frequentlyBought = useMemo(() => {
    if (!product) return [];
    return products
      .filter(p => p.id !== product.id && p.shopName === product.shopName)
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 5);
  }, [product, products]);

  // Generate 4 gallery images using different picsum seeds
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const base = product.image;
    const seed = product.id;
    return [
      base,
      `https://picsum.photos/seed/${seed}a/400/400`,
      `https://picsum.photos/seed/${seed}b/400/400`,
      `https://picsum.photos/seed/${seed}c/400/400`,
    ];
  }, [product]);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Product not found</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    Alert.alert('Added to cart', `${product.name} x${quantity} added.`, [
      { text: 'Continue Shopping', onPress: () => router.back() },
      { text: 'View Cart', onPress: () => router.replace('/buyer/cart') },
    ]);
  };

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 32 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.imageWrap}>
        <FlatList
          data={galleryImages}
          keyExtractor={(_, i) => i.toString()}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveImage(index);
          }}
          renderItem={({ item }) => (
            <Image source={{ uri: item }} style={styles.image} />
          )}
        />
        {/* Dot indicators */}
        <View style={styles.dotRow}>
          {galleryImages.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeImage && styles.dotActive]} />
          ))}
        </View>
        {product.originalPrice != null && product.originalPrice > product.price && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              -{Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={styles.wishlistButton}
          onPress={() => toggleWishlist(product)}
        >
          <Ionicons
            name={isInWishlist(product.id) ? 'heart' : 'heart-outline'}
            size={26}
            color={PRIMARY}
          />
        </TouchableOpacity>
      </View>

      <View style={[styles.body, { backgroundColor: colors.card }]}>
        <View style={styles.priceRow}>
          <Text style={styles.price}>GH₵{product.price.toFixed(2)}</Text>
          {product.originalPrice != null && (
            <Text style={styles.originalPrice}>GH₵{product.originalPrice.toFixed(2)}</Text>
          )}
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>
        <View style={styles.meta}>
          <Text style={[styles.sold, { color: colors.textMuted }]}>Sold {product.soldCount.toLocaleString()}</Text>
          {product.rating != null && (
            <Text style={styles.rating}>★ {product.rating}</Text>
          )}
        </View>
        {product.shopName && (
          <TouchableOpacity
            style={styles.shopRow}
            onPress={() => router.push({ pathname: '/buyer/ShopPage', params: { shopName: product.shopName } } as any)}
          >
            <Ionicons name="storefront-outline" size={18} color={PRIMARY} />
            <Text style={[styles.shopName, { color: PRIMARY }]}>{product.shopName}</Text>
            <Ionicons name="chevron-forward" size={16} color={PRIMARY} />
          </TouchableOpacity>
        )}

        <View style={styles.quantitySection}>
          <Text style={styles.quantityLabel}>Quantity</Text>
          <View style={styles.quantityRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Ionicons name="remove" size={22} color="#333" />
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity((q) => q + 1)}
            >
              <Ionicons name="add" size={22} color="#333" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleAddToCart}>
          <Ionicons name="cart" size={22} color="#FFF" />
          <Text style={styles.buttonText}>Add to Cart</Text>
        </TouchableOpacity>

        {/* Compare button */}
        <TouchableOpacity
          style={styles.compareBtn}
          onPress={() => router.push({ pathname: '/buyer/Compare', params: { ids: [product.id, ...(similarItems.slice(0, 2).map(p => p.id))] .join(',') } } as any)}
        >
          <Ionicons name="git-compare-outline" size={18} color={PRIMARY} />
          <Text style={styles.compareBtnText}>Compare with similar</Text>
        </TouchableOpacity>

        {/* Frequently Bought Together */}
        {frequentlyBought.length > 0 && (
          <View style={styles.fbtSection}>
            <Text style={styles.fbtTitle}>Frequently Bought Together</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fbtList}>
              {frequentlyBought.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.fbtCard}
                  onPress={() => router.push({ pathname: '/buyer/ProductDetail', params: { id: item.id } } as any)}
                >
                  <Image source={{ uri: item.image }} style={styles.fbtImage} />
                  <Text style={styles.fbtName} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.fbtPrice}>GH₵{item.price.toFixed(2)}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Report */}
        <TouchableOpacity style={styles.reportBtn} onPress={() => setShowReport(!showReport)}>
          <Ionicons name="flag-outline" size={15} color="#EF4444" />
          <Text style={styles.reportBtnText}>Report this product</Text>
        </TouchableOpacity>
        {showReport && (
          <View style={styles.reportBox}>
            {['Fake product', 'Wrong description', 'Prohibited item', 'Other'].map(r => (
              <TouchableOpacity key={r} style={styles.reportOption} onPress={() => { setShowReport(false); Alert.alert('Reported', 'Thank you. We will review this product.'); }}>
                <Text style={styles.reportOptionText}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Reviews */}
        <View style={styles.reviewsSection}>
          <Text style={styles.reviewsTitle}>Reviews</Text>
          {getReviewsForProduct(product.id).length === 0 ? (
            <Text style={styles.noReviews}>No reviews yet.</Text>
          ) : (
            getReviewsForProduct(product.id).map((r) => (
              <View key={r.id} style={styles.reviewRow}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewUser}>{r.userName}</Text>
                  <Text style={styles.reviewStars}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</Text>
                </View>
                <Text style={styles.reviewComment}>{r.comment}</Text>
                <Text style={styles.reviewDate}>{r.date}</Text>
              </View>
            ))
          )}
        </View>

        {/* Similar Items */}
        {similarItems.length > 0 && (
          <View style={styles.similarSection}>
            <View style={styles.similarHeader}>
              <View>
                <Text style={styles.similarTitle}>Similar To</Text>
                <Text style={styles.similarCount}>{similarItems.length} items</Text>
              </View>
              <View style={styles.similarActions}>
                <TouchableOpacity
                  style={styles.sortBtn}
                  onPress={() => {
                    const opts: SortOption[] = ['popular', 'price_asc', 'price_desc'];
                    const next = opts[(opts.indexOf(similarSort) + 1) % opts.length];
                    setSimilarSort(next);
                  }}
                >
                  <Ionicons name="swap-vertical-outline" size={14} color={PRIMARY} />
                  <Text style={styles.sortBtnText}>
                    {similarSort === 'popular' ? 'Popular' : similarSort === 'price_asc' ? 'Price ↑' : 'Price ↓'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.filterBtn}>
                  <Ionicons name="options-outline" size={14} color="#555" />
                  <Text style={styles.filterBtnText}>Filter</Text>
                </TouchableOpacity>
              </View>
            </View>

            <FlatList
              data={similarItems}
              keyExtractor={(item) => item.id}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={styles.gridRow}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.similarCard}
                  onPress={() => router.push({ pathname: '/buyer/ProductDetail', params: { id: item.id } } as any)}
                  activeOpacity={0.85}
                >
                  <Image source={{ uri: item.image }} style={styles.similarImage} />
                  <View style={styles.similarCardBody}>
                    <Text style={styles.similarName} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.similarPrice}>GH₵{item.price.toFixed(2)}</Text>
                    <View style={styles.similarMeta}>
                      <Text style={styles.similarRating}>★ {item.rating ?? '—'}</Text>
                      <Text style={styles.similarSold}>{(item.soldCount ?? 0).toLocaleString()} sold</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 32 },
  imageWrap: { width: '100%', aspectRatio: 1, backgroundColor: '#F5F5F5', position: 'relative' },
  image: { width: SCREEN_WIDTH, aspectRatio: 1, backgroundColor: '#F5F5F5' },
  dotRow: {
    position: 'absolute', bottom: 10, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'center', gap: 6,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.6)' },
  dotActive: { width: 18, backgroundColor: PRIMARY },
  discountBadge: {
    position: 'absolute', left: 0, top: 12, backgroundColor: PRIMARY,
    paddingHorizontal: 10, paddingVertical: 4, borderBottomRightRadius: 8,
  },
  discountText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  wishlistButton: {
    position: 'absolute', top: 12, right: 12, backgroundColor: '#FFF',
    borderRadius: 22, width: 44, height: 44, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 3,
  },
  body: { padding: 16 },  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 8 },
  price: { fontSize: 28, fontWeight: '800', color: PRIMARY },
  originalPrice: { fontSize: 14, color: '#999', textDecorationLine: 'line-through' },
  title: { fontSize: 17, fontWeight: '600', color: '#333', lineHeight: 24, marginBottom: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 12 },
  sold: { fontSize: 13, color: '#999' },
  rating: { fontSize: 13, color: PRIMARY, fontWeight: '600' },
  shopRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 },
  shopName: { fontSize: 14, color: '#666' },
  quantitySection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  quantityLabel: { fontSize: 15, color: '#333', fontWeight: '500' },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' },
  qtyValue: { fontSize: 17, fontWeight: '700', color: '#333', minWidth: 28, textAlign: 'center' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: PRIMARY, paddingVertical: 16, borderRadius: 24 },
  buttonText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  compareBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: PRIMARY, borderRadius: 24, paddingVertical: 12, marginTop: 10,
  },
  compareBtnText: { color: PRIMARY, fontSize: 14, fontWeight: '600' },
  reviewsSection: { marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  reviewsTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
  reviewRow: { marginBottom: 12 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  reviewUser: { fontSize: 14, fontWeight: '600', color: '#333' },
  reviewStars: { fontSize: 12, color: PRIMARY },
  reviewComment: { fontSize: 14, color: '#666', marginBottom: 2 },
  reviewDate: { fontSize: 12, color: '#999' },
  noReviews: { fontSize: 14, color: '#999' },
  // Similar section
  similarSection: { marginTop: 28, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  similarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  similarTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  similarCount: { fontSize: 12, color: '#999', marginTop: 2 },
  similarActions: { flexDirection: 'row', gap: 8 },
  sortBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 8, borderWidth: 1, borderColor: PRIMARY, backgroundColor: '#EEEDF8',
  },
  sortBtnText: { fontSize: 12, color: PRIMARY, fontWeight: '600' },
  filterBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 8, borderWidth: 1, borderColor: '#DDD', backgroundColor: '#F9F9F9',
  },
  filterBtnText: { fontSize: 12, color: '#555', fontWeight: '600' },
  gridRow: { justifyContent: 'space-between', marginBottom: 12 },
  similarCard: {
    width: '48%', backgroundColor: '#FFF', borderRadius: 12,
    borderWidth: 1, borderColor: '#F0F0F0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.07, shadowRadius: 4, elevation: 2,
    overflow: 'hidden',
  },
  similarImage: { width: '100%', aspectRatio: 1, backgroundColor: '#F5F5F5' },
  similarCardBody: { padding: 8 },
  similarName: { fontSize: 12, color: '#333', fontWeight: '500', lineHeight: 17, marginBottom: 4 },
  similarPrice: { fontSize: 14, fontWeight: '700', color: PRIMARY, marginBottom: 4 },
  similarMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  similarRating: { fontSize: 11, color: '#F59E0B', fontWeight: '600' },
  similarSold: { fontSize: 11, color: '#999' },
  container: { flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center' },
  error: { fontSize: 16, color: '#666', marginBottom: 16 },
  // Frequently bought together
  fbtSection: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  fbtTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 12 },
  fbtList: { gap: 10 },
  fbtCard: { width: 110, backgroundColor: '#F9F9F9', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#F0F0F0' },
  fbtImage: { width: '100%', aspectRatio: 1 },
  fbtName: { fontSize: 11, color: '#333', padding: 6, lineHeight: 15 },
  fbtPrice: { fontSize: 12, fontWeight: '700', color: PRIMARY, paddingHorizontal: 6, paddingBottom: 6 },
  // Report
  reportBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, alignSelf: 'flex-start' },
  reportBtnText: { fontSize: 13, color: '#EF4444' },
  reportBox: { backgroundColor: '#FFF5F5', borderRadius: 10, padding: 12, marginTop: 8, borderWidth: 1, borderColor: '#FEE2E2' },
  reportOption: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#FEE2E2' },
  reportOptionText: { fontSize: 14, color: '#EF4444' },
});
