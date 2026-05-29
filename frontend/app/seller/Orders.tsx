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

const PRIMARY = '#5C6AC4';

type OrderStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';
type FilterTab = 'product' | 'payment' | 'date' | 'status';

interface Order {
  id: string;
  orderNumber: string;
  customer: string;
  product: string;
  amount: number;
  status: OrderStatus;
  time: string;
  paymentMethod: string;
  date: Date;
}

const mockOrders: Order[] = [
  {
    id: '1',
    orderNumber: '#ORD-87321',
    customer: 'John Doe',
    product: 'Smartwatch X1',
    amount: 299,
    status: 'pending',
    time: '3 hours ago',
    paymentMethod: 'Credit Card',
    date: new Date(2024, 2, 10),
  },
  {
    id: '2',
    orderNumber: '#ORD-87320',
    customer: 'Sarah Johnson',
    product: 'Wireless Earbuds Pro',
    amount: 149,
    status: 'in-progress',
    time: '5 hours ago',
    paymentMethod: 'Mobile Money',
    date: new Date(2024, 2, 10),
  },
  {
    id: '3',
    orderNumber: '#ORD-87319',
    customer: 'Michael Chen',
    product: 'Fitness Tracker',
    amount: 89,
    status: 'completed',
    time: '1 day ago',
    paymentMethod: 'Cash',
    date: new Date(2024, 2, 9),
  },
  {
    id: '4',
    orderNumber: '#ORD-87318',
    customer: 'Emma Wilson',
    product: 'Bluetooth Speaker',
    amount: 79,
    status: 'completed',
    time: '2 days ago',
    paymentMethod: 'Credit Card',
    date: new Date(2024, 2, 8),
  },
  {
    id: '5',
    orderNumber: '#ORD-87317',
    customer: 'David Brown',
    product: 'Phone Case',
    amount: 25,
    status: 'cancelled',
    time: '3 days ago',
    paymentMethod: 'Mobile Money',
    date: new Date(2024, 2, 7),
  },
];

