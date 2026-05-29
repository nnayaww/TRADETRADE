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

type NotificationType = 'order' | 'review' | 'payment' | 'system';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'order',
    title: 'New Order Received',
    message: 'You have received a new order #ORD-87321 for Smartwatch X1',
    time: '5 minutes ago',
    read: false,
  },
  {
    id: '2',
    type: 'review',
    title: 'New Review',
    message: 'Sarah Johnson left a 5-star review on Wireless Earbuds Pro',
    time: '1 hour ago',
    read: false,
  },
  {
    id: '3',
    type: 'payment',
    title: 'Payment Received',
    message: 'Payment of $299 has been credited to your wallet',
    time: '3 hours ago',
    read: false,
  },
  {
    id: '4',
    type: 'order',
    title: 'Order Shipped',
    message: 'Order #ORD-87320 has been marked as shipped',
    time: '5 hours ago',
    read: true,
  },
  {
    id: '5',
    type: 'system',
    title: 'System Update',
    message: 'New features available! Check out the latest updates',
    time: '1 day ago',
    read: true,
  },
  {
    id: '6',
    type: 'order',
    title: 'Order Delivered',
    message: 'Order #ORD-87319 has been successfully delivered',
    time: '2 days ago',
    read: true,
  },
  {
    id: '7',
    type: 'payment',
    title: 'Payout Processed',
    message: 'Your weekly payout of $1,250 has been processed',
    time: '3 days ago',
    read: true,
  },
  {
    id: '8',
    type: 'review',
    title: 'Review Response',
    message: 'Michael Chen replied to your response on Fitness Tracker',
    time: '4 days ago',
    read: true,
  },
];

export default function Notifications() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState<'all' | NotificationType>('all');

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'order':
        return { name: 'cube', color: '#3B82F6', bg: '#EFF6FF' };
      case 'review':
        return { name: 'star', color: '#FFC107', bg: '#FFFBEB' };
      case 'payment':
        return { name: 'wallet', color: '#10B981', bg: '#ECFDF5' };
      case 'system':
        return { name: 'information-circle', color: '#6B7280', bg: '#F3F4F6' };
      default:
        return { name: 'notifications', color: PRIMARY, bg: '#EEEDF8' };
    }
  };

  return (
    <View style={styles.container}>
      {/* Orange background for status bar area */}
      <View style={[styles.statusBarBg, { height: insets.top }]} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity style={styles.markAllBtn} onPress={markAllAsRead}>
          <Ionicons name="checkmark-done" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          <TouchableOpacity
            style={[styles.filterBtn, filter === 'all' && styles.filterBtnActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterBtnText, filter === 'all' && styles.filterBtnTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterBtn, filter === 'order' && styles.filterBtnActive]}
            onPress={() => setFilter('order')}
          >
            <Ionicons 
              name="cube" 
              size={14} 
              color={filter === 'order' ? '#FFF' : '#3B82F6'} 
            />
            <Text style={[styles.filterBtnText, filter === 'order' && styles.filterBtnTextActive]}>
              Orders
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterBtn, filter === 'review' && styles.filterBtnActive]}
            onPress={() => setFilter('review')}
          >
            <Ionicons 
              name="star" 
              size={14} 
              color={filter === 'review' ? '#FFF' : '#FFC107'} 
            />
            <Text style={[styles.filterBtnText, filter === 'review' && styles.filterBtnTextActive]}>
              Reviews
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterBtn, filter === 'payment' && styles.filterBtnActive]}
            onPress={() => setFilter('payment')}
          >
            <Ionicons 
              name="wallet" 
              size={14} 
              color={filter === 'payment' ? '#FFF' : '#10B981'} 
            />
            <Text style={[styles.filterBtnText, filter === 'payment' && styles.filterBtnTextActive]}>
              Payments
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterBtn, filter === 'system' && styles.filterBtnActive]}
            onPress={() => setFilter('system')}
          >
            <Ionicons 
              name="information-circle" 
              size={14} 
              color={filter === 'system' ? '#FFF' : '#6B7280'} 
            />
            <Text style={[styles.filterBtnText, filter === 'system' && styles.filterBtnTextActive]}>
              System
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>No notifications</Text>
            <Text style={styles.emptySubtext}>You're all caught up!</Text>
          </View>
        ) : (
          filteredNotifications.map((notification) => {
            const iconConfig = getNotificationIcon(notification.type);
            return (
              <TouchableOpacity
                key={notification.id}
                style={[
                  styles.notificationCard,
                  !notification.read && styles.notificationCardUnread,
                ]}
                onPress={() => markAsRead(notification.id)}
              >
                <View style={[styles.iconWrapper, { backgroundColor: iconConfig.bg }]}>
                  <Ionicons 
                    name={iconConfig.name as any} 
                    size={24} 
                    color={iconConfig.color} 
                  />
                </View>
                <View style={styles.notificationContent}>
                  <View style={styles.notificationHeader}>
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    {!notification.read && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.notificationMessage}>{notification.message}</Text>
                  <Text style={styles.notificationTime}>{notification.time}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/Dashboard')}>
          <Ionicons name="grid-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/Orders')}>
          <Ionicons name="receipt-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItemCenter} onPress={() => router.push('/seller/AddProduct')}>
          <View style={styles.addButton}>
            <Ionicons name="add" size={28} color="#FFF" />
          </View>
          <Text style={styles.navTextCenter}>Add New</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: PRIMARY,
    borderBottomWidth: 1,
    borderBottomColor: PRIMARY,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
  },
  badge: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: PRIMARY,
  },
  markAllBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  filterScroll: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  filterBtnActive: {
    backgroundColor: PRIMARY,
  },
  filterBtnText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterBtnTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  notificationCardUnread: {
    backgroundColor: '#EEEDF8',
    borderLeftWidth: 3,
    borderLeftColor: PRIMARY,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PRIMARY,
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 6,
  },
  notificationTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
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
