import { useSellerProducts } from '@/contexts/SellerProductsContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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

export default function EditProduct() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { getProductById, updateProduct } = useSellerProducts();
  const product = id ? getProductById(id) : null;

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [image, setImage] = useState('');
  const [shopName, setShopName] = useState('');

  useEffect(() => {
    if (product) {
      setName(product.name);
      setPrice(String(product.price));
      setOriginalPrice(product.originalPrice != null ? String(product.originalPrice) : '');
      setImage(product.image);
      setShopName(product.shopName ?? '');
    }
  }, [product]);

  const handleSave = () => {
    if (!id || !product) return;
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
    updateProduct(id, {
      name: name.trim(),
      price: p,
      originalPrice: op,
      image: image || product.image,
      shopName: shopName.trim() || product.shopName,
    });
    router.back();
  };

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Product not found</Text>
        <TouchableOpacity style={styles.btn} onPress={() => router.back()}>
          <Text style={styles.btnText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <Text style={styles.label}>Product name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor="#999" />
      <Text style={styles.label}>Price (GH₵)</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Original price (GH₵, optional)</Text>
      <TextInput
        style={styles.input}
        value={originalPrice}
        onChangeText={setOriginalPrice}
        keyboardType="decimal-pad"
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Image URL</Text>
      <TextInput style={styles.input} value={image} onChangeText={setImage} placeholderTextColor="#999" />
      <Text style={styles.label}>Shop name</Text>
      <TextInput style={styles.input} value={shopName} onChangeText={setShopName} placeholderTextColor="#999" />
      <TouchableOpacity style={styles.btn} onPress={handleSave}>
        <Text style={styles.btnText}>Save changes</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#FFF' },
  content: { padding: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 12, fontSize: 16 },
  btn: { backgroundColor: PRIMARY, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 24 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  error: { fontSize: 16, color: '#666', marginBottom: 16 },
});
