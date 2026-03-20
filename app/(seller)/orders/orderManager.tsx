import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../../../src/libs/supabase';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type OrderStatus = 'all' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

interface Order {
  id: string;
  product_id: string;
  customer_name: string;
  customer_address: string;
  customer_phone: string;
  quantity: number;
  total_price: number;
  status: string;
  order_date: string;
  product?: {
    product_name: string;
    image_urls: string[];
  };
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [sellerId, setSellerId] = useState<string>('');
  const router = useRouter();
  const params = useLocalSearchParams();

  useEffect(() => {
    loadOrders();
    if (params.status) {
      setSelectedStatus(params.status as OrderStatus);
    }
  }, []);

  useEffect(() => {
    filterOrders();
  }, [selectedStatus, orders]);

  const loadOrders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: seller } = await supabase
        .from('sellers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!seller) return;
      setSellerId(seller.id);

      const { data: ordersData, error } = await supabase
        .from('orders')
        .select(`
          *,
          product:products (
            product_name,
            image_urls
          )
        `)
        .eq('seller_id', seller.id)
        .order('order_date', { ascending: false });

      if (error) throw error;
      setOrders(ordersData || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      Alert.alert('Error', 'Failed to load orders');
    }
  };

  const filterOrders = () => {
    if (selectedStatus === 'all') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(order => order.status === selectedStatus));
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;

      Alert.alert('Success', `Order ${newStatus} successfully`);
      loadOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const handleStatusChange = (orderId: string, currentStatus: string) => {
    const actions: any[] = [];

    if (currentStatus === 'pending') {
      actions.push({
        text: 'Confirm Order',
        onPress: () => updateOrderStatus(orderId, 'confirmed'),
      });
    }

    if (currentStatus === 'confirmed') {
      actions.push({
        text: 'Mark as Shipped',
        onPress: () => updateOrderStatus(orderId, 'shipped'),
      });
    }

    if (currentStatus === 'shipped') {
      actions.push({
        text: 'Mark as Delivered',
        onPress: () => updateOrderStatus(orderId, 'delivered'),
      });
    }

    if (currentStatus !== 'cancelled' && currentStatus !== 'delivered') {
      actions.push({
        text: 'Cancel Order',
        style: 'destructive',
        onPress: () => updateOrderStatus(orderId, 'cancelled'),
      });
    }

    actions.push({ text: 'Close', style: 'cancel' });

    Alert.alert('Update Order Status', 'Choose an action', actions);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'confirmed': return '#2196F3';
      case 'shipped': return '#9C27B0';
      case 'delivered': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return '#999';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return 'time-outline';
      case 'confirmed': return 'checkmark-circle-outline';
      case 'shipped': return 'rocket-outline';
      case 'delivered': return 'checkmark-done-outline';
      case 'cancelled': return 'close-circle-outline';
      default: return 'help-outline';
    }
  };

  const renderOrderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => handleStatusChange(item.id, item.status)}>
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>Order #{item.id.slice(0, 8)}</Text>
          <Text style={styles.orderDate}>
            {new Date(item.order_date).toLocaleDateString()}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Ionicons name={getStatusIcon(item.status) as any} size={16} color="#fff" />
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <View style={styles.productInfo}>
          <Ionicons name="cube-outline" size={20} color="#666" />
          <Text style={styles.productName}>
            {item.product?.product_name || 'Product'}
          </Text>
        </View>

        <View style={styles.customerInfo}>
          <Ionicons name="person-outline" size={16} color="#666" />
          <Text style={styles.customerName}>{item.customer_name}</Text>
        </View>

        <View style={styles.customerInfo}>
          <Ionicons name="call-outline" size={16} color="#666" />
          <Text style={styles.customerPhone}>{item.customer_phone}</Text>
        </View>

        <View style={styles.customerInfo}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.customerAddress} numberOfLines={1}>
            {item.customer_address}
          </Text>
        </View>
      </View>

      <View style={styles.orderFooter}>
        <View style={styles.qtyContainer}>
          <Text style={styles.qtyLabel}>Qty: </Text>
          <Text style={styles.qtyValue}>{item.quantity}</Text>
        </View>
        <Text style={styles.totalPrice}>${item.total_price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );

  const statusFilters: { label: string; value: OrderStatus; icon: string }[] = [
    { label: 'All', value: 'all', icon: 'apps' },
    { label: 'Pending', value: 'pending', icon: 'time' },
    { label: 'Confirmed', value: 'confirmed', icon: 'checkmark-circle' },
    { label: 'Shipped', value: 'shipped', icon: 'rocket' },
    { label: 'Delivered', value: 'delivered', icon: 'checkmark-done' },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#8B5CF6', '#EC4899']} style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
        <Text style={styles.headerSubtitle}>
          {filteredOrders.length} {selectedStatus === 'all' ? 'total' : selectedStatus} orders
        </Text>
      </LinearGradient>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}>
        {statusFilters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[
              styles.filterButton,
              selectedStatus === filter.value && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedStatus(filter.value)}>
            <Ionicons
              name={filter.icon as any}
              size={20}
              color={selectedStatus === filter.value ? '#fff' : '#7B1FA2'}
            />
            <Text
              style={[
                styles.filterText,
                selectedStatus === filter.value && styles.filterTextActive,
              ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredOrders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>No orders found</Text>
            <Text style={styles.emptySubtext}>
              {selectedStatus === 'all'
                ? 'Your orders will appear here'
                : `No ${selectedStatus} orders`}
            </Text>
          </View>
        }
      />
    </View>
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
  filterContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3E5F5',
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: '#7B1FA2',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7B1FA2',
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D0C57',
  },
  orderDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  orderDetails: {
    gap: 8,
    marginBottom: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F0F0',
  },
  productInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerName: {
    fontSize: 14,
    color: '#666',
  },
  customerPhone: {
    fontSize: 14,
    color: '#666',
  },
  customerAddress: {
    fontSize: 12,
    color: '#999',
    flex: 1,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyLabel: {
    fontSize: 14,
    color: '#666',
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7B1FA2',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#BBB',
    marginTop: 8,
  },
});