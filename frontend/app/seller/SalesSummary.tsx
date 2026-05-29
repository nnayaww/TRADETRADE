import { useSellerProducts } from '@/contexts/SellerProductsContext';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

export default function SalesSummary() {
  const insets = useSafeAreaInsets();
  const { products } = useSellerProducts();

  const totalRevenue = products.reduce((sum, p) => sum + p.price * p.soldCount, 0);
  const totalSold = products.reduce((sum, p) => sum + p.soldCount, 0);
  const orderCount = Math.ceil(totalSold / 3); // mock: ~3 items per order

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Total revenue</Text>
        <Text style={styles.cardValue}>GH₵{totalRevenue.toFixed(2)}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Units sold</Text>
        <Text style={styles.cardValue}>{totalSold.toLocaleString()}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Orders (est.)</Text>
        <Text style={styles.cardValue}>{orderCount}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>By product</Text>
        {products.map((p) => (
          <View key={p.id} style={styles.row}>
            <Text style={styles.rowName} numberOfLines={1}>{p.name}</Text>
            <Text style={styles.rowSold}>{p.soldCount} sold</Text>
            <Text style={styles.rowRev}>GH₵{(p.price * p.soldCount).toFixed(2)}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F5F5F5' },
  content: { padding: 16 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
  },
  cardLabel: { fontSize: 14, color: '#666', marginBottom: 4 },
  cardValue: { fontSize: 24, fontWeight: '700', color: PRIMARY },
  section: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  rowName: { flex: 1, fontSize: 14, color: '#333' },
  rowSold: { fontSize: 13, color: '#999', marginRight: 12 },
  rowRev: { fontSize: 14, fontWeight: '600', color: PRIMARY },
});
