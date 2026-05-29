import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

export default function RateReview() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const { orders } = useWallet();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();

  const order = orders.find(o => o.id === orderId) ?? orders[orders.length - 1];
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [reviews, setReviews] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    const allRated = order?.items.every(item => ratings[item.productId] > 0);
    if (!allRated) {
      Alert.alert('Please rate all items', 'Give a star rating to each product before submitting.');
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.statusBg, { height: insets.top, backgroundColor: PRIMARY }]} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Rate & Review</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.successWrap}>
          <View style={[styles.successIcon, { backgroundColor: '#ECFDF5' }]}>
            <Ionicons name="checkmark-circle" size={64} color="#10B981" />
          </View>
          <Text style={[styles.successTitle, { color: colors.text }]}>Thank you!</Text>
          <Text style={[styles.successSub, { color: colors.textSecondary }]}>Your review helps other shoppers make better decisions.</Text>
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
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rate & Review</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>How was your experience with these items?</Text>

        {order?.items.map((item, i) => (
          <View key={i} style={[styles.itemCard, { backgroundColor: colors.card }]}>
            <View style={styles.itemRow}>
              <Image source={{ uri: item.image }} style={styles.itemImage} />
              <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={2}>{item.productName}</Text>
            </View>

            {/* Star Rating */}
            <View style={styles.starsWrap}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity key={star} onPress={() => setRatings(prev => ({ ...prev, [item.productId]: star }))}>
                  <Ionicons
                    name={(ratings[item.productId] ?? 0) >= star ? 'star' : 'star-outline'}
                    size={36}
                    color={(ratings[item.productId] ?? 0) >= star ? '#FFD700' : colors.border}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.ratingLabel, { color: colors.textMuted }]}>
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][ratings[item.productId] ?? 0]}
            </Text>

            {/* Review Text */}
            <TextInput
              style={[styles.reviewInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="Share your experience (optional)"
              placeholderTextColor={colors.textMuted}
              value={reviews[item.productId] ?? ''}
              onChangeText={text => setReviews(prev => ({ ...prev, [item.productId]: text }))}
              multiline
              numberOfLines={3}
            />
          </View>
        ))}

        {/* Overall Shop Rating */}
        <View style={[styles.itemCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.shopRatingTitle, { color: colors.text }]}>Rate the Seller</Text>
          <View style={styles.starsWrap}>
            {[1, 2, 3, 4, 5].map(star => (
              <TouchableOpacity key={star} onPress={() => setRatings(prev => ({ ...prev, seller: star }))}>
                <Ionicons
                  name={(ratings['seller'] ?? 0) >= star ? 'star' : 'star-outline'}
                  size={36}
                  color={(ratings['seller'] ?? 0) >= star ? '#FFD700' : colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.ratingAspects}>
            {['Communication', 'Packaging', 'Speed'].map(aspect => (
              <View key={aspect} style={styles.aspectRow}>
                <Text style={[styles.aspectLabel, { color: colors.textSecondary }]}>{aspect}</Text>
                <View style={styles.aspectStars}>
                  {[1,2,3,4,5].map(s => (
                    <TouchableOpacity key={s} onPress={() => setRatings(prev => ({ ...prev, [aspect]: s }))}>
                      <Ionicons name={(ratings[aspect] ?? 0) >= s ? 'star' : 'star-outline'} size={20} color={(ratings[aspect] ?? 0) >= s ? '#FFD700' : colors.border} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={[styles.submitBtn, { backgroundColor: PRIMARY }]} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Submit Review</Text>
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
  content: { padding: 16, gap: 16 },
  subtitle: { fontSize: 14, textAlign: 'center', marginBottom: 4 },
  itemCard: { borderRadius: 16, padding: 16, gap: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemImage: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#EEE' },
  itemName: { flex: 1, fontSize: 14, fontWeight: '500', lineHeight: 20 },
  starsWrap: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  ratingLabel: { textAlign: 'center', fontSize: 14, fontWeight: '600', height: 20 },
  reviewInput: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 14, minHeight: 80, textAlignVertical: 'top' },
  shopRatingTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  ratingAspects: { gap: 12, marginTop: 8 },
  aspectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  aspectLabel: { fontSize: 14 },
  aspectStars: { flexDirection: 'row', gap: 4 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  submitBtn: { borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  successWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  successIcon: { width: 120, height: 120, borderRadius: 60, justifyContent: 'center', alignItems: 'center' },
  successTitle: { fontSize: 28, fontWeight: '700' },
  successSub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  doneBtn: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 40, marginTop: 8 },
  doneBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
