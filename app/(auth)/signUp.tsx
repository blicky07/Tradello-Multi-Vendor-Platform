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
  const [role, setRole] = useState<UserRole>('seller');
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  
  // UI State
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const validateForm = () => {
    // 1. Basic Empty Checks
    if (!email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return false;
    }

    // 2. Email Format Regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return false;
    }

    // 3. Password Security
    if (password.length < 8) {
      Alert.alert('Weak Password', 'Password must be at least 8 characters long.');
      return false;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return false;
    }

    // 4. Seller Specific Validation
    if (role === 'seller') {
      if (!shopName.trim() || !ownerName.trim()) {
        Alert.alert('Missing Details', 'Shop name and owner name are required for sellers.');
        return false;
      }
      if (phone.trim().length < 8) {
         Alert.alert('Invalid Phone', 'Please enter a valid phone number.');
         return false;
      }
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // ---------------------------------------------------------
      // ROBUST SIGNUP LOGIC
      // ---------------------------------------------------------
      // We pass seller data into 'options.data'.
      // The SQL Trigger will read this and create the seller row.
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            role: role, // 'seller' or 'buyer'
            // Only include these if role is seller
            shop_name: role === 'seller' ? shopName.trim() : null,
            owner_name: role === 'seller' ? ownerName.trim() : null,
            phone: role === 'seller' ? phone.trim() : null,
          },
        },
      });

      if (error) throw error;

      // Check if session exists (Verification OFF) or is null (Verification ON)
      if (data.user && !data.session) {
        // Edge Case: Verification IS required
        Alert.alert(
          'Verification Sent',
          'A confirmation email has been sent to ' + email + '. Please verify your email to log in.',
          [{ text: 'OK', onPress: () => router.replace('/login') }]
        );
      } else {
        // Edge Case: Verification is OFF (User is logged in immediately)
        Alert.alert(
          'Success',
          'Account created successfully!',
          [{ 
            text: "Let's Go", 
            onPress: () => {
               if (role === 'seller') router.replace('/(seller)/dashboard');
               else router.replace('/'); // Redirect to buyer home
            } 
          }]
        );
      }

    } catch (error: any) {
      // Handle Supabase specific errors nicely
      let msg = error.message;
      if (msg.includes('already registered')) msg = 'This email is already in use. Please login instead.';
      Alert.alert('Registration Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={['#8B5CF6', '#EC4899']}
          style={styles.header}>
          <Text style={styles.logo}>Tradello</Text>
          <Text style={styles.subtitle}>MarketVerse</Text>
        </LinearGradient>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.description}>Join Tradello MarketVerse today</Text>

          {/* Role Selection */}
          <View style={styles.roleContainer}>
            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'seller' && styles.roleButtonActive,
              ]}
              onPress={() => setRole('seller')}
              disabled={loading}>
              <Text
                style={[
                  styles.roleText,
                  role === 'seller' && styles.roleTextActive,
                ]}>
                Seller
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'buyer' && styles.roleButtonActive,
              ]}
              onPress={() => setRole('buyer')}
              disabled={loading}>
              <Text
                style={[
                  styles.roleText,
                  role === 'buyer' && styles.roleTextActive,
                ]}>
                Buyer
              </Text>
            </TouchableOpacity>
          </View>

          {/* Seller-specific fields */}
          {role === 'seller' && (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Shop Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your shop name"
                  value={shopName}
                  onChangeText={setShopName}
                  editable={!loading}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Owner Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={ownerName}
                  onChangeText={setOwnerName}
                  editable={!loading}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Phone Number *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your phone number"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </View>
            </>
          )}

          {/* Common fields */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password *</Text>
            <TextInput
              style={styles.input}
              placeholder="Create a password (min 8 characters)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm Password *</Text>
            <TextInput
              style={styles.input}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              disabled={loading}>
              <Text style={styles.linkText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  scrollContent: {
    flexGrow: 1,
  },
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
  formContainer: {
    flex: 1,
    padding: 24,
    marginTop: -20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D0C57',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  roleButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  roleButtonActive: {
    borderColor: '#7B1FA2',
    backgroundColor: '#F3E5F5',
  },
  roleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  roleTextActive: {
    color: '#7B1FA2',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D0C57',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  button: {
    backgroundColor: '#7B1FA2',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 12,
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
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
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