export default function Orders() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedTab, setSelectedTab] = useState<FilterTab>('product');

  const statusConfig = {
    pending: { label: 'Pending', color: PRIMARY, bg: '#EEEDF8' },
    'in-progress': { label: 'In Progress', color: '#3B82F6', bg: '#EFF6FF' },
    completed: { label: 'Completed', color: '#10B981', bg: '#ECFDF5' },
    cancelled: { label: 'Cancelled', color: '#EF4444', bg: '#FEE2E2' },
  };

  const orderCounts = {
    pending: 38,
    'in-progress': 14,
    completed: 152,
    cancelled: 6,
  };

  // Filter orders based on selected tab
  const getFilteredOrders = () => {
    let filtered = [...mockOrders];
    
    switch (selectedTab) {
      case 'product':
        // Sort by product name alphabetically
        filtered.sort((a, b) => a.product.localeCompare(b.product));
        break;
      case 'payment':
        // Group by payment method
        filtered.sort((a, b) => a.paymentMethod.localeCompare(b.paymentMethod));
        break;
      case 'date':
        // Sort by date (newest first)
        filtered.sort((a, b) => b.date.getTime() - a.date.getTime());
        break;
      case 'status':
        // Sort by status
        filtered.sort((a, b) => a.status.localeCompare(b.status));
        break;
    }
    
    return filtered;
  };

  const filteredOrders = getFilteredOrders();

  const renderOrderItem = (item: Order) => {
    const config = statusConfig[item.status];
    
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.orderCard}
        activeOpacity={0.7}
        onPress={() => router.push('/seller/OrderDetail')}
      >
        <View style={styles.orderHeader}>
          <Text style={styles.orderNumber}>{item.orderNumber}</Text>
          <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
            <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
          </View>
        </View>
        <Text style={styles.customerName}>{item.customer}</Text>
        <Text style={styles.productName}>{item.product}</Text>
        {selectedTab === 'payment' && (
          <Text style={styles.paymentMethod}>Payment: {item.paymentMethod}</Text>
        )}
        <View style={styles.orderFooter}>
          <Text style={styles.amount}>${item.amount}</Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#D1D5DB" style={styles.chevron} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Orange background for status bar area */}
      <View style={[styles.statusBarBg, { height: insets.top }]} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="search-outline" size={24} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="options-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Cards */}
        <View style={styles.statusGrid}>
          <View style={styles.statusCard}>
            <View style={styles.statusCardHeader}>
              <Text style={styles.statusLabel}>Pending Orders</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <Text style={styles.statusCount}>{orderCounts.pending}</Text>
            <View style={styles.statusFooter}>
              <View style={[styles.statusDot, { backgroundColor: PRIMARY }]} />
              <Text style={styles.statusSubtext}>Awaiting confirmation</Text>
            </View>
          </View>

          <View style={styles.statusCard}>
            <View style={styles.statusCardHeader}>
              <Text style={styles.statusLabel}>In Progress</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <Text style={styles.statusCount}>{orderCounts['in-progress']}</Text>
            <View style={styles.statusFooter}>
              <View style={[styles.statusDot, { backgroundColor: '#3B82F6' }]} />
              <Text style={styles.statusSubtext}>Being packaged & processed</Text>
            </View>
          </View>

          <View style={styles.statusCard}>
            <View style={styles.statusCardHeader}>
              <Text style={styles.statusLabel}>Completed</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <Text style={styles.statusCount}>{orderCounts.completed}</Text>
            <View style={styles.statusFooter}>
              <View style={[styles.statusDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.statusSubtext}>Delivered successfully</Text>
            </View>
          </View>

          <View style={styles.statusCard}>
            <View style={styles.statusCardHeader}>
              <Text style={styles.statusLabel}>Cancelled</Text>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={20} color="#D1D5DB" />
            </View>
            <Text style={styles.statusCount}>{orderCounts.cancelled}</Text>
            <View style={styles.statusFooter}>
              <View style={[styles.statusDot, { backgroundColor: '#EF4444' }]} />
              <Text style={styles.statusSubtext}>Marked as cancelled</Text>
            </View>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <TouchableOpacity 
            style={[styles.filterTab, selectedTab === 'product' && styles.filterTabActive]}
            onPress={() => setSelectedTab('product')}
          >
            <Text style={[styles.filterTabText, selectedTab === 'product' && styles.filterTabTextActive]}>
              Product
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterTab, selectedTab === 'payment' && styles.filterTabActive]}
            onPress={() => setSelectedTab('payment')}
          >
            <Text style={[styles.filterTabText, selectedTab === 'payment' && styles.filterTabTextActive]}>
              Payment
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterTab, selectedTab === 'date' && styles.filterTabActive]}
            onPress={() => setSelectedTab('date')}
          >
            <Text style={[styles.filterTabText, selectedTab === 'date' && styles.filterTabTextActive]}>
              Date Range
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterTab, selectedTab === 'status' && styles.filterTabActive]}
            onPress={() => setSelectedTab('status')}
          >
            <Text style={[styles.filterTabText, selectedTab === 'status' && styles.filterTabTextActive]}>
              Status
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sort Dropdown */}
        <TouchableOpacity style={styles.sortDropdown}>
          <Text style={styles.sortText}>
            {selectedTab === 'product' && 'Sorted by Product'}
            {selectedTab === 'payment' && 'Sorted by Payment'}
            {selectedTab === 'date' && 'Sorted by Date'}
            {selectedTab === 'status' && 'Sorted by Status'}
          </Text>
          <Ionicons name="chevron-down" size={16} color="#9CA3AF" />
        </TouchableOpacity>

        {/* Orders List */}
        <View style={styles.ordersList}>
          {filteredOrders.map(renderOrderItem)}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.back()}>
          <Ionicons name="grid-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="receipt" size={22} color={PRIMARY} />
          <Text style={[styles.navText, { color: PRIMARY }]}>Orders</Text>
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
}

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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    gap: 12,
  },
  statusCard: {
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
  statusCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  statusCount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  statusFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusSubtext: {
    fontSize: 11,
    color: '#9CA3AF',
    flex: 1,
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterTabActive: {
    backgroundColor: PRIMARY,
  },
  filterTabText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  sortDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 16,
  },
  sortText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  ordersList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  paymentMethod: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  customerName: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  productName: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  time: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  chevron: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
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
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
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
