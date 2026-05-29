import { useAuth } from '@/contexts/AuthContext';
import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

const PRIMARY = '#5C6AC4';

type Range = 'weekly' | 'monthly' | 'yearly';

const CHART_DATA: Record<Range, { labels: string[]; values: number[] }> = {
  weekly: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [190, 310, 240, 75, 215, 220, 185],
  },
  monthly: {
    labels: ['W1', 'W2', 'W3', 'W4'],
    values: [820, 1140, 960, 1380],
  },
  yearly: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    values: [3200, 2800, 4100, 3700, 5200, 4800, 6100, 5600, 4900, 5800, 6400, 7200],
  },
};


function SalesChart({ range, width }: { range: Range; width: number }) {
  const { labels, values } = CHART_DATA[range];
  const maxVal = Math.max(...values);
  const ceiling = Math.ceil(maxVal / 100) * 100;

  const W = width || 300;
  const H = 200;
  const PL = 44;
  const PR = 12;
  const PT = 12;
  const PB = 28;

  const plotW = W - PL - PR;
  const plotH = H - PT - PB;

  const yTicks = [ceiling, Math.round(ceiling * 0.75), Math.round(ceiling * 0.5), Math.round(ceiling * 0.25), 0];

  const pts = values.map((v, i) => ({
    x: PL + (i / (values.length - 1)) * plotW,
    y: PT + plotH - (v / ceiling) * plotH,
  }));

  const polyPoints = pts.map(p => `${p.x},${p.y}`).join(' ');

  if (!width) return null;

  return (
    <Svg width={W} height={H}>
      {yTicks.map((tick) => {
        const y = PT + plotH - (tick / ceiling) * plotH;
        return (
          <React.Fragment key={tick}>
            <Line x1={PL} y1={y} x2={W - PR} y2={y} stroke="#E5E7EB" strokeWidth={1} />
            <SvgText x={PL - 6} y={y + 4} fontSize={10} fill="#9CA3AF" textAnchor="end">
              {tick}
            </SvgText>
          </React.Fragment>
        );
      })}
      <Polyline
        points={polyPoints}
        fill="none"
        stroke={PRIMARY}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {pts.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={4.5} fill="#FFF" stroke={PRIMARY} strokeWidth={2.5} />
      ))}
      {labels.map((label, i) => {
        const x = PL + (i / (labels.length - 1)) * plotW;
        return (
          <SvgText key={i} x={x} y={H - 6} fontSize={10} fill="#9CA3AF" textAnchor="middle">
            {label}
          </SvgText>
        );
      })}
    </Svg>
  );
}

