import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useSellerProducts } from '@/contexts/SellerProductsContext';

const PRIMARY = '#5C6AC4';

export default function QRScanner() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getProductById } = useSellerProducts();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const handleBarCodeScanned = useCallback(
    ({ data, type }: { data: string; type: string }) => {
      if (scanned) return;
      setScanned(true);

      const trimmed = data.trim();

      // Product ID: e.g. prod_123 or path /buyer/ProductDetail?id=prod_123
      const productIdMatch = trimmed.match(/(?:id=)?(prod_[a-zA-Z0-9]+)/);
      if (productIdMatch) {
        const id = productIdMatch[1];
        const product = getProductById(id);
        if (product) {
          router.replace({ pathname: '/buyer/ProductDetail', params: { id } });
          return;
        }
      }

      // Plain product ID
      if (trimmed.startsWith('prod_')) {
        const product = getProductById(trimmed);
        if (product) {
          router.replace({ pathname: '/buyer/ProductDetail', params: { id: trimmed } });
          return;
        }
      }

      // URL or other content
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        Alert.alert(
          'Link scanned',
          trimmed,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => setScanned(false) },
            { text: 'OK', onPress: () => setScanned(false) },
          ]
        );
        return;
      }

      Alert.alert(
        'Scanned',
        type ? `${type}: ${trimmed}` : trimmed,
        [{ text: 'OK', onPress: () => setScanned(false) }]
      );
    },
    [scanned, getProductById, router]
  );

  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Checking camera permission…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Ionicons name="camera-outline" size={64} color="#999" style={{ marginBottom: 16 }} />
        <Text style={styles.message}>Camera access is needed to scan QR codes</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>Allow camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />
      <View style={styles.overlay}>
        <View style={styles.frame} />
        <Text style={styles.hint}>Align the QR code within the frame</Text>
      </View>
      <TouchableOpacity
        style={[styles.closeBtn, { top: insets.top + 8 }]}
        onPress={() => router.back()}
      >
        <Ionicons name="close" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F5F5F5',
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionBtn: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  permissionBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  hint: {
    marginTop: 24,
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  closeBtn: {
    position: 'absolute',
    top: 0,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
