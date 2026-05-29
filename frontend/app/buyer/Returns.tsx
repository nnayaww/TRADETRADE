import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert, Image, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const REASONS = [
  'Item not as described',
  'Wrong item received',
  'Damaged / defective',
  'Item not received',
  'Changed my mind',
  'Other',
];

type Step = 'select_order' | 'select_items' | 'reason' | 'submitted';

export default function Returns() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { orders } = useWallet();

  const [step, setStep] = useState<Step>('select_order');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');

  const deliveredOrders = orders.filter(o => o.status === 'delivered');
  const selectedOrder = orders.find(o => o.id === selectedOrderId);

  const toggleItem = (id: string) =>
    setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const submit = () => {
    if (!reason) { Alert.alert('Select a reason', 'Please choose a return reason.'); return; }
    setStep('submitted');
  };

  if (step === 'submitted') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Returns & Refunds</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.successWrap}>
          <View style={[styles.successIcon, { backgroundColor: '#ECFDF5' }]}>
            <Ionicons name="checkmark-circle" size={64} color="#10B981" />
          </View>
          <Text style={[styles.successTitle, { color: colors.text }]}>Request Submitted</Text>
          <Text style={[styles.successSub, { color: colors.textSecondary }]}>
            Your return request has been submitted. We'll review it within 1-3 business days and notify you.
          </Text>
          <View style={[styles.refIdCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.refIdLabel, { color: colors.textMuted }]}>Reference ID</Text>
            <Text style={[styles.refId, { color: colors.text }]}>RET-{Date.now().toString().slice(-8)}</Text>
          </View>
          <TouchableOpacity style={[styles.doneBtn, { backgroundColor: PRIMARY }]} onPress={() => router.back()}>
            <Text style={styles.doneBtnText}>Back to Orders</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step === 'select_order' ? router.back() : setStep(step === 'reason' ? 'select_items' : 'select_order')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Returns & Refunds</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress */}
      <View style={[styles.progressBar, { backgroundColor: colors.card }]}>
        {(['select_order', 'select_items', 'reason'] as Step[]).map((s, i) => (
          <View key={s} style={styles.progressStep}>
            <View style={[styles.progressDot, { backgroundColor: step === s || (i < ['select_order','select_items','reason'].indexOf(step)) ? PRIMARY : colors.border }]}>
              <Text style={styles.progressDotText}>{i + 1}</Text>
            </View>
            <Text style={[styles.progressLabel, { color: step === s ? PRIMARY : colors.textMuted }]}>
              {s === 'select_order' ? 'Order' : s === 'select_items' ? 'Items' : 'Reason'}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}>
        {step === 'select_order' && (
          <>
            <Text style={[styles.stepTitle, { color: colors.text }]}>Select an Order</Text>
            {deliveredOrders.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="cube-outline" size={48} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No delivered orders to return</Text>
              </View>
            ) : deliveredOrders.map(o => (
              <TouchableOpacity
                key={o.id}
                style={[styles.orderCard, { backgroundColor: colors.card, borderColor: selectedOrderId === o.id ? PRIMARY : 'transparent', borderWidth: 2 }]}
                onPress={() => setSelectedOrderId(o.id)}
              >
                <View style={styles.orderCardTop}>
                  <Text style={[styles.orderId, { color: colors.text }]}>#{o.id.slice(-8).toUpperCase()}</Text>
                  <View style={[styles.deliveredBadge]}>
                    <Text style={styles.deliveredText}>Delivered</Text>
                  </View>
                </View>
                <Text style={[styles.orderItems, { color: colors.textSecondary }]} numberOfLines={1}>
                  {o.items.map(i => i.productName).join(', ')}
                </Text>
                <Text style={[styles.orderTotal, { color: PRIMARY }]}>GH₵{o.total.toFixed(2)}</Text>
                {selectedOrderId === o.id && (
                  <View style={styles.selectedCheck}>
                    <Ionicons name="checkmark-circle" size={22} color={PRIMARY} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </>
        )}

        {step === 'select_items' && selectedOrder && (
          <>
            <Text style={[styles.stepTitle, { color: colors.text }]}>Select Items to Return</Text>
            {selectedOrder.items.map(item => (
              <TouchableOpacity
                key={item.productId}
                style={[styles.itemCard, { backgroundColor: colors.card, borderColor: selectedItems.includes(item.productId) ? PRIMARY : 'transparent', borderWidth: 2 }]}
                onPress={() => toggleItem(item.productId)}
              >
                <Image source={{ uri: item.image }} style={styles.itemImage} />
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={2}>{item.productName}</Text>
                  <Text style={[styles.itemQty, { color: colors.textMuted }]}>Qty: {item.quantity}</Text>
                  <Text style={[styles.itemPrice, { color: PRIMARY }]}>GH₵{(item.price * item.quantity).toFixed(2)}</Text>
                </View>
                <View style={[styles.checkbox, { borderColor: selectedItems.includes(item.productId) ? PRIMARY : colors.border, backgroundColor: selectedItems.includes(item.productId) ? PRIMARY : 'transparent' }]}>
                  {selectedItems.includes(item.productId) && <Ionicons name="checkmark" size={14} color="#FFF" />}
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {step === 'reason' && (
          <>
            <Text style={[styles.stepTitle, { color: colors.text }]}>Reason for Return</Text>
            {REASONS.map(r => (
              <TouchableOpacity
                key={r}
                style={[styles.reasonRow, { backgroundColor: colors.card, borderColor: reason === r ? PRIMARY : 'transparent', borderWidth: 2 }]}
                onPress={() => setReason(r)}
              >
                <Text style={[styles.reasonText, { color: colors.text }]}>{r}</Text>
                {reason === r && <Ionicons name="checkmark-circle" size={20} color={PRIMARY} />}
              </TouchableOpacity>
            ))}
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Additional Details (optional)</Text>
            <TextInput
              style={[styles.detailsInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Describe the issue..."
              placeholderTextColor={colors.textMuted}
              value={details}
              onChangeText={setDetails}
              multiline
              numberOfLines={4}
            />
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: PRIMARY, opacity: (step === 'select_order' && !selectedOrderId) || (step === 'select_items' && selectedItems.length === 0) ? 0.5 : 1 }]}
          onPress={() => {
            if (step === 'select_order' && selectedOrderId) setStep('select_items');
            else if (step === 'select_items' && selectedItems.length > 0) setStep('reason');
            else if (step === 'reason') submit();
          }}
          disabled={(step === 'select_order' && !selectedOrderId) || (step === 'select_items' && selectedItems.length === 0)}
        >
          <Text style={styles.nextBtnText}>{step === 'reason' ? 'Submit Request' : 'Continue'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBg: {},
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: PRIMARY },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  progressBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 16 },
  progressStep: { alignItems: 'center', gap: 4 },
  progressDot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  progressDotText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  progressLabel: { fontSize: 11, fontWeight: '500' },
  content: { padding: 16, gap: 12 },
  stepTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  orderCard: { borderRadius: 16, padding: 16, position: 'relative' },
  orderCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderId: { fontSize: 15, fontWeight: '700' },
  deliveredBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  deliveredText: { fontSize: 12, fontWeight: '600', color: '#10B981' },
  orderItems: { fontSize: 13, marginBottom: 4 },
  orderTotal: { fontSize: 14, fontWeight: '700' },
  selectedCheck: { position: 'absolute', top: 12, right: 12 },
  itemCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 14, gap: 12 },
  itemImage: { width: 60, height: 60, borderRadius: 8, backgroundColor: '#EEE' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '500', marginBottom: 4, lineHeight: 18 },
  itemQty: { fontSize: 12, marginBottom: 2 },
  itemPrice: { fontSize: 14, fontWeight: '700' },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  reasonRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, padding: 16 },
  reasonText: { fontSize: 15 },
  fieldLabel: { fontSize: 13, fontWeight: '500', marginTop: 4 },
  detailsInput: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 14, minHeight: 100, textAlignVertical: 'top' },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  nextBtn: { borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  nextBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  successWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  successIcon: { width: 120, height: 120, borderRadius: 60, justifyContent: 'center', alignItems: 'center' },
  successTitle: { fontSize: 26, fontWeight: '700' },
  successSub: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  refIdCard: { borderRadius: 12, padding: 16, alignItems: 'center', width: '100%' },
  refIdLabel: { fontSize: 12, marginBottom: 4 },
  refId: { fontSize: 18, fontWeight: '700', letterSpacing: 1 },
  doneBtn: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 40, marginTop: 8 },
  doneBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  emptyWrap: { alignItems: 'center', paddingTop: 40, gap: 12 },
  emptyText: { fontSize: 15 },
});
