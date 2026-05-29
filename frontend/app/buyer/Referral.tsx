import { darkColors, lightColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Alert, ScrollView, Share, StyleSheet,
    Text, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';
const REFERRAL_CODE = 'TRADE-XK92P';

export default function Referral() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const handleShare = async () => {
    await Share.share({
      message: `Join TradePay and get GH₵50 off your first order! Use my referral code: ${REFERRAL_CODE}\nDownload: https://tradepay.app`,
    });
  };

  const handleCopy = () => {
    Alert.alert('Copied!', `Referral code ${REFERRAL_CODE} copied.`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: PRIMARY }]} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Refer & Earn</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="gift-outline" size={56} color={PRIMARY} />
          </View>
          <Text style={styles.heroTitle}>Invite Friends, Earn Rewards</Text>
          <Text style={styles.heroSubtitle}>
            For every friend who signs up and places their first order, you both get GH₵50 wallet credit.
          </Text>
        </View>

        {/* Steps */}
        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>How it works</Text>
          {[
            { icon: 'share-social-outline', step: '1', text: 'Share your referral code with friends' },
            { icon: 'person-add-outline', step: '2', text: 'Friend signs up using your code' },
            { icon: 'cart-outline', step: '3', text: 'Friend places their first order' },
            { icon: 'wallet-outline', step: '4', text: 'You both get GH₵50 wallet credit!' },
          ].map(item => (
            <View key={item.step} style={styles.stepRow}>
              <View style={styles.stepNum}><Text style={styles.stepNumText}>{item.step}</Text></View>
              <Ionicons name={item.icon as any} size={20} color={PRIMARY} />
              <Text style={styles.stepText}>{item.text}</Text>
            </View>
          ))}
        </View>

        {/* Code */}
        <View style={styles.codeCard}>
          <Text style={styles.codeLabel}>Your Referral Code</Text>
          <View style={styles.codeRow}>
            <Text style={styles.code}>{REFERRAL_CODE}</Text>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopy}>
              <Ionicons name="copy-outline" size={18} color={PRIMARY} />
              <Text style={styles.copyBtnText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Referrals</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>GH₵0</Text>
            <Text style={styles.statLabel}>Earned</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Ionicons name="share-social-outline" size={20} color="#FFF" />
          <Text style={styles.shareBtnText}>Share Referral Link</Text>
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
  hero: { alignItems: 'center', paddingVertical: 24 },
  heroIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#EEEDF8', justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#1F2937', textAlign: 'center', marginBottom: 10 },
  heroSubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22 },
  stepsCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16 },
  stepsTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 14 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  stepNum: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: PRIMARY, justifyContent: 'center', alignItems: 'center',
  },
  stepNumText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  stepText: { flex: 1, fontSize: 14, color: '#374151' },
  codeCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16 },
  codeLabel: { fontSize: 13, color: '#6B7280', marginBottom: 10 },
  codeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { fontSize: 24, fontWeight: '800', color: PRIMARY, letterSpacing: 2 },
  copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EEEDF8', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  copyBtnText: { fontSize: 14, color: PRIMARY, fontWeight: '600' },
  statsRow: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 20 },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#9CA3AF' },
  shareBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: PRIMARY, paddingVertical: 16, borderRadius: 24,
  },
  shareBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
});
