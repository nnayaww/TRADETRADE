import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

interface Review {
  id: string;
  customerName: string;
  customerAvatar: string;
  rating: number;
  date: string;
  product: string;
  comment: string;
  helpful: number;
}

const mockReviews: Review[] = [
  {
    id: '1',
    customerName: 'Sarah Johnson',
    customerAvatar: 'https://via.placeholder.com/50',
    rating: 5,
    date: '2 days ago',
    product: 'Smartwatch X1',
    comment: 'Excellent product! Fast delivery and great quality. Highly recommend this seller.',
    helpful: 12,
  },
  {
    id: '2',
    customerName: 'Michael Chen',
    customerAvatar: 'https://via.placeholder.com/50',
    rating: 4,
    date: '5 days ago',
    product: 'Wireless Earbuds Pro',
    comment: 'Good quality earbuds. Sound is clear and battery life is decent. Only issue is the case feels a bit cheap.',
    helpful: 8,
  },
  {
    id: '3',
    customerName: 'Emma Wilson',
    customerAvatar: 'https://via.placeholder.com/50',
    rating: 5,
    date: '1 week ago',
    product: 'Fitness Tracker',
    comment: 'Perfect for tracking my workouts. Accurate and comfortable to wear all day.',
    helpful: 15,
  },
  {
    id: '4',
    customerName: 'David Brown',
    customerAvatar: 'https://via.placeholder.com/50',
    rating: 3,
    date: '1 week ago',
    product: 'Bluetooth Speaker',
    comment: 'Average product. Sound quality is okay but not great. Expected better for the price.',
    helpful: 4,
  },
  {
    id: '5',
    customerName: 'Lisa Anderson',
    customerAvatar: 'https://via.placeholder.com/50',
    rating: 5,
    date: '2 weeks ago',
    product: 'Phone Case',
    comment: 'Beautiful design and fits perfectly. Protects my phone well.',
    helpful: 20,
  },
];

export default function Reviews() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedFilter, setSelectedFilter] = useState<'all' | number>('all');

  const averageRating = 4.8;
  const totalReviews = mockReviews.length;

  const ratingDistribution = [
    { stars: 5, count: 152, percentage: 75 },
    { stars: 4, count: 38, percentage: 19 },
    { stars: 3, count: 8, percentage: 4 },
    { stars: 2, count: 2, percentage: 1 },
    { stars: 1, count: 2, percentage: 1 },
  ];

  const filteredReviews = selectedFilter === 'all' 
    ? mockReviews 
    : mockReviews.filter(r => r.rating === selectedFilter);

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? 'star' : 'star-outline'}
            size={14}
            color={star <= rating ? '#FFC107' : '#D1D5DB'}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Orange background for status bar area */}
      <View style={[styles.statusBarBg, { height: insets.top }]} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reviews</Text>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="options-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Rating Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <Text style={styles.averageRating}>{averageRating}</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons key={star} name="star" size={18} color="#FFC107" />
              ))}
            </View>
            <Text style={styles.totalReviews}>{totalReviews} reviews</Text>
          </View>

          <View style={styles.summaryRight}>
            {ratingDistribution.map((item) => (
              <View key={item.stars} style={styles.distributionRow}>
                <Text style={styles.distributionStars}>{item.stars}</Text>
                <Ionicons name="star" size={12} color="#FFC107" />
                <View style={styles.distributionBar}>
                  <View 
                    style={[
                      styles.distributionFill, 
                      { width: `${item.percentage}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.distributionCount}>{item.count}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterBtn, selectedFilter === 'all' && styles.filterBtnActive]}
            onPress={() => setSelectedFilter('all')}
          >
            <Text style={[styles.filterBtnText, selectedFilter === 'all' && styles.filterBtnTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          {[5, 4, 3, 2, 1].map((rating) => (
            <TouchableOpacity
              key={rating}
              style={[styles.filterBtn, selectedFilter === rating && styles.filterBtnActive]}
              onPress={() => setSelectedFilter(rating)}
            >
              <Ionicons 
                name="star" 
                size={14} 
                color={selectedFilter === rating ? '#FFF' : '#FFC107'} 
              />
              <Text style={[styles.filterBtnText, selectedFilter === rating && styles.filterBtnTextActive]}>
                {rating}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Reviews List */}
        <View style={styles.reviewsList}>
          {filteredReviews.map((review) => (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Image 
                  source={{ uri: review.customerAvatar }} 
                  style={styles.avatar}
                />
                <View style={styles.reviewHeaderInfo}>
                  <Text style={styles.customerName}>{review.customerName}</Text>
                  <View style={styles.reviewHeaderRow}>
                    {renderStars(review.rating)}
                    <Text style={styles.reviewDate}>{review.date}</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.productName}>{review.product}</Text>
              <Text style={styles.reviewComment}>{review.comment}</Text>

              <View style={styles.reviewFooter}>
                <TouchableOpacity style={styles.helpfulBtn}>
                  <Ionicons name="thumbs-up-outline" size={16} color="#6B7280" />
                  <Text style={styles.helpfulText}>Helpful ({review.helpful})</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.replyBtn}>
                  <Ionicons name="chatbubble-outline" size={16} color={PRIMARY} />
                  <Text style={styles.replyText}>Reply</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/Dashboard')}>
          <Ionicons name="grid-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/Orders')}>
          <Ionicons name="receipt-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItemCenter} onPress={() => router.push('/seller/Live')}>
          <View style={styles.addButton}>
            <Ionicons name="radio" size={24} color="#FFF" />
          </View>
          <Text style={styles.navTextCenter}>Go Live</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/seller/ProductList')}>
          <Ionicons name="cube-outline" size={22} color="#9CA3AF" />
          <Text style={styles.navText}>Products</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="star" size={22} color={PRIMARY} />
          <Text style={[styles.navText, { color: PRIMARY }]}>Reviews</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  statusBarBg: {
    backgroundColor: PRIMARY,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: PRIMARY,
    borderBottomWidth: 1,
    borderBottomColor: PRIMARY,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
  },
  iconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  summaryLeft: {
    alignItems: 'center',
    paddingRight: 20,
    borderRightWidth: 1,
    borderRightColor: '#F3F4F6',
  },
  averageRating: {
    fontSize: 48,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: 8,
  },
  totalReviews: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  summaryRight: {
    flex: 1,
    paddingLeft: 20,
    justifyContent: 'center',
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  distributionStars: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    width: 12,
  },
  distributionBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  distributionFill: {
    height: '100%',
    backgroundColor: '#FFC107',
    borderRadius: 3,
  },
  distributionCount: {
    fontSize: 11,
    color: '#9CA3AF',
    width: 30,
    textAlign: 'right',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterBtnActive: {
    backgroundColor: PRIMARY,
  },
  filterBtnText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterBtnTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  reviewsList: {
    gap: 12,
  },
  reviewCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  reviewHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
    marginRight: 12,
  },
  reviewHeaderInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  productName: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  reviewComment: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helpfulText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  replyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  replyText: {
    fontSize: 13,
    color: PRIMARY,
    fontWeight: '600',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingTop: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 5,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navItemCenter: {
    flex: 1,
    alignItems: 'center',
    marginTop: -20,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  navText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontWeight: '500',
  },
  navTextCenter: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 8,
    fontWeight: '500',
  },
});
