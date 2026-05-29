import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Image, ScrollView, StyleSheet, Text,
    TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

const PRIMARY = '#5C6AC4';

export default function Compare() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { ids } = useLocalSearchParams<{ ids: string }>();
  const { getProductById } = useSellerProducts();

  const productIds = (ids ?? '').split(',').filter(Boolean).slice(0, 3);
  const products = productIds.map(id => getProductById(id)).filter(Boolean) as any[];

  const rows = [
    { label: 'Price', key: 'price', format: (v: number) => `GH₵${v.toFixed(2)}` },
    { label: 'Original Price', key: 'originalPrice', format: (v: number) => v ? `GH₵${v.toFixed(2)}` : '—' },
    { label: 'Rating', key: 'rating', format: (v: number) => v ? `★ ${v}` : '—' },
    { label: 'Sold', key: 'soldCount', format: (v: number) => v.toLocaleString() },
    { label: 'Shop', key: 'shopName', format: (v: string) => v ?? '—' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Compare Products</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {/* Product images row */}
        <View style={styles.productsRow}>
          {products.map(p => (
            <View key={p.id} style={styles.productCol}>
              <Image source={{ uri: p.image }} style={styles.productImage} />
              <Text style={styles.productName} numberOfLines={2}>{p.name}</Text>
              <Text style={styles.productPrice}>GH₵{p.price.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* Comparison rows */}
        {rows.map(row => (
          <View key={row.label} style={styles.compareRow}>
            <Text style={styles.rowLabel}>{row.label}</Text>
            <View style={styles.rowValues}>
              {products.map(p => {
                const val = p[row.key];
                const formatted = row.format(val);
                const isBest = row.key === 'price'
                  ? val === Math.min(...products.map((x: any) => x.price))
                  : row.key === 'rating'
                  ? val === Math.max(...products.map((x: any) => x.rating ?? 0))
                  : false;
                return (
                  <View key={p.id} style={[styles.rowValue, isBest && styles.rowValueBest]}>
                    <Text style={[styles.rowValueText, isBest && styles.rowValueTextBest]}>
                      {formatted}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        {/* Add to cart buttons */}
        <View style={styles.actionsRow}>
          {products.map(p => (
            <TouchableOpacity
              key={p.id}
              style={styles.addBtn}
              onPress={() => router.push({ pathname: '/buyer/ProductDetail', params: { id: p.id } } as any)}
            >
              <Text style={styles.addBtnText}>View</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8' },
  statusBar: {},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  content: { padding: 16 },
  productsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  productCol: { flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 10, alignItems: 'center' },
  productImage: { width: '100%', aspectRatio: 1, borderRadius: 8, marginBottom: 8 },
  productName: { fontSize: 11, color: '#333', textAlign: 'center', marginBottom: 4, lineHeight: 15 },
  productPrice: { fontSize: 14, fontWeight: '700', color: PRIMARY },
  compareRow: { backgroundColor: '#FFF', borderRadius: 10, padding: 12, marginBottom: 8 },
  rowLabel: { fontSize: 12, color: '#9CA3AF', fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' },
  rowValues: { flexDirection: 'row', gap: 8 },
  rowValue: { flex: 1, backgroundColor: '#F4F6F8', borderRadius: 8, padding: 8, alignItems: 'center' },
  rowValueBest: { backgroundColor: '#EEEDF8', borderWidth: 1, borderColor: PRIMARY },
  rowValueText: { fontSize: 13, color: '#374151', fontWeight: '500', textAlign: 'center' },
  rowValueTextBest: { color: PRIMARY, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  addBtn: { flex: 1, backgroundColor: PRIMARY, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});
