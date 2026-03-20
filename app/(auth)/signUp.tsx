import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../../src/libs/supabase';

type UserRole = 'seller' | 'buyer';

export default function SignUp() {
  const [role, setRole] = useState<UserRole>('buyer');

  // Shared fields
  const [email, setEmail]                   = useState('');
  const [password, setPassword]             = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Buyer-only fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone]       = useState('');

  // Seller-only fields
  const [shopName, setShopName]   = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword]         = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const router = useRouter();

  // ─── Validation ─────────────────────────────────────────────

  const validateForm = (): boolean => {
    if (!email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return false;
    }

    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return false;
    }

    if (role === 'buyer') {
      if (!fullName.trim()) {
        Alert.alert('Missing name', 'Please enter your full name.');
        return false;
      }
      if (phone.trim().length < 8) {
        Alert.alert('Invalid phone', 'Please enter a valid phone number.');
        return false;
      }
    }

    if (role === 'seller') {
      if (!shopName.trim() || !ownerName.trim()) {
        Alert.alert('Missing details', 'Shop name and owner name are required.');
        return false;
      }
      if (sellerPhone.trim().length < 8) {
        Alert.alert('Invalid phone', 'Please enter a valid phone number.');
        return false;
      }
    }

    return true;
  };

  // ─── Submit ──────────────────────────────────────────────────

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            role,
            // Buyer metadata
            full_name:  role === 'buyer' ? fullName.trim()     : null,
            phone:      role === 'buyer' ? phone.trim()        : sellerPhone.trim(),
            // Seller metadata
            shop_name:  role === 'seller' ? shopName.trim()   : null,
            owner_name: role === 'seller' ? ownerName.trim()  : null,
          },
        },
      });

      if (error) throw error;

      if (data.user && !data.session) {
        // Email verification is ON
        Alert.alert(
          'Check your email',
          `A confirmation link has been sent to ${email.trim()}. Verify to log in.`,
          [{ text: 'OK', onPress: () => router.replace('/login') }]
        );
      } else {
        // Verification OFF — user is logged in immediately
        Alert.alert(
          'Welcome to Tradello! 🎉',
          'Your account has been created.',
          [{
            text: "Let's go",
            onPress: () => {
              if (role === 'seller') router.replace('/(seller)/dashboard');
              else router.replace('/(buyer)/dashboard');
            },
          }]
        );
      }
    } catch (err: any) {
      let msg = err.message ?? 'Something went wrong.';
      if (msg.includes('already registered')) {
        msg = 'This email is already in use. Please sign in instead.';
      }
      Alert.alert('Registration failed', msg);
    } finally {
      setLoading(false);
    }
  };

  // ─── Helpers ─────────────────────────────────────────────────

  const switchRole = (r: UserRole) => {
    setRole(r);
    // Clear role-specific fields when switching
    if (r === 'buyer') {
      setShopName(''); setOwnerName(''); setSellerPhone('');
    } else {
      setFullName(''); setPhone('');
    }
  };

  // ─── Render ──────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient colors={['#8B5CF6', '#EC4899']} style={styles.header}>
          <Text style={styles.logo}>Tradello</Text>
          <Text style={styles.subtitle}>MarketVerse</Text>
        </LinearGradient>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.description}>Join Tradello MarketVerse today</Text>

          {/* Role toggle */}
          <View style={styles.roleContainer}>
            {(['buyer', 'seller'] as UserRole[]).map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleButton, role === r && styles.roleButtonActive]}
                onPress={() => switchRole(r)}
                disabled={loading}
              >
                <Text style={styles.roleEmoji}>{r === 'buyer' ? '🛍️' : '🏪'}</Text>
                <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </Text>
                <Text style={[styles.roleSubText, role === r && styles.roleSubTextActive]}>
                  {r === 'buyer' ? 'Shop & discover' : 'Sell products'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Buyer fields ── */}
          {role === 'buyer' && (
            <>
              <Field label="Full name *">
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </Field>

              <Field label="Phone number *">
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 0123456789"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </Field>
            </>
          )}

          {/* ── Seller fields ── */}
          {role === 'seller' && (
            <>
              <Field label="Shop name *">
                <TextInput
                  style={styles.input}
                  placeholder="Enter your shop name"
                  value={shopName}
                  onChangeText={setShopName}
                  editable={!loading}
                />
              </Field>

              <Field label="Owner name *">
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={ownerName}
                  onChangeText={setOwnerName}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </Field>

              <Field label="Phone number *">
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 0123456789"
                  value={sellerPhone}
                  onChangeText={setSellerPhone}
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </Field>
            </>
          )}

          {/* ── Shared fields ── */}
          <Field label="Email *">
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </Field>

          <Field label="Password *">
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Min 8 characters"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((v) => !v)}
                style={styles.eyeBtn}
              >
                <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </Field>

          <Field label="Confirm password *">
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword((v) => !v)}
                style={styles.eyeBtn}
              >
                <Text style={styles.eyeText}>{showConfirmPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {/* Inline match indicator */}
            {confirmPassword.length > 0 && (
              <Text style={password === confirmPassword ? styles.matchOk : styles.matchErr}>
                {password === confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
              </Text>
            )}
          </Field>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Create account</Text>
            }
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.back()} disabled={loading}>
              <Text style={styles.linkText}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Small wrapper to reduce repetition ──────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Header
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  logo: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#E0E0E0',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },

  // Form
  formContainer: {
    flex: 1,
    padding: 24,
    marginTop: -20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D0C57',
    marginBottom: 6,
  },
  description: {
    fontSize: 15,
    color: '#666',
    marginBottom: 24,
  },

  // Role toggle
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
    alignItems: 'center',
    gap: 4,
  },
  roleButtonActive: {
    borderColor: '#7B1FA2',
    backgroundColor: '#F3E5F5',
  },
  roleEmoji: {
    fontSize: 22,
    marginBottom: 2,
  },
  roleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#888',
  },
  roleTextActive: {
    color: '#7B1FA2',
  },
  roleSubText: {
    fontSize: 11,
    color: '#bbb',
  },
  roleSubTextActive: {
    color: '#9C27B0',
  },

  // Inputs
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D0C57',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    color: '#111',
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingRight: 8,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111',
  },
  eyeBtn: {
    padding: 8,
  },
  eyeText: {
    fontSize: 16,
  },
  matchOk: {
    fontSize: 12,
    color: '#3B6D11',
    marginTop: 5,
    marginLeft: 4,
  },
  matchErr: {
    fontSize: 12,
    color: '#A32D2D',
    marginTop: 5,
    marginLeft: 4,
  },

  // Button
  button: {
    backgroundColor: '#7B1FA2',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#7B1FA2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
  linkText: {
    fontSize: 14,
    color: '#7B1FA2',
    fontWeight: '600',
  },
});