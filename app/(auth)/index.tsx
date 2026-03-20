import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { supabase } from '../../src/libs/supabase';

export default function Index() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
        router.replace('/roleSelection');
        return;
      }

      const userId = session.user.id;

      // Check seller first
      const { data: sellerData } = await supabase
        .from('sellers')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (sellerData) {
        router.replace('/(seller)/dashboard');
        return;
      }

      // Check buyer
      const { data: buyerData } = await supabase
        .from('buyers')
        .select('id')
        .eq('id', userId)
        .maybeSingle();

      if (buyerData) {
        router.replace('/(buyer)/dashboard');
        return;
      }

      // Authenticated but no profile found — send to role selection
      router.replace('/roleSelection');

    } catch (error) {
      console.error('Auth check error:', error);
      router.replace('/roleSelection');
    } finally {
      setIsChecking(false);
    }
  };

  if (isChecking) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#7B1FA2" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F6F8',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#888',
  },
});