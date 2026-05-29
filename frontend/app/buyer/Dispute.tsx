import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const REASONS = [
  'Item not received',
  'Item not as described',
  'Wrong item sent',
  'Item arrived damaged',
  'Seller not responding',
  'Other',
];

export default function Dispute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const [selectedReason, setSelectedReason] = useState('');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const handleSubmit = () => {
    if (!selectedReason) {
      Alert.alert('Select a reason', 'Please choose a reason for your dispute.');
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Dispute</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.successWrap}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={72} color="#10B981" />
          </View>
          <Text style={styles.successTitle}>Dispute Submitted</Text>
          <Text style={styles.successBody}>
            Your dispute has been received. Our team will review it within 24–48 hours and contact you via notifications.
          </Text>
          <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()}>
            <Text style={styles.doneBtnText}>Back to Orders</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Raise a Dispute</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {orderId && (
          <View style={styles.orderRef}>
            <Ionicons name="receipt-outline" size={16} color={PRIMARY} />
            <Text style={styles.orderRefText}>Order #{orderId.slice(-8).toUpperCase()}</Text>
          </View>
        )}

        <Text style={styles.sectionLabel}>Reason for dispute</Text>
        {REASONS.map(r => (
          <TouchableOpacity
            key={r}
            style={[styles.reasonRow, selectedReason === r && styles.reasonRowActive]}
            onPress={() => setSelectedReason(r)}
          >
            <Text style={[styles.reasonText, selectedReason === r && styles.reasonTextActive]}>{r}</Text>
            {selectedReason === r && <Ionicons name="checkmark-circle" size={20} color={PRIMARY} />}
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionLabel}>Additional details</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Describe the issue in detail..."
          placeholderTextColor="#9CA3AF"
          value={details}
          onChangeText={setDetails}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={16} color={PRIMARY} />
          <Text style={styles.infoText}>
            Disputes are reviewed within 24–48 hours. Keep your order details handy.
          </Text>
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Submit Dispute</Text>
        </TouchableOpacity>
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
  orderRef: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#EEEDF8', borderRadius: 8, padding: 12, marginBottom: 20 },
  orderRefText: { fontSize: 14, color: PRIMARY, fontWeight: '600' },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 10, marginTop: 4 },
  reasonRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFF', borderRadius: 10, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  reasonRowActive: { borderColor: PRIMARY, backgroundColor: '#EEEDF8' },
  reasonText: { fontSize: 14, color: '#374151' },
  reasonTextActive: { color: PRIMARY, fontWeight: '600' },
  textArea: {
    backgroundColor: '#FFF', borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB',
    padding: 14, fontSize: 14, color: '#333', minHeight: 120, marginBottom: 16,
  },
  infoBox: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: '#EEEDF8', borderRadius: 10, padding: 12, marginBottom: 20,
  },
  infoText: { flex: 1, fontSize: 13, color: '#5C6AC4', lineHeight: 18 },
  submitBtn: { backgroundColor: PRIMARY, borderRadius: 24, paddingVertical: 16, alignItems: 'center' },
  submitBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  successWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  successIcon: { marginBottom: 20 },
  successTitle: { fontSize: 22, fontWeight: '800', color: '#1F2937', marginBottom: 12 },
  successBody: { fontSize: 15, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  doneBtn: { backgroundColor: PRIMARY, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 40 },
  doneBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
