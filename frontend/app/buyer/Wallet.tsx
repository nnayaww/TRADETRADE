import { darkColors, lightColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

export default function Wallet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { balance, transactions, orders, topUp } = useWallet();
  const { logout } = useAuth();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const handleTopUp = () => {
    Alert.alert('Top up', 'Choose amount', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'GH₵100', onPress: () => topUp(100) },
      { text: 'GH₵500', onPress: () => topUp(500) },
      { text: 'GH₵1000', onPress: () => topUp(1000) },
    ]);
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Ionicons name="wallet-outline" size={24} color="rgba(255,255,255,0.9)" />
            <Text style={styles.balanceLabel}>Available Balance</Text>
          </View>
          <Text style={styles.balanceAmount}>GH₵{balance.toFixed(2)}</Text>
          <View style={styles.balanceActions}>
            <TouchableOpacity style={styles.balanceBtn} onPress={handleTopUp}>
              <Ionicons name="add-circle-outline" size={20} color="#FFF" />
              <Text style={styles.balanceBtnText}>Top Up</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.balanceBtn} onPress={() => router.push('/buyer/Orders')}>
              <Ionicons name="list-outline" size={20} color="#FFF" />
              <Text style={styles.balanceBtnText}>Orders</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.statsRow, { backgroundColor: colors.card }]}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: colors.text }]}>GH₵0</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Pending</Text>
          </View>
          <TouchableOpacity style={styles.statBox} onPress={() => router.push('/buyer/Orders')}>
            <Text style={[styles.statValue, { color: colors.text }]}>{orders.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Orders</Text>
          </TouchableOpacity>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: colors.text }]}>0</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Coupons</Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.orangeBar} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Transactions</Text>
          </View>
          {transactions.length === 0 ? (
            <Text style={[styles.emptyTx, { color: colors.textMuted }]}>No transactions yet</Text>
          ) : (
            transactions.slice(0, 20).map((tx) => (
              <View key={tx.id} style={[styles.txRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.txIconWrap, tx.type === 'payment' ? styles.txOut : styles.txIn]}>
                  <Ionicons name={tx.type === 'payment' ? 'arrow-down' : 'arrow-up'} size={18} color="#FFF" />
                </View>
                <View style={styles.txInfo}>
                  <Text style={[styles.txDesc, { color: colors.text }]}>{tx.description}</Text>
                  <Text style={[styles.txDate, { color: colors.textMuted }]}>{formatDate(tx.createdAt)}</Text>
                </View>
                <Text style={[styles.txAmount, tx.type === 'payment' ? styles.txAmountOut : styles.txAmountIn]}>
                  {tx.type === 'payment' ? '-' : '+'}GH₵{tx.amount.toFixed(2)}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.logoutBtn, { borderTopColor: colors.border }]}
        onPress={() => logout().then(() => router.replace('/'))}
      >
        <Text style={[styles.logoutText, { color: colors.textMuted }]}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  logoutBtn: { padding: 16, alignItems: 'center', borderTopWidth: 1 },
  logoutText: { fontSize: 15 },
  scroll: { flex: 1 },
  scrollContent: { padding: 12, paddingBottom: 48 },
  balanceCard: { backgroundColor: PRIMARY, borderRadius: 12, padding: 20, marginBottom: 12 },
  balanceHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  balanceLabel: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  balanceAmount: { fontSize: 32, fontWeight: '800', color: '#FFF', marginBottom: 16 },
  balanceActions: { flexDirection: 'row' },
  balanceBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  balanceBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600', marginLeft: 6 },
  statsRow: { flexDirection: 'row', borderRadius: 8, padding: 16, marginBottom: 12 },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  statLabel: { fontSize: 12 },
  section: { borderRadius: 8, padding: 16 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  orangeBar: { width: 4, height: 18, backgroundColor: PRIMARY, borderRadius: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  txIconWrap: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  txIn: { backgroundColor: '#52C41A' },
  txOut: { backgroundColor: '#999' },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 14 },
  emptyTx: { fontSize: 14, paddingVertical: 16 },
  txDate: { fontSize: 12, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '700' },
  txAmountIn: { color: '#52C41A' },
  txAmountOut: { color: '#EF4444' },
});
