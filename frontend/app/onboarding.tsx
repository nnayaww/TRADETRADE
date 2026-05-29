import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Dimensions,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const PRIMARY = '#5C6AC4';
const TEAL = '#47C1BF';

const SLIDES = [
  {
    id: '1',
    icon: 'storefront-outline' as const,
    iconColor: PRIMARY,
    bg: '#EEEDF8',
    title: 'Discover Amazing Products',
    subtitle: 'Browse thousands of products from verified sellers across Ghana and beyond.',
  },
  {
    id: '2',
    icon: 'flash-outline' as const,
    iconColor: '#F59E0B',
    bg: '#FFF8E7',
    title: 'Flash Sales & Live Deals',
    subtitle: 'Join live streams, grab flash sale prices, and never miss a deal again.',
  },
  {
    id: '3',
    icon: 'shield-checkmark-outline' as const,
    iconColor: TEAL,
    bg: '#E6FAF9',
    title: 'Shop with Confidence',
    subtitle: 'Verified sellers, buyer protection, and secure wallet payments — all in one place.',
  },
  {
    id: '4',
    icon: 'rocket-outline' as const,
    iconColor: PRIMARY,
    bg: '#EEEDF8',
    title: 'Sell & Grow Your Business',
    subtitle: 'List products, manage orders, go live, and track your sales — all from TradePay.',
  },
];

export const ONBOARDING_KEY = '@tradepay_onboarded';

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const flatRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const finish = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/auth/login');
  };

  const next = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: activeIndex + 1 });
      setActiveIndex(activeIndex + 1);
    } else {
      finish();
    }
  };

  return (
    <View style={styles.container}>
      <View style={{ height: insets.top, backgroundColor: '#FFF' }} />
      <TouchableOpacity style={styles.skipBtn} onPress={finish}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatRef}
        data={SLIDES}
        keyExtractor={s => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.iconCircle, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={96} color={item.iconColor} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.nextBtn, { marginBottom: insets.bottom + 24 }]}
        onPress={next}
      >
        <Text style={styles.nextBtnText}>
          {activeIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
        </Text>
        <Ionicons name="arrow-forward" size={20} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', alignItems: 'center' },
  skipBtn: { alignSelf: 'flex-end', paddingHorizontal: 20, paddingVertical: 12 },
  skipText: { fontSize: 15, color: '#9CA3AF', fontWeight: '500' },
  slide: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 40 },
  iconCircle: {
    width: 200, height: 200, borderRadius: 100,
    justifyContent: 'center', alignItems: 'center', marginBottom: 40,
  },
  title: { fontSize: 26, fontWeight: '800', color: '#1F2937', textAlign: 'center', marginBottom: 16, lineHeight: 34 },
  subtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center', lineHeight: 24 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 40, marginBottom: 32 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5E7EB' },
  dotActive: { width: 24, backgroundColor: PRIMARY },
  nextBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: PRIMARY, paddingHorizontal: 40, paddingVertical: 16,
    borderRadius: 28, marginHorizontal: 32, alignSelf: 'stretch', justifyContent: 'center',
  },
  nextBtnText: { fontSize: 17, fontWeight: '700', color: '#FFF' },
});
