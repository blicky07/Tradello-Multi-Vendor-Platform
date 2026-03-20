import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { supabase } from '../../../src/libs/supabase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

type TimePeriod = 'day' | 'week' | 'month' | 'year';

interface SalesData {
  period: string;
  sales: number;
  orders: number;
}

interface TopProduct {
  product_name: string;
  total_quantity: number;
  total_revenue: number;
}

export default function AnalyticsScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('week');
  const [refreshing, setRefreshing] = useState(false);
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    completionRate: 0,
  });

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: seller } = await supabase
        .from('sellers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!seller) return;

      // Get all orders
      const { data: orders } = await supabase
        .from('orders')
        .select(`
          *,
          product:products (
            product_name
          )
        `)
        .eq('seller_id', seller.id);

      if (orders) {
        // Calculate overall stats
        const completedOrders = orders.filter(o => o.status === 'delivered');
        const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total_price, 0);
        const avgOrderValue = completedOrders.length > 0 
          ? totalRevenue / completedOrders.length 
          : 0;
        const completionRate = orders.length > 0
          ? (completedOrders.length / orders.length) * 100
          : 0;

        setStats({
          totalRevenue,
          totalOrders: orders.length,
          avgOrderValue,
          completionRate,
        });

        // Group sales by period
        const salesByPeriod = groupSalesByPeriod(completedOrders, selectedPeriod);
        setSalesData(salesByPeriod);

        // Calculate top products
        const productStats = calculateTopProducts(completedOrders);
        setTopProducts(productStats.slice(0, 5));
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  const groupSalesByPeriod = (orders: any[], period: TimePeriod): SalesData[] => {
    const now = new Date();
    const grouped: { [key: string]: { sales: number; orders: number } } = {};

    let daysToShow = 7;
    if (period === 'day') daysToShow = 7;
    else if (period === 'week') daysToShow = 8 * 7;
    else if (period === 'month') daysToShow = 12 * 30;

    orders.forEach(order => {
      const orderDate = new Date(order.order_date);
      let key: string;

      if (period === 'day') {
        key = orderDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else if (period === 'week') {
        const weekStart = new Date(orderDate);
        weekStart.setDate(orderDate.getDate() - orderDate.getDay());
        key = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else if (period === 'month') {
        key = orderDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      } else {
        key = orderDate.getFullYear().toString();
      }

      if (!grouped[key]) {
        grouped[key] = { sales: 0, orders: 0 };
      }
      grouped[key].sales += order.total_price;
      grouped[key].orders += 1;
    });

    return Object.entries(grouped)
      .map(([period, data]) => ({ period, ...data }))
      .slice(-10);
  };

  const calculateTopProducts = (orders: any[]): TopProduct[] => {
    const productMap: { [key: string]: TopProduct } = {};

    orders.forEach(order => {
      const productName = order.product?.product_name || 'Unknown Product';
      if (!productMap[productName]) {
        productMap[productName] = {
          product_name: productName,
          total_quantity: 0,
          total_revenue: 0,
        };
      }
      productMap[productName].total_quantity += order.quantity;
      productMap[productName].total_revenue += order.total_price;
    });

    return Object.values(productMap).sort((a, b) => b.total_revenue - a.total_revenue);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const maxSales = Math.max(...salesData.map(d => d.sales), 1);

  const periods: { label: string; value: TimePeriod }[] = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <LinearGradient colors={['#8B5CF6', '#EC4899']} style={styles.header}>
        <Text style={styles.headerTitle}>Analytics</Text>
        <Text style={styles.headerSubtitle}>Sales performance insights</Text>
      </LinearGradient>

      <View style={styles.content}>
        {/* Overview Stats */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
            <Ionicons name="trending-up" size={24} color="#4CAF50" />
            <Text style={styles.statValue}>${stats.totalRevenue.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Total Revenue</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="receipt" size={24} color="#2196F3" />
            <Text style={styles.statValue}>{stats.totalOrders}</Text>
            <Text style={styles.statLabel}>Total Orders</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="cash" size={24} color="#FF9800" />
            <Text style={styles.statValue}>${stats.avgOrderValue.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Avg Order Value</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#F3E5F5' }]}>
            <Ionicons name="checkmark-circle" size={24} color="#9C27B0" />
            <Text style={styles.statValue}>{stats.completionRate.toFixed(0)}%</Text>
            <Text style={styles.statLabel}>Completion Rate</Text>
          </View>
        </View>

        {/* Sales Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sales Trends</Text>

          {/* Period Selector */}
          <View style={styles.periodSelector}>
            {periods.map((period) => (
              <TouchableOpacity
                key={period.value}
                style={[
                  styles.periodButton,
                  selectedPeriod === period.value && styles.periodButtonActive,
                ]}
                onPress={() => setSelectedPeriod(period.value)}>
                <Text
                  style={[
                    styles.periodText,
                    selectedPeriod === period.value && styles.periodTextActive,
                  ]}>
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Simple Bar Chart */}
          <View style={styles.chart}>
            {salesData.map((data, index) => (
              <View key={index} style={styles.chartBar}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max((data.sales / maxSales) * 150, 10),
                    },
                  ]}>
                  <Text style={styles.barValue}>${data.sales.toFixed(0)}</Text>
                </View>
                <Text style={styles.barLabel} numberOfLines={1}>
                  {data.period}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Top Products */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Performing Products</Text>
          {topProducts.length > 0 ? (
            topProducts.map((product, index) => (
              <View key={index} style={styles.productRow}>
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>
                    {product.product_name}
                  </Text>
                  <Text style={styles.productStats}>
                    {product.total_quantity} sold
                  </Text>
                </View>
                <Text style={styles.productRevenue}>
                  ${product.total_revenue.toFixed(2)}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="bar-chart-outline" size={48} color="#CCC" />
              <Text style={styles.emptyText}>No sales data yet</Text>
            </View>
          )}
        </View>

        {/* Insights */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Insights</Text>
          <View style={styles.insightCard}>
            <Ionicons name="bulb" size={24} color="#FF9800" />
            <View style={styles.insightContent}>
              <Text style={styles.insightText}>
                {stats.completionRate > 80
                  ? 'Great job! Your order completion rate is excellent.'
                  : 'Focus on improving order fulfillment to boost sales.'}
              </Text>
            </View>
          </View>

          {topProducts.length > 0 && (
            <View style={styles.insightCard}>
              <Ionicons name="trending-up" size={24} color="#4CAF50" />
              <View style={styles.insightContent}>
                <Text style={styles.insightText}>
                  Your best seller is "{topProducts[0].product_name}" with{' '}
                  {topProducts[0].total_quantity} units sold.
                </Text>
              </View>
            </View>
          )}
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
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E0E0E0',
    marginTop: 4,
  },
  content: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: (width - 52) / 2,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D0C57',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D0C57',
    marginBottom: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#7B1FA2',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  periodTextActive: {
    color: '#fff',
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    minHeight: 200,
  },
  chartBar: {
    alignItems: 'center',
    flex: 1,
  },
  bar: {
    width: 30,
    backgroundColor: '#7B1FA2',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    justifyContent: 'flex-end',
    paddingBottom: 4,
    minHeight: 10,
  },
  barValue: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  barLabel: {
    fontSize: 10,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7B1FA2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D0C57',
  },
  productStats: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  productRevenue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  insightContent: {
    flex: 1,
    marginLeft: 12,
  },
  insightText: {
    fontSize: 14,
    color: '#E65100',
    lineHeight: 20,
  },
});