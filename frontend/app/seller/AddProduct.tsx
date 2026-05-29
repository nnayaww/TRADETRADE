import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';
const DEFAULT_IMAGE = 'https://picsum.photos/seed/new/400/400';

export default function AddProduct() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addProduct } = useSellerProducts();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [image, setImage] = useState(DEFAULT_IMAGE);
  const [shopName, setShopName] = useState('My Store');

  const handleSave = () => {
    const p = parseFloat(price);
    const op = originalPrice ? parseFloat(originalPrice) : undefined;
    if (!name.trim()) {
      Alert.alert('Error', 'Enter product name');
      return;
    }
    if (isNaN(p) || p <= 0) {
      Alert.alert('Error', 'Enter a valid price');
      return;
    }
    addProduct({
      name: name.trim(),
      price: p,
      originalPrice: op,
      image: image || DEFAULT_IMAGE,
      soldCount: 0,
      rating: 0,
      shopName: shopName.trim() || 'My Store',
    });
    router.back();
  };

  return (
    <View style={styles.container}>
      {/* Orange background for status bar area */}
      <View style={[styles.statusBarBg, { height: insets.top }]} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Product</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <Text style={styles.label}>Product name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g. Wireless Earbuds"
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Price (GH₵)</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        placeholder="0.00"
        keyboardType="decimal-pad"
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Original price (GH₵, optional)</Text>
      <TextInput
        style={styles.input}
        value={originalPrice}
        onChangeText={setOriginalPrice}
        placeholder="0.00"
        keyboardType="decimal-pad"
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Image URL</Text>
      <TextInput
        style={styles.input}
        value={image}
        onChangeText={setImage}
        placeholder="https://..."
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Shop name</Text>
      <TextInput
        style={styles.input}
        value={shopName}
        onChangeText={setShopName}
        placeholder="My Store"
        placeholderTextColor="#999"
      />
      <TouchableOpacity style={styles.btn} onPress={handleSave}>
        <Text style={styles.btnText}>Save Product</Text>
      </TouchableOpacity>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  statusBarBg: {
    backgroundColor: PRIMARY,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: PRIMARY,
    borderBottomWidth: 1,
    borderBottomColor: PRIMARY,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
  },
  placeholder: {
    width: 40,
  },
  scroll: { flex: 1, backgroundColor: '#FFF' },
  content: { padding: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  btn: {
    backgroundColor: PRIMARY,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
