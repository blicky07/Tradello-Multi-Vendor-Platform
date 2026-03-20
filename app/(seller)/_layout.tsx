import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function SellerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#7B1FA2',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      
      {/* --- MAIN TABS --- */}
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders/orderManager" // Maps to orders/orderManager.tsx
        options={{
          title: 'Orders',
          tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="products/productManager" // Maps to products/productManager.tsx
        options={{
          title: 'Products',
          tabBarIcon: ({ color, size }) => <Ionicons name="cube-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="analytics/SalesAnalytics" // Maps to analytics/SalesAnalytics.tsx
        options={{
          title: 'Analytics',
          tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile/profile" // Maps to profile/profile.tsx
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
        }}
      />

      {/* --- HIDDEN PAGES (Routes that exist but shouldn't be tabs) --- */}
      
      {/* 1. Add Product Page */}
      <Tabs.Screen
        name="products/addProduct"
        options={{
          href: null, // Hides it from the tab bar
          tabBarStyle: { display: 'none' }, // Optional: Hides the tab bar when on this screen
        }}
      />

      {/* 2. Low Stock Page */}
      <Tabs.Screen
        name="products/low-stock"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />

      {/* 3. Deliveries Page */}
      <Tabs.Screen
        name="deliveries/deliveryTracking"
        options={{
          href: null,
          // We keep the tab bar visible for deliveries, or hide it if you prefer:
          // tabBarStyle: { display: 'none' }, 
        }}
      />

      <Tabs.Screen
        name="products/edit/[id]" // Matches the path exactly
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      
    </Tabs>
  );
}