const Dashboard = () => {
  const router = useRouter();
  const { logout } = useAuth();
  const { products } = useSellerProducts();
  const insets = useSafeAreaInsets();
  const [chartRange, setChartRange] = useState<Range>('weekly');
  const [chartWidth, setChartWidth] = useState(0);

  const totalRevenue = products.reduce((sum, p) => sum + p.price * p.soldCount, 0);
  const totalSold = products.reduce((sum, p) => sum + p.soldCount, 0);
  const completedOrders = Math.ceil(totalSold * 0.1);
  const earnings = totalRevenue * 0.1;

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const xLabels = CHART_DATA[chartRange].labels;

  return (
    <View style={styles.container}>
      {/* Orange background for status bar area */}
      <View style={[styles.statusBarBg, { height: insets.top }]} />
      
      {/* Header with Dashboard Title */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/seller/Notifications')}>
            <Ionicons name="notifications-outline" size={24} color="#FFF" />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/seller/Profile')}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={20} color={PRIMARY} />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
       

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Total Sales */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Total Sales</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <Text style={styles.statValue}>GH₵{totalRevenue.toLocaleString()}</Text>
            <View style={styles.statFooter}>
              <Ionicons name="arrow-up" size={12} color="#10B981" />
              <Text style={styles.statChange}>+12.5%</Text>
              <Text style={styles.statPeriod}>This Month</Text>
            </View>
          </View>

          {/* Completed Orders */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Completed Orders</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <Text style={styles.statValue}>{completedOrders}</Text>
            <View style={styles.statFooter}>
              <Ionicons name="arrow-up" size={12} color="#10B981" />
              <Text style={styles.statChange}>+8.3%</Text>
              <Text style={styles.statPeriod}>This Month</Text>
            </View>
          </View>

          {/* Earnings */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Earnings</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <Text style={styles.statValue}>GH₵{Math.round(earnings).toLocaleString()}</Text>
            <Text style={styles.statSubtext}>Withdrawal Balance</Text>
          </View>

          {/* Customer Reviews */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Customer Reviews</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <View style={styles.ratingRow}>
              <Text style={styles.statValue}>4.8</Text>
              <Text style={styles.ratingMax}>/5</Text>
            </View>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Ionicons key={i} name="star" size={14} color="#FFC107" />
              ))}
            </View>
          </View>
        </View>

        {/* Sales Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>
              {chartRange === 'weekly' ? 'Weekly Sales' : chartRange === 'monthly' ? 'Monthly Sales' : 'Yearly Sales'}
            </Text>
            <View style={styles.rangeRow}>
              {(['weekly', 'monthly', 'yearly'] as Range[]).map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.rangeBtn, chartRange === r && styles.rangeBtnActive]}
                  onPress={() => setChartRange(r)}
                >
                  <Text style={[styles.rangeBtnText, chartRange === r && styles.rangeBtnTextActive]}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Chart */}
          <View onLayout={e => setChartWidth(e.nativeEvent.layout.width)}>
            <SalesChart range={chartRange} width={chartWidth} />
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activityCard}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityTitle}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={styles.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.activityItem}>
            <View style={styles.activityIconWrapper}>
              <Ionicons name="cube-outline" size={24} color={PRIMARY} />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>New Order Received</Text>
              <Text style={styles.activityTime}>2 minutes ago</Text>
              <Text style={styles.activityDetail}>Order #ORD-2024-001 - $89.99</Text>
            </View>
            <View style={styles.activityDot} />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="grid" size={22} color={PRIMARY} />
          <Text style={[styles.navText, { color: PRIMARY }]}>Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/Orders')}>
          <Ionicons name="receipt-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItemCenter} onPress={() => router.push('/seller/Live')}>
          <View style={styles.addButton}>
            <Ionicons name="radio" size={24} color="#FFF" />
          </View>
          <Text style={styles.navTextCenter}>Go Live</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/ProductList')}>
          <Ionicons name="cube-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Products</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/Reviews')}>
          <Ionicons name="star-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Reviews</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Dashboard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  statusBarBg: {
    backgroundColor: PRIMARY,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: PRIMARY,
    borderBottomWidth: 1,
    borderBottomColor: PRIMARY,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFF',
  },
  profileBtn: {
    marginLeft: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 20,
  },
  downloadBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
  },
  statFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statChange: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '600',
  },
  statPeriod: {
    fontSize: 11,
    color: '#D1D5DB',
  },
  statSubtext: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  ratingMax: {
    fontSize: 14,
    color: '#9CA3AF',
    marginLeft: 2,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  chartCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  rangeRow: {
    flexDirection: 'row',
    gap: 4,
  },
  rangeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  rangeBtnActive: {
    backgroundColor: PRIMARY,
  },
  rangeBtnText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
  rangeBtnTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  chartWrap: { position: 'relative' },
  xLabelsRow: { position: 'relative', height: 20, marginTop: 2 },
  xLabel: { position: 'absolute', fontSize: 10, color: '#9CA3AF', width: 32, textAlign: 'center' },
  yLabel: { fontSize: 10, color: '#9CA3AF', textAlign: 'right' },  activityCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  viewAll: {
    fontSize: 14,
    color: PRIMARY,
    fontWeight: '500',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  activityIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  activityDetail: {
    fontSize: 13,
    color: '#6B7280',
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    marginTop: 8,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingTop: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 5,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navItemCenter: {
    flex: 1,
    alignItems: 'center',
    marginTop: -20,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  navText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontWeight: '500',
  },
  navTextCenter: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 8,
    fontWeight: '500',
  },
});
