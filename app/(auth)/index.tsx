import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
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

      if (session?.user) {
        // Check if user is a seller
        const { data: sellerData } = await supabase
          .from('sellers')
          .select('*')
          .eq('user_id', session.user.id)
          .single();

        if (sellerData) {
          router.replace('/(seller)/dashboard');
        } else {
          // Buyer flow (to be implemented)
          router.replace('/roleSelection');
        }
      } else {
        // No session, show welcome screen
        router.replace('/roleSelection');
      }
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
  },
});