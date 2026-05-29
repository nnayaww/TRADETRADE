import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const COUPONS = [
  { code: 'SAVE10', discount: '10% off', minOrder: 50, expiry: '2026-12-31', type: 'percent' },
  { code: 'WELCOME20', discount: '20% off', minOrder: 100, expiry: '2026-06-30', type: 'percent' },
  { code: 'FLAT50', discount: 'GH₵50 off', minOrder: 200, expiry: '2026-08-31', type: 'flat' },
  { code: 'FREESHIP', discount: 'Free shipping', minOrder: 30, expiry: '2026-09-30', type: 'shipping' },
  { code: 'FLASH30', discount: '30% off flash items', minOrder: 0, expiry: '2026-05-15', type: 'percent' },
];

export default function Coupons() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState('');
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const handleApply = () => {
    const found = COUPONS.find(c => c.code.toLowerCase() === input.trim().toLowerCase());
    if (found) {
      Alert.alert('Coupon Applied!', `${found.discount} on orders over GH₵${found.minOrder}`);
    } else {
      Alert.alert('Invalid Coupon', 'This coupon code is not valid or has expired.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Coupons</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {/* Manual entry */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Enter coupon code</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="e.g. SAVE10"
              placeholderTextColor="#9CA3AF"
              value={input}
              onChangeText={setInput}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
              <Text style={styles.applyBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Available Coupons</Text>

        {COUPONS.map(c => (
          <View key={c.code} style={styles.couponCard}>
            <View style={styles.couponLeft}>
              <View style={styles.couponIconWrap}>
                <Ionicons
                  name={c.type === 'shipping' ? 'car-outline' : 'pricetag-outline'}
                  size={22} color={PRIMARY}
                />
              </View>
              <View style={styles.couponInfo}>
                <Text style={styles.couponDiscount}>{c.discount}</Text>
                <Text style={styles.couponMin}>Min. order GH₵{c.minOrder}</Text>
                <Text style={styles.couponExpiry}>Expires {c.expiry}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.copyBtn}
              onPress={() => {
                setInput(c.code);
                Alert.alert('Code copied!', `${c.code} is ready to use.`);
              }}
            >
              <Text style={styles.couponCode}>{c.code}</Text>
              <Ionicons name="copy-outline" size={14} color={PRIMARY} />
            </TouchableOpacity>
          </View>
        ))}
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
  inputCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 10 },
  inputRow: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#333',
  },
  applyBtn: { backgroundColor: PRIMARY, borderRadius: 10, paddingHorizontal: 20, justifyContent: 'center' },
  applyBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
  couponCard: {
    backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderLeftWidth: 4, borderLeftColor: PRIMARY,
  },
  couponLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  couponIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#EEEDF8', justifyContent: 'center', alignItems: 'center',
  },
  couponInfo: { flex: 1 },
  couponDiscount: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 2 },
  couponMin: { fontSize: 12, color: '#6B7280', marginBottom: 2 },
  couponExpiry: { fontSize: 11, color: '#9CA3AF' },
  copyBtn: {
    alignItems: 'center', gap: 4,
    backgroundColor: '#EEEDF8', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
  },
  couponCode: { fontSize: 13, fontWeight: '700', color: PRIMARY },
});
