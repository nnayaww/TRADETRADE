import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList, Image, StyleSheet, Text,
    TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

// Mock stock levels per product
const STOCK: Record<string, number> = {};

export default function Inventory() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products } = useSellerProducts();
  const [search, setSearch] = useState('');
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const [stocks, setStocks] = useState<Record<string, number>>(() => {
    const s: Record<string, number> = {};
    products.forEach((p, i) => { s[p.id] = [45, 12, 3, 78, 0, 22, 5, 100][i % 8]; });
    return s;
  });

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const getStockStatus = (qty: number) => {
    if (qty === 0) return { label: 'Out of Stock', color: '#EF4444', bg: '#FEE2E2' };
    if (qty <= 5) return { label: 'Low Stock', color: '#F59E0B', bg: '#FEF3C7' };
    return { label: 'In Stock', color: '#10B981', bg: '#D1FAE5' };
  };

  const updateStock = (id: string, delta: number) => {
    setStocks(s => ({ ...s, [id]: Math.max(0, (s[id] ?? 0) + delta) }));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inventory</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Summary */}
      <View style={[styles.summaryRow, { backgroundColor: colors.card }]}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{products.length}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: '#10B981' }]}>
            {Object.values(stocks).filter(v => v > 5).length}
          </Text>
          <Text style={styles.summaryLabel}>In Stock</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: '#F59E0B' }]}>
            {Object.values(stocks).filter(v => v > 0 && v <= 5).length}
          </Text>
          <Text style={styles.summaryLabel}>Low Stock</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: '#EF4444' }]}>
            {Object.values(stocks).filter(v => v === 0).length}
          </Text>
          <Text style={styles.summaryLabel}>Out</Text>
        </View>
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        renderItem={({ item }) => {
          const qty = stocks[item.id] ?? 0;
          const status = getStockStatus(qty);
          return (
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <Image source={{ uri: item.image }} style={styles.thumb} />
              <View style={styles.info}>
                <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.price}>GH₵{item.price.toFixed(2)}</Text>
                <View style={[styles.badge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
                </View>
              </View>
              <View style={styles.qtyControl}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateStock(item.id, -1)}>
                  <Ionicons name="remove" size={16} color="#333" />
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{qty}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateStock(item.id, 1)}>
                  <Ionicons name="add" size={16} color="#333" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  statusBar: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  summaryRow: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginBottom: 2 },
  summaryLabel: { fontSize: 11, color: '#9CA3AF' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', margin: 12, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, gap: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  searchInput: { flex: 1, fontSize: 14, color: '#333' },
  list: { paddingHorizontal: 12 },
  card: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 12, padding: 12, marginBottom: 10, alignItems: 'center', gap: 12 },
  thumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#EEE' },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '500', color: '#1F2937', marginBottom: 2 },
  price: { fontSize: 13, color: PRIMARY, fontWeight: '600', marginBottom: 6 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  qtyValue: { fontSize: 16, fontWeight: '700', color: '#1F2937', minWidth: 28, textAlign: 'center' },
});
