import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/libs/supabase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface DashboardStats {
  pendingOrders: number;
  shippedOrders: number;
  completedOrders: number;
  totalOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  todaySales: number;
  weeklySales: number;
  monthlySales: number;
  totalRevenue: number;
  activeDeliveries: number;
}

interface LowStockProduct {
  id: string;
  product_name: string;
  stock_quantity: number;
}

export default function SellerDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    pendingOrders: 0,
    shippedOrders: 0,
    completedOrders: 0,
    totalOrders: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    todaySales: 0,
    weeklySales: 0,
    monthlySales: 0,
    totalRevenue: 0,
    activeDeliveries: 0,
  });
  const [lowStockItems, setLowStockItems] = useState<LowStockProduct[]>([]);
  const [sellerData, setSellerData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get seller profile
      const { data: seller } = await supabase
        .from('sellers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!seller) return;
      setSellerData(seller);

      // Get orders statistics
      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .eq('seller_id', seller.id);

      if (orders) {
        const pending = orders.filter(o => o.status === 'pending').length;
        const shipped = orders.filter(o => o.status === 'shipped').length;
        const completed = orders.filter(o => o.status === 'delivered').length;
        
        // Calculate sales
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        const todayOrders = orders.filter(o => 
          new Date(o.order_date) >= todayStart && o.status === 'delivered'
        );
        const weekOrders = orders.filter(o => 
          new Date(o.order_date) >= weekStart && o.status === 'delivered'
        );
        const monthOrders = orders.filter(o => 
          new Date(o.order_date) >= monthStart && o.status === 'delivered'
        );
        const completedOrders = orders.filter(o => o.status === 'delivered');

        setStats(prev => ({
          ...prev,
          pendingOrders: pending,
          shippedOrders: shipped,
          completedOrders: completed,
          totalOrders: orders.length,
          todaySales: todayOrders.reduce((sum, o) => sum + o.total_price, 0),
          weeklySales: weekOrders.reduce((sum, o) => sum + o.total_price, 0),
          monthlySales: monthOrders.reduce((sum, o) => sum + o.total_price, 0),
          totalRevenue: completedOrders.reduce((sum, o) => sum + o.total_price, 0),
          activeDeliveries: shipped,
        }));
      }

      // Get products statistics
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('seller_id', seller.id);

      if (products) {
        const lowStock = products.filter(p => p.stock_quantity < 5);
        setStats(prev => ({
          ...prev,
          totalProducts: products.length,
          lowStockProducts: lowStock.length,
        }));
        setLowStockItems(lowStock.slice(0, 5)); // Top 5 low stock items
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await supabase.auth.signOut();
            router.replace('/login');
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      {/* Header */}
      <LinearGradient colors={['#8B5CF6', '#EC4899']} style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Good Day!</Text>
            <Text style={styles.shopName}>{sellerData?.shop_name || 'My Shop'}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>${stats.todaySales.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Today's Sales</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.pendingOrders}</Text>
            <Text style={styles.statLabel}>Pending Orders</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Low Stock Alert */}
        {stats.lowStockProducts > 0 && (
          <TouchableOpacity
            style={styles.alertCard}
            onPress={() => router.push('/(seller)/products/low-stock')}>
            <View style={styles.alertIcon}>
              <Ionicons name="warning" size={24} color="#FF9800" />
            </View>
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Low Stock Alert</Text>
              <Text style={styles.alertText}>
                {stats.lowStockProducts} products running low
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>
        )}

        {/* Orders Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Orders</Text>
            <TouchableOpacity onPress={() => router.push('/(seller)/orders/orderManager')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardGrid}>
            <TouchableOpacity
              style={[styles.card, { backgroundColor: '#FFF3E0' }]}
              onPress={() => router.push('/(seller)/orders/orderManager')}>
              <Ionicons name="time-outline" size={32} color="#FF9800" />
              <Text style={styles.cardValue}>{stats.pendingOrders}</Text>
              <Text style={styles.cardLabel}>Pending</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.card, { backgroundColor: '#E3F2FD' }]}
              onPress={() => router.push('/(seller)/orders/orderManager')}>
              <Ionicons name="rocket-outline" size={32} color="#2196F3" />
              <Text style={styles.cardValue}>{stats.shippedOrders}</Text>
              <Text style={styles.cardLabel}>Shipped</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.card, { backgroundColor: '#E8F5E9' }]}
              onPress={() => router.push('/(seller)/orders/orderManager?status=delivered')}>
              <Ionicons name="checkmark-circle-outline" size={32} color="#4CAF50" />
              <Text style={styles.cardValue}>{stats.completedOrders}</Text>
              <Text style={styles.cardLabel}>Completed</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.card, { backgroundColor: '#F3E5F5' }]}
              onPress={() => router.push('/(seller)/orders/orderManager')}>
              <Ionicons name="receipt-outline" size={32} color="#9C27B0" />
              <Text style={styles.cardValue}>{stats.totalOrders}</Text>
              <Text style={styles.cardLabel}>Total Orders</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Products Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Products</Text>
            <TouchableOpacity onPress={() => router.push('/(seller)/products/productManager')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardGrid}>
            <TouchableOpacity
              style={[styles.card, { backgroundColor: '#E8EAF6' }]}
              onPress={() => router.push('/(seller)/products/productManager')}>
              <Ionicons name="cube-outline" size={32} color="#3F51B5" />
              <Text style={styles.cardValue}>{stats.totalProducts}</Text>
              <Text style={styles.cardLabel}>All Products</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.card, { backgroundColor: '#FFEBEE' }]}
              onPress={() => router.push('/(seller)/products/low-stock')}>
              <Ionicons name="alert-circle-outline" size={32} color="#F44336" />
              <Text style={styles.cardValue}>{stats.lowStockProducts}</Text>
              <Text style={styles.cardLabel}>Low Stock</Text>
            </TouchableOpacity>
          </View>

          {/* Low Stock Items Preview */}
          {lowStockItems.length > 0 && (
            <View style={styles.lowStockList}>
              {lowStockItems.map(item => (
                <View key={item.id} style={styles.lowStockItem}>
                  <View style={styles.lowStockDot} />
                  <Text style={styles.lowStockName}>{item.product_name}</Text>
                  <Text style={styles.lowStockQty}>Qty: {item.stock_quantity}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Sales Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sales Analytics</Text>
            <TouchableOpacity onPress={() => router.push('/(seller)/analytics/salesAnalytics')}>
              <Text style={styles.viewAll}>Details</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.salesCards}>
            <View style={styles.salesCard}>
              <Text style={styles.salesLabel}>Today</Text>
              <Text style={styles.salesValue}>${stats.todaySales.toFixed(2)}</Text>
            </View>
            <View style={styles.salesCard}>
              <Text style={styles.salesLabel}>This Week</Text>
              <Text style={styles.salesValue}>${stats.weeklySales.toFixed(2)}</Text>
            </View>
            <View style={styles.salesCard}>
              <Text style={styles.salesLabel}>This Month</Text>
              <Text style={styles.salesValue}>${stats.monthlySales.toFixed(2)}</Text>
            </View>
            <View style={[styles.salesCard, styles.totalRevenueCard]}>
              <Text style={[styles.salesLabel, { color: '#fff' }]}>Total Revenue</Text>
              <Text style={[styles.salesValue, { color: '#fff' }]}>
                ${stats.totalRevenue.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Deliveries Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Deliveries</Text>
            <TouchableOpacity onPress={() => router.push('/(seller)/deliveries/deliveryTracking')}>
              <Text style={styles.viewAll}>Track All</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.deliveryCard}
            onPress={() => router.push('/(seller)/deliveries/deliveryTracking')}>
            <Ionicons name="bicycle-outline" size={40} color="#7B1FA2" />
            <View style={styles.deliveryContent}>
              <Text style={styles.deliveryValue}>{stats.activeDeliveries}</Text>
              <Text style={styles.deliveryLabel}>Active Deliveries</Text>
              <Text style={styles.deliverySubtext}>Track and manage shipments</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/products/addProduct')}>
              <Ionicons name="add-circle" size={24} color="#7B1FA2" />
              <Text style={styles.actionText}>Add Product</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/(seller)/orders/orderManager?status=pending')}>
              <Ionicons name="archive" size={24} color="#7B1FA2" />
              <Text style={styles.actionText}>Process Orders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/(seller)/profile/profile')}>
              <Ionicons name="settings" size={24} color="#7B1FA2" />
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#E0E0E0',
  },
  shopName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  quickStats: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 16,
    borderRadius: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#E0E0E0',
  },
  content: {
    padding: 20,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  alertIcon: {
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 2,
  },
  alertText: {
    fontSize: 14,
    color: '#F57C00',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D0C57',
  },
  viewAll: {
    fontSize: 14,
    color: '#7B1FA2',
    fontWeight: '600',
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '48%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  cardValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2D0C57',
    marginTop: 8,
  },
  cardLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  lowStockList: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  lowStockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  lowStockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F44336',
    marginRight: 12,
  },
  lowStockName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  lowStockQty: {
    fontSize: 12,
    color: '#F44336',
    fontWeight: '600',
  },
  salesCards: {
    gap: 12,
  },
  salesCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalRevenueCard: {
    backgroundColor: '#7B1FA2',
  },
  salesLabel: {
    fontSize: 14,
    color: '#666',
  },
  salesValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D0C57',
  },
  deliveryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E5F5',
    padding: 20,
    borderRadius: 16,
    gap: 16,
  },
  deliveryContent: {
    flex: 1,
  },
  deliveryValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#7B1FA2',
  },
  deliveryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D0C57',
    marginTop: 4,
  },
  deliverySubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#7B1FA2',
    fontWeight: '600',
  },
});