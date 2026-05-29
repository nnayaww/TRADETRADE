import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  expiry: string;
  active: boolean;
}

const INITIAL: Coupon[] = [
  { id: '1', code: 'SHOP10', type: 'percent', value: 10, minOrder: 50, expiry: '2026-12-31', active: true },
  { id: '2', code: 'FLAT20', type: 'flat', value: 20, minOrder: 100, expiry: '2026-09-30', active: true },
];

export default function Discounts() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL);
  const [showForm, setShowForm] = useState(false);
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'flat'>('percent');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [expiry, setExpiry] = useState('');

  const handleCreate = () => {
    if (!code.trim() || !value || !expiry) {
      Alert.alert('Fill all fields');
      return;
    }
    const newCoupon: Coupon = {
      id: Date.now().toString(),
      code: code.toUpperCase(),
      type,
      value: parseFloat(value),
      minOrder: parseFloat(minOrder) || 0,
      expiry,
      active: true,
    };
    setCoupons(c => [newCoupon, ...c]);
    setShowForm(false);
    setCode(''); setValue(''); setMinOrder(''); setExpiry('');
  };

  const toggleActive = (id: string) => {
    setCoupons(c => c.map(x => x.id === id ? { ...x, active: !x.active } : x));
  };

  const deleteCoupon = (id: string) => {
    Alert.alert('Delete coupon?', '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setCoupons(c => c.filter(x => x.id !== id)) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Discounts & Coupons</Text>
        <TouchableOpacity onPress={() => setShowForm(!showForm)}>
          <Ionicons name={showForm ? 'close' : 'add'} size={26} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {showForm && (
          <View style={[styles.formCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>Create Coupon</Text>
            <TextInput style={styles.input} placeholder="Coupon code (e.g. SAVE15)" placeholderTextColor="#9CA3AF" value={code} onChangeText={setCode} autoCapitalize="characters" />
            <View style={styles.typeRow}>
              {(['percent', 'flat'] as const).map(t => (
                <TouchableOpacity key={t} style={[styles.typeBtn, type === t && styles.typeBtnActive]} onPress={() => setType(t)}>
                  <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>
                    {t === 'percent' ? '% Off' : 'GH₵ Off'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} placeholder={type === 'percent' ? 'Discount % (e.g. 15)' : 'Amount off (e.g. 20)'} placeholderTextColor="#9CA3AF" value={value} onChangeText={setValue} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Min order amount (GH₵)" placeholderTextColor="#9CA3AF" value={minOrder} onChangeText={setMinOrder} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Expiry date (YYYY-MM-DD)" placeholderTextColor="#9CA3AF" value={expiry} onChangeText={setExpiry} />
            <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
              <Text style={styles.createBtnText}>Create Coupon</Text>
            </TouchableOpacity>
          </View>
        )}

        {coupons.map(c => (
          <View key={c.id} style={[styles.couponCard, !c.active && styles.couponInactive]}>
            <View style={styles.couponLeft}>
              <Text style={styles.couponCode}>{c.code}</Text>
              <Text style={styles.couponDetail}>
                {c.type === 'percent' ? `${c.value}% off` : `GH₵${c.value} off`} · Min GH₵{c.minOrder}
              </Text>
              <Text style={styles.couponExpiry}>Expires {c.expiry}</Text>
            </View>
            <View style={styles.couponActions}>
              <TouchableOpacity style={[styles.toggleBtn, c.active && styles.toggleBtnActive]} onPress={() => toggleActive(c.id)}>
                <Text style={[styles.toggleBtnText, c.active && styles.toggleBtnTextActive]}>
                  {c.active ? 'Active' : 'Off'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteCoupon(c.id)} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
              </TouchableOpacity>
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
  formCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16, gap: 10 },
  formTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#333' },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#F3F4F6', alignItems: 'center' },
  typeBtnActive: { backgroundColor: PRIMARY },
  typeBtnText: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
  typeBtnTextActive: { color: '#FFF', fontWeight: '700' },
  createBtn: { backgroundColor: PRIMARY, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  createBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  couponCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderLeftWidth: 4, borderLeftColor: PRIMARY },
  couponInactive: { opacity: 0.5 },
  couponLeft: { flex: 1 },
  couponCode: { fontSize: 16, fontWeight: '800', color: PRIMARY, marginBottom: 4 },
  couponDetail: { fontSize: 13, color: '#374151', marginBottom: 2 },
  couponExpiry: { fontSize: 11, color: '#9CA3AF' },
  couponActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F3F4F6' },
  toggleBtnActive: { backgroundColor: '#D1FAE5' },
  toggleBtnText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  toggleBtnTextActive: { color: '#059669' },
  deleteBtn: { padding: 4 },
});
