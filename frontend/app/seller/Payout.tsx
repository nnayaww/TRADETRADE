import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const METHODS = [
  { id: 'momo', label: 'Mobile Money', icon: 'phone-portrait-outline' },
  { id: 'bank', label: 'Bank Transfer', icon: 'business-outline' },
];

const HISTORY = [
  { id: '1', amount: 1200, method: 'Mobile Money', date: '2026-03-10', status: 'Completed' },
  { id: '2', amount: 850, method: 'Bank Transfer', date: '2026-02-22', status: 'Completed' },
  { id: '3', amount: 2100, method: 'Mobile Money', date: '2026-01-15', status: 'Completed' },
];

export default function Payout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products } = useSellerProducts();
  const [selectedMethod, setSelectedMethod] = useState('momo');
  const [amount, setAmount] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const earnings = products.reduce((sum, p) => sum + p.price * p.soldCount * 0.85, 0);
  const available = Math.round(earnings * 0.3); // mock available balance

  const handleRequest = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { Alert.alert('Enter a valid amount'); return; }
    if (amt > available) { Alert.alert('Insufficient balance'); return; }
    if (!accountNumber.trim()) { Alert.alert('Enter account number'); return; }
    Alert.alert('Payout Requested', `GH₵${amt} will be sent to your ${selectedMethod === 'momo' ? 'Mobile Money' : 'Bank'} account within 1–3 business days.`);
    setAmount(''); setAccountNumber('');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payout</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {/* Balance card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available for Withdrawal</Text>
          <Text style={styles.balanceAmount}>GH₵{available.toLocaleString()}</Text>
          <Text style={styles.balanceSub}>Total earnings: GH₵{Math.round(earnings).toLocaleString()}</Text>
        </View>

        {/* Method */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Payout Method</Text>
        <View style={styles.methodRow}>
          {METHODS.map(m => (
            <TouchableOpacity key={m.id} style={[styles.methodBtn, { backgroundColor: colors.card, borderColor: colors.border }, selectedMethod === m.id && styles.methodBtnActive]} onPress={() => setSelectedMethod(m.id)}>
              <Ionicons name={m.icon as any} size={22} color={selectedMethod === m.id ? '#FFF' : PRIMARY} />
              <Text style={[styles.methodLabel, selectedMethod === m.id && styles.methodLabelActive]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Account Number</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]} placeholder={selectedMethod === 'momo' ? 'Mobile Money number' : 'Bank account number'} placeholderTextColor={colors.textMuted} value={accountNumber} onChangeText={setAccountNumber} keyboardType="phone-pad" />

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Amount (GH₵)</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]} placeholder="Enter amount" placeholderTextColor={colors.textMuted} value={amount} onChangeText={setAmount} keyboardType="numeric" />

        <TouchableOpacity style={styles.requestBtn} onPress={handleRequest}>
          <Ionicons name="arrow-up-circle-outline" size={20} color="#FFF" />
          <Text style={styles.requestBtnText}>Request Payout</Text>
        </TouchableOpacity>

        {/* History */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Payout History</Text>
        {HISTORY.map(h => (
          <View key={h.id} style={[styles.historyRow, { backgroundColor: colors.card }]}>
            <View style={styles.historyIcon}>
              <Ionicons name="arrow-up" size={16} color="#10B981" />
            </View>
            <View style={styles.historyInfo}>
              <Text style={[styles.historyMethod, { color: colors.text }]}>{h.method}</Text>
              <Text style={[styles.historyDate, { color: colors.textMuted }]}>{h.date}</Text>
            </View>
            <View style={styles.historyRight}>
              <Text style={[styles.historyAmount, { color: colors.text }]}>GH₵{h.amount.toLocaleString()}</Text>
              <Text style={styles.historyStatus}>{h.status}</Text>
            </View>
          </View>
        ))}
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
  balanceCard: { backgroundColor: PRIMARY, borderRadius: 16, padding: 24, marginBottom: 20, alignItems: 'center' },
  balanceLabel: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 8 },
  balanceAmount: { fontSize: 36, fontWeight: '800', color: '#FFF', marginBottom: 6 },
  balanceSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 10, marginTop: 4 },
  methodRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  methodBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF', borderRadius: 12, padding: 14, borderWidth: 2, borderColor: '#E5E7EB' },
  methodBtnActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  methodLabel: { fontSize: 13, fontWeight: '600', color: PRIMARY },
  methodLabelActive: { color: '#FFF' },
  input: { backgroundColor: '#FFF', borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#333', marginBottom: 16 },
  requestBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: PRIMARY, borderRadius: 24, paddingVertical: 16, marginBottom: 24 },
  requestBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  historyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 10, gap: 12 },
  historyIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center' },
  historyInfo: { flex: 1 },
  historyMethod: { fontSize: 14, fontWeight: '500', color: '#1F2937', marginBottom: 2 },
  historyDate: { fontSize: 12, color: '#9CA3AF' },
  historyRight: { alignItems: 'flex-end' },
  historyAmount: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 2 },
  historyStatus: { fontSize: 11, color: '#10B981', fontWeight: '600' },
});
