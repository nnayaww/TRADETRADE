import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

export default function SellerLive() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [viewers] = useState(0);

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();

  const handleGoLive = async () => {
    if (!title.trim()) return;

    if (!cameraPermission?.granted) {
      const result = await requestCameraPermission();
      if (!result.granted) return;
    }
    if (!micPermission?.granted) {
      const result = await requestMicPermission();
      if (!result.granted) return;
    }

    setIsLive(true);
  };

  const handleEndLive = () => {
    setIsLive(false);
    setTitle('');
  };

  if (isLive) {
    return (
      <View style={styles.container}>
        {/* Full-screen camera */}
        <CameraView style={styles.camera} facing={facing} />

        {/* Overlay */}
        <View style={[styles.overlay, { paddingTop: insets.top }]}>
          {/* Top bar */}
          <View style={styles.liveHeader}>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveBadgeText}>LIVE</Text>
            </View>
            <Text style={styles.liveTitle} numberOfLines={1}>{title}</Text>
            <View style={styles.liveViewers}>
              <Ionicons name="eye-outline" size={14} color="#FFF" />
              <Text style={styles.viewerCount}>{viewers}</Text>
            </View>
          </View>

          {/* Controls */}
          <View style={[styles.controls, { paddingBottom: insets.bottom + 16 }]}>
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={() => setFacing(f => f === 'front' ? 'back' : 'front')}
            >
              <Ionicons name="camera-reverse-outline" size={26} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.endBtn} onPress={handleEndLive}>
              <Ionicons name="stop-circle-outline" size={20} color="#FFF" />
              <Text style={styles.endBtnText}>End Live</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.controlBtn} onPress={() => router.back()}>
              <Ionicons name="close" size={26} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.setupContainer, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Go Live</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.body}>
        {/* Camera preview */}
        {cameraPermission?.granted ? (
          <View style={styles.previewWrapper}>
            <CameraView style={styles.previewCamera} facing={facing} />
            <TouchableOpacity
              style={styles.flipPreviewBtn}
              onPress={() => setFacing(f => f === 'front' ? 'back' : 'front')}
            >
              <Ionicons name="camera-reverse-outline" size={22} color="#FFF" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.previewBox} onPress={requestCameraPermission}>
            <Ionicons name="videocam-outline" size={56} color="rgba(255,255,255,0.4)" />
            <Text style={styles.previewText}>Tap to enable camera preview</Text>
          </TouchableOpacity>
        )}

        <View style={styles.form}>
          <Text style={styles.label}>Stream Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Flash Sale — Electronics"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
          />

          <View style={styles.tips}>
            <Ionicons name="information-circle-outline" size={16} color={PRIMARY} />
            <Text style={styles.tipsText}>
              Going live lets buyers see your products in real time and ask questions.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.goLiveBtn, !title.trim() && styles.goLiveBtnDisabled]}
            onPress={handleGoLive}
            disabled={!title.trim()}
          >
            <Ionicons name="radio" size={20} color="#FFF" />
            <Text style={styles.goLiveBtnText}>Start Live Stream</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Live state
  container: { flex: 1, backgroundColor: '#000' },
  camera: { ...StyleSheet.absoluteFillObject },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  liveHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#EF4444', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFF' },
  liveBadgeText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  liveTitle: {
    flex: 1, color: '#FFF', fontSize: 15, fontWeight: '600',
    textAlign: 'center', marginHorizontal: 8,
  },
  liveViewers: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewerCount: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingTop: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  controlBtn: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  endBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#EF4444', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 24,
  },
  endBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  // Setup state
  setupContainer: { flex: 1, backgroundColor: '#1a1a2e' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  body: { flex: 1, padding: 20 },
  previewWrapper: {
    height: 220, borderRadius: 16, overflow: 'hidden', marginBottom: 24,
    position: 'relative',
  },
  previewCamera: {
    ...StyleSheet.absoluteFillObject,
  },
  flipPreviewBtn: {
    position: 'absolute', bottom: 12, right: 12,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  previewBox: {
    height: 220, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 24,
  },
  previewText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 8, textAlign: 'center' },
  form: { gap: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#E5E7EB' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#FFF',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  tips: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: 'rgba(92,106,196,0.15)', borderRadius: 10, padding: 12,
  },
  tipsText: { flex: 1, fontSize: 13, color: '#A5B4FC', lineHeight: 18 },
  goLiveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#EF4444', paddingVertical: 16, borderRadius: 24, marginTop: 8,
  },
  goLiveBtnDisabled: { opacity: 0.4 },
  goLiveBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
});
