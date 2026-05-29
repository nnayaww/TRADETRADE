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

interface Address {
  id: string;
  label: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  region: string;
  isDefault: boolean;
}

const INITIAL: Address[] = [
  { id: '1', label: 'Home', name: 'Kwame Mensah', phone: '0244123456', street: '12 Accra Road', city: 'Accra', region: 'Greater Accra', isDefault: true },
  { id: '2', label: 'Work', name: 'Kwame Mensah', phone: '0244123456', street: '5 Liberation Ave', city: 'Kumasi', region: 'Ashanti', isDefault: false },
];

const EMPTY_FORM = { label: 'Home', name: '', phone: '', street: '', city: '', region: '' };

export default function Addresses() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const [addresses, setAddresses] = useState<Address[]>(INITIAL);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (a: Address) => { setEditing(a); setForm({ label: a.label, name: a.name, phone: a.phone, street: a.street, city: a.city, region: a.region }); setShowModal(true); };

  const save = () => {
    if (!form.name.trim() || !form.street.trim() || !form.city.trim()) {
      Alert.alert('Missing fields', 'Please fill in name, street, and city.');
      return;
    }
    if (editing) {
      setAddresses(prev => prev.map(a => a.id === editing.id ? { ...a, ...form } : a));
    } else {
      setAddresses(prev => [...prev, { id: Date.now().toString(), ...form, isDefault: prev.length === 0 }]);
    }
    setShowModal(false);
  };

  const remove = (id: string) => {
    Alert.alert('Delete Address', 'Remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setAddresses(prev => prev.filter(a => a.id !== id)) },
    ]);
  };

  const setDefault = (id: string) =>
    setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Addresses</Text>
        <TouchableOpacity onPress={openAdd} style={styles.addBtn}>
          <Ionicons name="add" size={26} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        {addresses.map(a => (
          <View key={a.id} style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={styles.cardTop}>
              <View style={[styles.labelBadge, { backgroundColor: '#EEEDF8' }]}>
                <Ionicons name={a.label === 'Home' ? 'home-outline' : 'briefcase-outline'} size={14} color={PRIMARY} />
                <Text style={styles.labelText}>{a.label}</Text>
              </View>
              {a.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultText}>Default</Text>
                </View>
              )}
            </View>
            <Text style={[styles.addrName, { color: colors.text }]}>{a.name}</Text>
            <Text style={[styles.addrLine, { color: colors.textSecondary }]}>{a.street}</Text>
            <Text style={[styles.addrLine, { color: colors.textSecondary }]}>{a.city}, {a.region}</Text>
            <Text style={[styles.addrLine, { color: colors.textSecondary }]}>{a.phone}</Text>
            <View style={styles.cardActions}>
              {!a.isDefault && (
                <TouchableOpacity style={styles.actionBtn} onPress={() => setDefault(a.id)}>
                  <Text style={[styles.actionText, { color: PRIMARY }]}>Set Default</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(a)}>
                <Ionicons name="pencil-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.actionText, { color: colors.textSecondary }]}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => remove(a.id)}>
                <Ionicons name="trash-outline" size={16} color="#EF4444" />
                <Text style={[styles.actionText, { color: '#EF4444' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <TouchableOpacity style={[styles.addCard, { borderColor: PRIMARY }]} onPress={openAdd}>
          <Ionicons name="add-circle-outline" size={24} color={PRIMARY} />
          <Text style={[styles.addCardText, { color: PRIMARY }]}>Add New Address</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{editing ? 'Edit Address' : 'New Address'}</Text>
            <TouchableOpacity onPress={save}>
              <Text style={[styles.saveText, { color: PRIMARY }]}>Save</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <View style={styles.labelRow}>
              {['Home', 'Work', 'Other'].map(l => (
                <TouchableOpacity key={l} style={[styles.labelChip, form.label === l && { backgroundColor: PRIMARY }]} onPress={() => setForm(f => ({ ...f, label: l }))}>
                  <Text style={[styles.labelChipText, form.label === l && { color: '#FFF' }]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {[
              { key: 'name', label: 'Full Name', placeholder: 'Recipient name' },
              { key: 'phone', label: 'Phone', placeholder: '024XXXXXXX', keyboard: 'phone-pad' },
              { key: 'street', label: 'Street Address', placeholder: 'House no. & street' },
              { key: 'city', label: 'City', placeholder: 'City' },
              { key: 'region', label: 'Region', placeholder: 'Region' },
            ].map(field => (
              <View key={field.key} style={styles.fieldWrap}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{field.label}</Text>
                <TextInput
                  style={[styles.fieldInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                  placeholder={field.placeholder}
                  placeholderTextColor={colors.textMuted}
                  value={(form as any)[field.key]}
                  onChangeText={v => setForm(f => ({ ...f, [field.key]: v }))}
                  keyboardType={(field as any).keyboard ?? 'default'}
                />
              </View>
            ))}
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
  card: { borderRadius: 16, padding: 16, gap: 4 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  labelBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  labelText: { fontSize: 12, fontWeight: '600', color: PRIMARY },
  defaultBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  defaultText: { fontSize: 12, fontWeight: '600', color: '#10B981' },
  addrName: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  addrLine: { fontSize: 13, lineHeight: 20 },
  cardActions: { flexDirection: 'row', gap: 16, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 13, fontWeight: '500' },
  addCard: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  addCardText: { fontSize: 15, fontWeight: '600' },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  saveText: { fontSize: 16, fontWeight: '700' },
  modalContent: { padding: 16, gap: 16 },
  labelRow: { flexDirection: 'row', gap: 10 },
  labelChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F4F6F8' },
  labelChipText: { fontSize: 14, fontWeight: '500', color: '#637381' },
  fieldWrap: { gap: 6 },
  fieldLabel: { fontSize: 13, fontWeight: '500' },
  fieldInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
});
