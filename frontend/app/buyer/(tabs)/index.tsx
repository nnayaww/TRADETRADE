import { darkColors, lightColors } from '@/constants/theme';
import { useRecentlyViewed } from '@/contexts/RecentlyViewedContext';
import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import type { Product } from '@/data/mockProducts';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

interface Category {
  id: string;
  name: string;
  image: string;
}

interface Deal {
  id: string;
  title: string;
  description: string;
  discount: string;
  image: string;
  bgColor: string;
  date?: string;
}

const CATEGORIES: Category[] = [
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

const FEATURED_DEALS: Deal[] = [
  {
    id: '1',
    title: '50–40% OFF',
    description: 'Now in (product)\nAll colours',
    discount: '50%',
    image: 'https://picsum.photos/seed/deal1/200/240',
    bgColor: PRIMARY,
  },
  {
    id: '2',
    title: 'Flash Sale',
    description: 'Limited Time Offer',
    discount: '70%',
    image: 'https://picsum.photos/seed/deal2/200/240',
    bgColor: PRIMARY,
  },
];

const SPECIAL_OFFER: Deal = {
  id: 'special',
  title: 'Special Offers',
  description: 'We make sure you get the offer you need at best prices',
  discount: '',
  image: 'https://picsum.photos/seed/special/120/120',
  bgColor: '#EEEDF8',
};

const HOT_SALE: Deal = {
  id: 'summer',
  title: 'Hot Summer Sale',
  description: 'Get up to 50% off',
  discount: '50%',
  image: 'https://picsum.photos/seed/summer/600/320',
  bgColor: PRIMARY,
  date: '22 July to 22 August',
};

const NEW_ARRIVAL: Deal = {
  id: 'arrival',
  title: 'New Arrivals',
  description: 'Summer 25 Collections',
  discount: '50% OFF',
  image: 'https://picsum.photos/seed/arrival/600/320',
  bgColor: '#47C1BF',
};

const CARD_GAP = 8;
const COLS = 2;

export default function BuyerHome() {
  const router = useRouter();
  const { products } = useSellerProducts();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { recentlyViewed } = useRecentlyViewed();

  const cardWidth = useMemo(() => (width - 16 - CARD_GAP * (COLS - 1)) / COLS, [width]);
  const dealOfDayProducts = useMemo(() => products.slice(0, 12), [products]);
  const trendingProducts = useMemo(() => products.slice(0, 12), [products]);

  const handleScanPress = () => router.push('/buyer/QRScanner');
  const openProduct = (product: Product) => {
    router.push({ pathname: '/buyer/ProductDetail', params: { id: product.id } });
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      activeOpacity={0.8}
      onPress={() => router.push({ pathname: '/buyer/Category', params: { name: item.name } })}
    >
      <View style={[styles.categoryImageWrapper, { borderColor: colors.border }]}>
        <Image source={{ uri: item.image }} style={styles.categoryImage} />
      </View>
      <Text style={[styles.categoryName, { color: colors.textSecondary }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderDealOfDay = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => openProduct(item)}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>
          {item.name}
        </Text>
        {item.rating != null && (
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={[styles.ratingText, { color: colors.text }]}>{item.rating}</Text>
            <Text style={[styles.reviewText, { color: colors.textMuted }]}>
              ({item.soldCount})
            </Text>
          </View>
        )}
        <View style={styles.priceContainer}>
          <Text style={styles.price}>GH₵{item.price.toFixed(2)}</Text>
          {item.originalPrice != null && (
            <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
              GH₵{item.originalPrice.toFixed(2)}
            </Text>
          )}
        </View>
      </View>
      <TouchableOpacity
        style={styles.favoriteIcon}
        onPress={() => toggleWishlist(item)}
      >
        <Ionicons
          name={isInWishlist(item.id) ? 'heart' : 'heart-outline'}
          size={20}
          color={PRIMARY}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderTrendingProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={[styles.trendingCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => openProduct(item)}
      activeOpacity={0.9}
    >
      <View style={styles.trendingImageWrap}>
        <Image source={{ uri: item.image }} style={styles.trendingImage} />
        <TouchableOpacity
          style={styles.trendingFavoriteIcon}
          onPress={() => toggleWishlist(item)}
        >
          <Ionicons
            name={isInWishlist(item.id) ? 'heart' : 'heart-outline'}
            size={18}
            color={PRIMARY}
          />
        </TouchableOpacity>
      </View>
      <Text style={[styles.trendingName, { color: colors.text }]} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={[styles.trendingPrice, { color: colors.text }]}>
        GH₵{item.price.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );

  const renderRecommendedProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={[styles.recommendedCard, { width: cardWidth, backgroundColor: colors.card }]}
      onPress={() => openProduct(item)}
      activeOpacity={0.9}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: item.image }} style={styles.recommendedImage} />
        {item.originalPrice != null && item.originalPrice > item.price && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              -{Math.round((1 - item.price / item.originalPrice) * 100)}%
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={styles.recommendedFavoriteIcon}
          onPress={() => toggleWishlist(item)}
        >
          <Ionicons
            name={isInWishlist(item.id) ? 'heart' : 'heart-outline'}
            size={18}
            color={PRIMARY}
          />
        </TouchableOpacity>
      </View>
      <Text style={[styles.recommendedName, { color: colors.text }]} numberOfLines={2}>
        {item.name}
      </Text>
      <View style={styles.priceRow}>
        <Text style={styles.recommendedPrice}>GH₵{item.price.toFixed(2)}</Text>
        {item.originalPrice != null && (
          <Text style={[styles.recommendedOriginalPrice, { color: colors.textMuted }]}>
            GH₵{item.originalPrice.toFixed(2)}
          </Text>
        )}
      </View>
      <Text style={[styles.sold, { color: colors.textMuted }]}>
        Sold {item.soldCount.toLocaleString()}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: colors.primary }]}>
        <View style={styles.searchRow}>
          <TouchableOpacity style={styles.searchBox} onPress={() => router.push('/buyer/Search' as any)} activeOpacity={0.85}>
            <Ionicons name="search" size={20} color="#999" />
            <Text style={styles.searchPlaceholder}>Search for products...</Text>
            <TouchableOpacity onPress={handleScanPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="qr-code-outline" size={22} color="#999" />
            </TouchableOpacity>
          </TouchableOpacity>
          <TouchableOpacity style={styles.notifBtn} onPress={() => router.push('/buyer/Notifications' as any)}>
            <View style={styles.notifBtnInner}>
              <Ionicons name="notifications-outline" size={24} color="#FFF" />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
      >
        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>All Featured</Text>
            <TouchableOpacity onPress={() => router.push('/buyer/Category' as any)}>
              <Text style={styles.viewAllText}>See all →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={CATEGORIES}
            renderItem={renderCategory}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>

        {/* Featured Deals — 50–40% OFF & Flash Sale (promo slider) */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Limited time offers
              </Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
                Don&apos;t miss out
              </Text>
            </View>
            <TouchableOpacity onPress={() => router.push({ pathname: '/buyer/ProductListing', params: { title: 'Limited Time Offers', type: 'deals' } } as any)}>
              <Text style={styles.viewAllText}>View all →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={FEATURED_DEALS}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.promoDealsList}
            renderItem={({ item: deal }) => (
              <TouchableOpacity
                style={[
                  styles.promoDealCard,
                  {
                    backgroundColor: 'rgba(92, 106, 196, 0.88)',
                    borderColor: 'rgba(255, 255, 255, 0.28)',
                  },
                ]}
                activeOpacity={0.9}
              >
                <View style={styles.promoDealContent}>
                  <View style={styles.promoDealBadge}>
                    <Text style={styles.promoDealBadgeText}>{deal.discount}</Text>
                  </View>
                  <Text style={styles.promoDealTitle}>{deal.title}</Text>
                  <Text style={styles.promoDealDescription}>{deal.description}</Text>
                  <TouchableOpacity style={styles.promoDealButton}>
                    <Text style={styles.promoDealButtonText}>Shop now</Text>
                    <Ionicons name="arrow-forward" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
                <Image source={{ uri: deal.image }} style={styles.promoDealImage} />
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Deal of the Day */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Deal of the Day</Text>
              <View style={styles.timerContainer}>
                <Ionicons name="alarm-outline" size={16} color={PRIMARY} />
                <Text style={styles.timerText}>22h 55m 20s remaining</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => router.push({ pathname: '/buyer/ProductListing', params: { title: 'Deal of the Day', type: 'deal_of_day' } } as any)}>
              <Text style={styles.viewAllText}>View all →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={dealOfDayProducts}
            renderItem={renderDealOfDay}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.productsList}
          />
        </View>

        {/* Special Offers */}
        <TouchableOpacity
          style={[styles.specialOfferBanner, { backgroundColor: colors.card }]}
          activeOpacity={0.9}
        >
          <View style={styles.specialOfferContent}>
            <View style={[styles.specialOfferBadge, { backgroundColor: colors.background }]}>
              <Ionicons name="pricetag" size={24} color={PRIMARY} />
            </View>
            <View style={styles.specialOfferText}>
              <Text style={[styles.specialOfferTitle, { color: colors.text }]}>
                Special Offers
              </Text>
              <Text style={[styles.specialOfferDescription, { color: colors.textSecondary }]}>
                We make sure you get the offer you need at best prices
              </Text>
            </View>
          </View>
          <Image source={{ uri: SPECIAL_OFFER.image }} style={styles.specialOfferImage} />
        </TouchableOpacity>

        {/* Trending Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Trending Products</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/buyer/ProductListing', params: { title: 'Trending Products', type: 'trending' } } as any)}>
              <Text style={styles.viewAllText}>View all →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={trendingProducts}
            renderItem={renderTrendingProduct}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingList}
          />
        </View>

        {/* Hot Summer Sale */}
        <TouchableOpacity style={styles.hotSaleBanner} activeOpacity={0.95}>
          <Image source={{ uri: HOT_SALE.image }} style={styles.hotSaleImage} />
          <View style={styles.hotSaleOverlay}>
            <Text style={styles.hotSaleTitle}>{HOT_SALE.title}</Text>
            <Text style={styles.hotSaleDate}>{HOT_SALE.date}</Text>
          </View>
        </TouchableOpacity>

        {/* New Arrival */}
        <TouchableOpacity style={styles.newArrivalBanner} activeOpacity={0.95}>
          <Image source={{ uri: NEW_ARRIVAL.image }} style={styles.newArrivalImage} />
          <View style={styles.newArrivalOverlay}>
            <Text style={styles.newArrivalSubtitle}>New Arrivals</Text>
            <Text style={styles.newArrivalTitle}>Summer 25 Collections</Text>
          </View>
          <View style={styles.newArrivalBadge}>
            <Text style={styles.newArrivalBadgeText}>{NEW_ARRIVAL.discount}</Text>
          </View>
        </TouchableOpacity>

        {/* Up to 40% OFF Banner */}
        <TouchableOpacity style={styles.discountBanner} activeOpacity={0.9}>
          <Text style={styles.discountBannerText}>Up to 40% OFF</Text>
        </TouchableOpacity>

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recently Viewed</Text>
              <TouchableOpacity><Text style={styles.viewAllText}>Clear</Text></TouchableOpacity>
            </View>
            <FlatList
              data={recentlyViewed}
              renderItem={renderTrendingProduct}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingList}
            />
          </View>
        )}

        {/* Recommended for you */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.orangeBar} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recommended for you</Text>
          </View>
          <View style={styles.recommendedList}>
            {Array.from({ length: Math.ceil(products.length / COLS) }, (_, rowIndex) => (
              <View key={rowIndex} style={styles.recommendedRow}>
                {products
                  .slice(rowIndex * COLS, rowIndex * COLS + COLS)
                  .map((item) => (
                    <React.Fragment key={item.id}>
                      {renderRecommendedProduct({ item })}
                    </React.Fragment>
                  ))}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingBottom: 12,
    paddingHorizontal: 12,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    color: '#999',
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBtnInner: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  orangeBar: {
    width: 4,
    height: 18,
    backgroundColor: PRIMARY,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  sortButtons: {
    flexDirection: 'row',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  sortButtonText: {
    fontSize: 12,
    marginRight: 4,
  },
  categoriesList: {
    paddingHorizontal: 16,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 68,
  },
  categoryImageWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    overflow: 'hidden',
    marginBottom: 6,
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryName: {
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500',
  },
  promoDealsList: {
    paddingHorizontal: 16,
  },
  promoDealCard: {
    width: 280,
    marginRight: 12,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  promoDealContent: {
    flex: 1,
  },
  promoDealBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  promoDealBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#fff',
  },
  promoDealTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  promoDealDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 16,
    marginBottom: 10,
  },
  promoDealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 0,
  },
  promoDealButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  promoDealImage: {
    width: 90,
    height: 110,
    borderRadius: 8,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timerText: {
    fontSize: 12,
    color: PRIMARY,
    marginLeft: 4,
  },
  viewAllText: {
    fontSize: 14,
    color: PRIMARY,
    fontWeight: '500',
  },
  productsList: {
    paddingHorizontal: 16,
  },
  productCard: {
    width: 150,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
  },
  productImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  productInfo: {
    padding: 8,
  },
  productName: {
    fontSize: 13,
    marginBottom: 4,
    height: 32,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 2,
  },
  reviewText: {
    fontSize: 11,
    marginLeft: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: PRIMARY,
    marginRight: 6,
  },
  originalPrice: {
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  favoriteIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  specialOfferBanner: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  specialOfferContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  specialOfferBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  specialOfferText: {
    flex: 1,
  },
  specialOfferTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  specialOfferDescription: {
    fontSize: 11,
    lineHeight: 16,
  },
  specialOfferImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  trendingList: {
    paddingHorizontal: 16,
  },
  trendingCard: {
    width: 120,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
  },
  trendingImageWrap: {
    position: 'relative',
    width: '100%',
  },
  trendingImage: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  trendingFavoriteIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#fff',
    borderRadius: 14,
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  trendingName: {
    fontSize: 11,
    padding: 8,
    paddingBottom: 4,
    height: 40,
  },
  trendingPrice: {
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  hotSaleBanner: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
    height: 160,
  },
  hotSaleImage: {
    width: '100%',
    height: '100%',
  },
  hotSaleOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(92, 106, 196, 0.75)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  hotSaleTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  hotSaleDate: {
    fontSize: 14,
    color: '#fff',
  },
  newArrivalBanner: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
    height: 160,
  },
  newArrivalImage: {
    width: '100%',
    height: '100%',
  },
  newArrivalOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
  },
  newArrivalSubtitle: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 4,
  },
  newArrivalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  newArrivalBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  newArrivalBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  discountBanner: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: PRIMARY,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  discountBannerText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  recommendedList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  recommendedRow: {
    flexDirection: 'row',
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },
  recommendedCard: {
    borderRadius: 8,
    overflow: 'hidden',
    paddingBottom: 10,
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
  },
  recommendedImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#EEE',
  },
  discountBadge: {
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: PRIMARY,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderBottomRightRadius: 6,
  },
  recommendedFavoriteIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#fff',
    borderRadius: 14,
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  discountText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  recommendedName: {
    fontSize: 13,
    marginTop: 8,
    marginHorizontal: 8,
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 6,
    marginHorizontal: 8,
    gap: 6,
  },
  recommendedPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: PRIMARY,
  },
  recommendedOriginalPrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  sold: {
    fontSize: 11,
    marginTop: 4,
    marginHorizontal: 8,
  },
});
