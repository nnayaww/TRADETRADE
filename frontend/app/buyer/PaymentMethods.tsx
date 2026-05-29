import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert, Modal, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

type MethodType = 'card' | 'momo' | 'bank';

interface PaymentMethod {
  id: string;
  type: MethodType;
  label: string;
  detail: string;
  isDefault: boolean;
}

const INITIAL: PaymentMethod[] = [
  { id: '1', type: 'momo', label: 'MTN Mobile Money', detail: '024 *** 3456', isDefault: true },
  { id: '2', type: 'card', label: 'Visa Card', detail: '**** **** **** 4242', isDefault: false },
];

const TYPE_ICONS: Record<MethodType, string> = { card: 'card-outline', momo: 'phone-portrait-outline', bank: 'business-outline' };
const TYPE_COLORS: Record<MethodType, string> = { card: '#5C6AC4', momo: '#F59E0B', bank: '#10B981' };

export default function PaymentMethods() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const [methods, setMethods] = useState<PaymentMethod[]>(INITIAL);
  const [showModal, setShowModal] = useState(false);
  const [selectedType, setSelectedType] = useState<MethodType>('momo');
  const [form, setForm] = useState({ label: '', detail: '' });

  const openAdd = () => { setForm({ label: '', detail: '' }); setSelectedType('momo'); setShowModal(true); };

  const save = () => {
    if (!form.label.trim() || !form.detail.trim()) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    setMethods(prev => [...prev, { id: Date.now().toString(), type: selectedType, label: form.label, detail: form.detail, isDefault: prev.length === 0 }]);
    setShowModal(false);
  };

  const remove = (id: string) => {
    Alert.alert('Remove', 'Remove this payment method?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => setMethods(prev => prev.filter(m => m.id !== id)) },
    ]);
  };

  const setDefault = (id: string) =>
    setMethods(prev => prev.map(m => ({ ...m, isDefault: m.id === id })));

  const TYPE_LABELS: Record<MethodType, { name: string; placeholder: string }> = {
    momo: { name: 'Mobile Money', placeholder: '024XXXXXXX' },
    card: { name: 'Card Number', placeholder: '**** **** **** ****' },
    bank: { name: 'Account Number', placeholder: 'Bank account number' },
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <TouchableOpacity onPress={openAdd} style={styles.addBtn}>
          <Ionicons name="add" size={26} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Saved Methods</Text>

        {methods.map(m => (
          <View key={m.id} style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={[styles.iconWrap, { backgroundColor: TYPE_COLORS[m.type] + '20' }]}>
              <Ionicons name={TYPE_ICONS[m.type] as any} size={24} color={TYPE_COLORS[m.type]} />
            </View>
            <View style={styles.cardInfo}>
              <View style={styles.cardTopRow}>
                <Text style={[styles.cardLabel, { color: colors.text }]}>{m.label}</Text>
                {m.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultText}>Default</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.cardDetail, { color: colors.textSecondary }]}>{m.detail}</Text>
            </View>
            <View style={styles.cardActions}>
              {!m.isDefault && (
                <TouchableOpacity onPress={() => setDefault(m.id)}>
                  <Ionicons name="checkmark-circle-outline" size={22} color={PRIMARY} />
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => remove(m.id)}>
                <Ionicons name="trash-outline" size={22} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <TouchableOpacity style={[styles.addCard, { borderColor: PRIMARY }]} onPress={openAdd}>
          <Ionicons name="add-circle-outline" size={24} color={PRIMARY} />
          <Text style={[styles.addCardText, { color: PRIMARY }]}>Add Payment Method</Text>
        </TouchableOpacity>

        <View style={[styles.secureNote, { backgroundColor: colors.card }]}>
          <Ionicons name="shield-checkmark-outline" size={20} color="#10B981" />
          <Text style={[styles.secureText, { color: colors.textSecondary }]}>Your payment info is encrypted and secure.</Text>
        </View>
      </ScrollView>

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Payment Method</Text>
            <TouchableOpacity onPress={save}>
              <Text style={[styles.saveText, { color: PRIMARY }]}>Save</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Type</Text>
            <View style={styles.typeRow}>
              {(['momo', 'card', 'bank'] as MethodType[]).map(t => (
                <TouchableOpacity key={t} style={[styles.typeChip, selectedType === t && { backgroundColor: PRIMARY }]} onPress={() => setSelectedType(t)}>
                  <Ionicons name={TYPE_ICONS[t] as any} size={18} color={selectedType === t ? '#FFF' : colors.textSecondary} />
                  <Text style={[styles.typeChipText, selectedType === t && { color: '#FFF' }]}>
                    {t === 'momo' ? 'MoMo' : t === 'card' ? 'Card' : 'Bank'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.fieldWrap}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Provider / Bank Name</Text>
              <TextInput
                style={[styles.fieldInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                placeholder="e.g. MTN, Vodafone, Visa"
                placeholderTextColor={colors.textMuted}
                value={form.label}
                onChangeText={v => setForm(f => ({ ...f, label: v }))}
              />
            </View>
            <View style={styles.fieldWrap}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{TYPE_LABELS[selectedType].name}</Text>
              <TextInput
                style={[styles.fieldInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                placeholder={TYPE_LABELS[selectedType].placeholder}
                placeholderTextColor={colors.textMuted}
                value={form.detail}
                onChangeText={v => setForm(f => ({ ...f, detail: v }))}
                keyboardType="numeric"
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  addBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, gap: 12 },
  sectionLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, gap: 14 },
  iconWrap: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  cardLabel: { fontSize: 15, fontWeight: '600' },
  defaultBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  defaultText: { fontSize: 11, fontWeight: '600', color: '#10B981' },
  cardDetail: { fontSize: 13 },
  cardActions: { flexDirection: 'row', gap: 12 },
  addCard: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  addCardText: { fontSize: 15, fontWeight: '600' },
  secureNote: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, padding: 14 },
  secureText: { flex: 1, fontSize: 13, lineHeight: 18 },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  saveText: { fontSize: 16, fontWeight: '700' },
  modalContent: { padding: 16, gap: 16 },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  typeChip: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, backgroundColor: '#F4F6F8' },
  typeChipText: { fontSize: 13, fontWeight: '600', color: '#637381' },
  fieldWrap: { gap: 6 },
  fieldLabel: { fontSize: 13, fontWeight: '500' },
  fieldInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
});
