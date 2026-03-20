// app/index.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();

  const handleRoleSelection = (role: 'buyer' | 'seller' | 'delivery') => {
    if (role === 'delivery') {
      alert('Delivery partner features coming soon!');
      return;
    }

    router.push({
      pathname: '/login',
      params: { role: role },
    });
  };

  return (
    <LinearGradient colors={['#8B5CF6', '#9333EA', '#7C3AED']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBox}>
            <Ionicons name="storefront" size={40} color="#8B5CF6" />
          </View>
          <Text style={styles.logoText}>Tradello</Text>
        </View>
      </View>

      {/* Welcome Text */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>Welcome!</Text>
        <Text style={styles.welcomeSubtitle}>Choose how you want to get started</Text>
      </View>

      {/* Cards */}
      <View style={styles.cardsContainer}>
        {/* Buyer Card */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => handleRoleSelection('buyer')}
          activeOpacity={0.8}>
          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#F3E5F5' }]}>
              <Ionicons name="search" size={32} color="#7B1FA2" />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>I want to Buy</Text>
              <Text style={styles.cardSubtitle}>Browse & purchase items</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </View>
        </TouchableOpacity>

        {/* Seller Card */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => handleRoleSelection('seller')}
          activeOpacity={0.8}>
          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="briefcase" size={32} color="#4CAF50" />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>I want to Sell</Text>
              <Text style={styles.cardSubtitle}>List products & earn</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </View>
        </TouchableOpacity>

        {/* Delivery Card */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => handleRoleSelection('delivery')}
          activeOpacity={0.8}>
          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="bicycle" size={32} color="#FF9800" />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>I want to do Delivery</Text>
              <Text style={styles.cardSubtitle}>Deliver orders & earn</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>MarketVerse - Your one-stop marketplace</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60
 },
  header: { 
    alignItems: 'center', 
    marginBottom: 20 
},
  logoContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12
 },
  logoBox: { 
    width: 60, 
    height: 60, 
    backgroundColor: '#fff', 
    borderRadius: 15, 
    justifyContent: 'center', 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.2, 
    shadowRadius: 8, 
    elevation: 5 
},
  logoText: { 
    fontSize: 32, 
    fontWeight: 'bold', 
    color: '#fff' 
},
  welcomeSection: { 
    alignItems: 'center', 
    marginBottom: 40, 
    paddingHorizontal: 20 
},
  welcomeTitle: { 
    fontSize: 36, 
    fontWeight: 'bold', 
    color: '#fff', 
    marginBottom: 8 
},
  welcomeSubtitle: { 
    fontSize: 16, 
    color: '#E0E0E0', 
    textAlign: 'center'
 },
  cardsContainer: { 
    flex: 1, 
    paddingHorizontal: 20, 
    gap: 16 
},
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 20, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.15, 
    shadowRadius: 12, 
    elevation: 6 
},
  cardContent: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    gap: 16 
},
  iconContainer: { 
    width: 60, 
    height: 60, 
    borderRadius: 15, 
    justifyContent: 'center', 
    alignItems: 'center'
 },
  cardText: { 
    flex: 1
 },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#2D0C57', 
    marginBottom: 4 
},
  cardSubtitle: { 
    fontSize: 14, 
    color: '#666' 
    },
  footer: { 
    padding: 20, 
    alignItems: 'center'
    },
  footerText: { 
    fontSize: 12, 
    color: '#E0E0E0'
    },
});