import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Polyline } from 'react-native-svg';

const PRIMARY = '#5C6AC4';

type Period = 'week' | 'month' | 'year';

const DATA: Record<Period, { labels: string[]; revenue: number[]; orders: number[] }> = {
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    revenue: [320, 580, 420, 190, 640, 720, 510],
    orders: [4, 9, 6, 2, 10, 12, 8],
  },
  month: {
    labels: ['W1', 'W2', 'W3', 'W4'],
    revenue: [2100, 3400, 2800, 4200],
    orders: [28, 45, 36, 58],
  },
  year: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    revenue: [8200, 7100, 9400, 8800, 11200, 10500, 13100, 12400, 10900, 12800, 14200, 16500],
    orders: [110, 95, 128, 118, 152, 141, 178, 168, 147, 174, 193, 224],
  },
};

function MiniChart({ values, color, width }: { values: number[]; color: string; width: number }) {
  if (!width) return null;
  const H = 80, PL = 8, PR = 8, PT = 8, PB = 8;
  const max = Math.max(...values);
  const plotW = width - PL - PR;
  const plotH = H - PT - PB;
  const pts = values.map((v, i) => ({
    x: PL + (i / (values.length - 1)) * plotW,
    y: PT + plotH - (v / max) * plotH,
  }));
  return (
    <Svg width={width} height={H}>
      <Polyline points={pts.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={3} fill="#FFF" stroke={color} strokeWidth={2} />)}
    </Svg>
  );
}

export default function Analytics() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products } = useSellerProducts();
  const [period, setPeriod] = useState<Period>('week');
  const [chartWidth, setChartWidth] = useState(0);
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const data = DATA[period];
  const totalRevenue = data.revenue.reduce((a, b) => a + b, 0);
  const totalOrders = data.orders.reduce((a, b) => a + b, 0);

  const topProducts = [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sales Analytics</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {/* Period selector */}
        <View style={styles.periodRow}>
          {(['week', 'month', 'year'] as Period[]).map(p => (
            <TouchableOpacity key={p} style={[styles.periodBtn, period === p && styles.periodBtnActive]} onPress={() => setPeriod(p)}>
              <Text style={[styles.periodBtnText, period === p && styles.periodBtnTextActive]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Revenue</Text>
            <Text style={styles.summaryValue}>GH₵{totalRevenue.toLocaleString()}</Text>
            <View style={styles.trendRow}>
              <Ionicons name="arrow-up" size={12} color="#10B981" />
              <Text style={styles.trendText}>+12.5%</Text>
            </View>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Orders</Text>
            <Text style={styles.summaryValue}>{totalOrders}</Text>
            <View style={styles.trendRow}>
              <Ionicons name="arrow-up" size={12} color="#10B981" />
              <Text style={styles.trendText}>+8.3%</Text>
            </View>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Avg Order</Text>
            <Text style={styles.summaryValue}>GH₵{Math.round(totalRevenue / totalOrders)}</Text>
            <View style={styles.trendRow}>
              <Ionicons name="arrow-up" size={12} color="#10B981" />
              <Text style={styles.trendText}>+3.1%</Text>
            </View>
          </View>
        </View>

        {/* Revenue chart */}
        <View style={styles.chartCard} onLayout={e => setChartWidth(e.nativeEvent.layout.width - 32)}>
          <Text style={styles.chartTitle}>Revenue Trend</Text>
          <MiniChart values={data.revenue} color={PRIMARY} width={chartWidth} />
          <View style={styles.xLabels}>
            {data.labels.map((l, i) => (
              <Text key={i} style={styles.xLabel}>{l}</Text>
            ))}
          </View>
        </View>

        {/* Top products */}
        <View style={styles.topCard}>
          <Text style={styles.chartTitle}>Top Products</Text>
          {topProducts.map((p, i) => (
            <View key={p.id} style={styles.topRow}>
              <Text style={styles.topRank}>#{i + 1}</Text>
              <View style={styles.topInfo}>
                <Text style={styles.topName} numberOfLines={1}>{p.name}</Text>
                <Text style={styles.topSold}>{p.soldCount.toLocaleString()} sold</Text>
              </View>
              <Text style={styles.topRevenue}>GH₵{(p.price * p.soldCount).toLocaleString()}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  statusBar: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  content: { padding: 16 },
  periodRow: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 12, padding: 4, marginBottom: 16, gap: 4 },
  periodBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  periodBtnActive: { backgroundColor: PRIMARY },
  periodBtnText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  periodBtnTextActive: { color: '#FFF', fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryCard: { flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 14 },
  summaryLabel: { fontSize: 11, color: '#9CA3AF', marginBottom: 6 },
  summaryValue: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  trendText: { fontSize: 11, color: '#10B981', fontWeight: '600' },
  chartCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16 },
  chartTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 12 },
  xLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  xLabel: { fontSize: 10, color: '#9CA3AF' },
  topCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  topRank: { fontSize: 14, fontWeight: '700', color: PRIMARY, width: 28 },
  topInfo: { flex: 1 },
  topName: { fontSize: 14, fontWeight: '500', color: '#1F2937' },
  topSold: { fontSize: 12, color: '#9CA3AF' },
  topRevenue: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
});
