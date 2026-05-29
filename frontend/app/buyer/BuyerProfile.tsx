import { darkColors, lightColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

export default function BuyerProfile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, toggleTheme } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { user, logout } = useAuth();
  const { orders, balance } = useWallet();
  const { wishlist } = useWishlist();

  const handleLogout = async () => { await logout(); router.replace('/'); };

  const menuSections = [
    {
      title: 'Shopping',
      items: [
        { icon: 'receipt-outline', label: 'My Orders', route: '/buyer/Orders' },
        { icon: 'heart-outline', label: 'Wishlist', route: '/buyer/(tabs)/wishlist' },
        { icon: 'wallet-outline', label: 'Wallet', route: '/buyer/Wallet' },
        { icon: 'pricetag-outline', label: 'My Coupons', route: '/buyer/Coupons' },
        { icon: 'gift-outline', label: 'Refer & Earn', route: '/buyer/Referral' },
        { icon: 'location-outline', label: 'Addresses', route: '/buyer/Addresses' },
        { icon: 'card-outline', label: 'Payment Methods', route: '/buyer/PaymentMethods' },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: 'chatbubble-outline', label: 'Messages', route: '/buyer/Messages' },
        { icon: 'return-down-back-outline', label: 'Returns & Refunds', route: '/buyer/Returns' },
        { icon: 'alert-circle-outline', label: 'Raise a Dispute', route: '/buyer/Dispute' },
        { icon: 'notifications-outline', label: 'Notifications', route: '/buyer/Notifications' },
        { icon: 'help-circle-outline', label: 'Help Center', route: null },
      ],
    },
    {
      title: 'Settings',
      items: [
        { icon: 'person-outline', label: 'Edit Profile', route: null },
        { icon: 'shield-checkmark-outline', label: 'Privacy & Security', route: null },
        { icon: 'information-circle-outline', label: 'About', route: null },
      ],
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: PRIMARY }]}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color={PRIMARY} />
            </View>
            <TouchableOpacity style={styles.cameraBtn}>
              <Ionicons name="camera" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{user?.email?.split('@')[0] ?? 'Guest User'}</Text>
          <Text style={styles.userEmail}>{user?.email ?? 'Sign in to sync your account'}</Text>

          <View style={styles.statsRow}>
            <TouchableOpacity style={styles.statItem} onPress={() => router.push('/buyer/Orders')}>
              <Text style={styles.statValue}>{orders.length}</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </TouchableOpacity>
            <View style={styles.statDivider} />
            <TouchableOpacity style={styles.statItem}>
              <Text style={styles.statValue}>{wishlist.length}</Text>
              <Text style={styles.statLabel}>Wishlist</Text>
            </TouchableOpacity>
            <View style={styles.statDivider} />
            <TouchableOpacity style={styles.statItem} onPress={() => router.push('/buyer/Wallet')}>
              <Text style={styles.statValue}>GH₵{balance.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Balance</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Menu Sections */}
        {menuSections.map((section, si) => (
          <View key={si} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{section.title}</Text>
            <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
              {section.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[styles.menuItem, ii < section.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
                  onPress={() => item.route && router.push(item.route as any)}
                >
                  <View style={[styles.menuIcon, { backgroundColor: '#EEEDF8' }]}>
                    <Ionicons name={item.icon as any} size={18} color={PRIMARY} />
                  </View>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Dark mode toggle */}
        <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
          <View style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: '#EEEDF8' }]}>
              <Ionicons name={isDark ? 'moon' : 'moon-outline'} size={18} color={PRIMARY} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.text }]}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#E0E0E0', true: PRIMARY + '80' }}
              thumbColor={isDark ? PRIMARY : '#FFF'}
            />
          </View>
        </View>

        <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: colors.card }]} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        <Text style={[styles.version, { color: colors.textMuted }]}>Version 1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  content: { gap: 16, padding: 16 },
  profileCard: { borderRadius: 20, padding: 24, alignItems: 'center' },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  cameraBtn: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
  userName: { fontSize: 20, fontWeight: '700', color: '#FFF', marginBottom: 4 },
  userEmail: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 20 },
  statsRow: { flexDirection: 'row', width: '100%', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 16 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '700', color: '#FFF', marginBottom: 2 },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  section: { gap: 8 },
  sectionTitle: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 4 },
  menuCard: { borderRadius: 16, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  menuIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, paddingVertical: 16 },
  logoutText: { fontSize: 15, fontWeight: '600', color: '#EF4444' },
  version: { textAlign: 'center', fontSize: 12 },
});
