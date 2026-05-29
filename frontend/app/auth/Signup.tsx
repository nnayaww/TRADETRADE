import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PRIMARY = '#5C6AC4';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signup } = useAuth();
  const { width } = useWindowDimensions();
  const maxContentWidth = Math.min(width * 0.9, 400);

  const handleSignup = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    setLoading(true);
    try {
      const user = await signup(email.trim(), password, role);
      if (user.role === 'buyer') router.replace('/buyer');
      else router.replace('/seller/Dashboard');
    } catch (e) {
      Alert.alert('Signup failed', 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Create account</Text>
          <Text style={styles.headerSub}>Join TradePay as a buyer or seller</Text>
        </View>
      </View>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <Image
              source={require('@/assets/images/TradePay.jpeg')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={[styles.inner, { maxWidth: maxContentWidth }]}>
            <Text style={styles.title}>Sign Up</Text>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#999"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <Text style={styles.roleLabel}>I am a</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity
                onPress={() => setRole('buyer')}
                style={[styles.roleButton, role === 'buyer' && styles.selectedRole]}
                activeOpacity={0.8}
              >
                <Text style={[styles.roleButtonText, role === 'buyer' && styles.selectedRoleText]}>
                  Buyer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setRole('seller')}
                style={[styles.roleButton, role === 'seller' && styles.selectedRole]}
                activeOpacity={0.8}
              >
                <Text style={[styles.roleButtonText, role === 'seller' && styles.selectedRoleText]}>
                  Seller
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.button}
              onPress={handleSignup}
              disabled={loading}
              activeOpacity={0.9}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Sign Up</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkWrap}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Text style={styles.link}>Already have an account? </Text>
              <Text style={styles.linkAccent}>Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Signup;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerContainer: {
    backgroundColor: PRIMARY,
    paddingTop: 50,
  },
  header: {
    paddingVertical: 28,
    paddingHorizontal: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  keyboard: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    paddingVertical: 32,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 200,
    height: 80,
  },
  inner: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 14,
    marginBottom: 14,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  roleLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  roleRow: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 12,
  },
  roleButton: {
    flex: 1,
    padding: 14,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
  },
  selectedRole: {
    backgroundColor: '#EEEDF8',
    borderColor: PRIMARY,
  },
  roleButtonText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  selectedRoleText: {
    color: PRIMARY,
    fontWeight: '600',
  },
  button: {
    backgroundColor: PRIMARY,
    padding: 16,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  linkWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    flexWrap: 'wrap',
  },
  link: {
    color: '#666',
    fontSize: 15,
  },
  linkAccent: {
    color: PRIMARY,
    fontSize: 15,
    fontWeight: '600',
  },
});
