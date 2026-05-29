import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { lightColors, darkColors } from '@/constants/theme';
import type { Product } from '@/data/mockProducts';

const PRIMARY = '#5C6AC4';

export default function WishlistTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { wishlist, removeFromWishlist } = useWishlist();

  const cardWidth = (width - 16 * 2 - 12) / 2;

  const openProduct = (product: Product) => {
    router.push({ pathname: '/buyer/ProductDetail', params: { id: product.id } });
  };

  const renderItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={[styles.card, { width: cardWidth, backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => openProduct(item)}
      activeOpacity={0.9}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: item.image }} style={styles.image} />
        <TouchableOpacity
          style={styles.removeButton}
          onPress={(e) => {
            e.stopPropagation?.();
            removeFromWishlist(item.id);
          }}
        >
          <Ionicons name="heart" size={22} color={PRIMARY} />
        </TouchableOpacity>
      </View>
      <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.price}>GH₵{item.price.toFixed(2)}</Text>
    </TouchableOpacity>
  );

  if (wishlist.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 24 }]}>
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="heart-outline" size={80} color="#DDD" />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Your wishlist is empty</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Save items you like by tapping the heart on product cards or product pages
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 12 }]}>
      <View style={[styles.header, { paddingHorizontal: 16, paddingBottom: 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>Wishlist</Text>
        <Text style={[styles.count, { color: colors.textMuted }]}>{wishlist.length} items</Text>
      </View>
      <FlatList
        data={wishlist}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  count: {
    fontSize: 14,
    marginTop: 2,
  },
  list: {
    paddingHorizontal: 16,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  card: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFF',
    borderRadius: 18,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  name: {
    fontSize: 13,
    padding: 10,
    paddingBottom: 4,
    height: 40,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: PRIMARY,
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
  },
});
