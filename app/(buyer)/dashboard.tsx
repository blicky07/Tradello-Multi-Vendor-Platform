import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";

// ─── Types ────────────────────────────────────────────────────────────────────

type Order = {
  id: string;
  name: string;
  vendor: string;
  date: string;
  price: string;
  status: "Shipped" | "Delivered" | "Processing";
  emoji: string;
};

type QuickAction = {
  id: string;
  label: string;
  desc: string;
  emoji: string;
  route: string;
  bg: string;
};

type RecommendedItem = {
  id: string;
  name: string;
  vendor: string;
  price: string;
  emoji: string;
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

const QUICK_ACTIONS: QuickAction[] = [
  { id: "browse",   label: "Browse",   desc: "Explore vendors",     emoji: "🛍️", route: "/browse",   bg: "#EEEDFE" },
  { id: "orders",   label: "My orders",desc: "Track purchases",     emoji: "📦", route: "/orders",   bg: "#E1F5EE" },
  { id: "messages", label: "Messages", desc: "Chat with vendors",   emoji: "💬", route: "/messages", bg: "#FAEEDA" },
  { id: "wishlist", label: "Wishlist", desc: "Saved items",         emoji: "❤️", route: "/wishlist", bg: "#FAECE7" },
  { id: "returns",  label: "Returns",  desc: "Request returns",     emoji: "↩️", route: "/returns",  bg: "#E6F1FB" },
  { id: "payments", label: "Payments", desc: "Cards & wallet",      emoji: "💳", route: "/payments", bg: "#EAF3DE" },
  { id: "reviews",  label: "Reviews",  desc: "Rate purchases",      emoji: "⭐", route: "/reviews",  bg: "#FBEAF0" },
  { id: "profile",  label: "Profile",  desc: "Account settings",    emoji: "👤", route: "/profile",  bg: "#F1EFE8" },
];

const RECENT_ORDERS: Order[] = [
  { id: "1", name: "Running Shoes",  vendor: "SportHub",  date: "18 Mar", price: "RM 199", status: "Shipped",    emoji: "👟" },
  { id: "2", name: "Phone Case",     vendor: "TechGear",  date: "15 Mar", price: "RM 35",  status: "Delivered",  emoji: "📱" },
  { id: "3", name: "Skincare Set",   vendor: "GlowCo",    date: "12 Mar", price: "RM 88",  status: "Processing", emoji: "🧴" },
];

const RECOMMENDATIONS: RecommendedItem[] = [
  { id: "1", name: "Wireless Earbuds",    vendor: "SoundWave",  price: "RM 129", emoji: "🎧" },
  { id: "2", name: "Indoor Plant Bundle", vendor: "GreenSpace", price: "RM 55",  emoji: "🌿" },
  { id: "3", name: "Coffee Starter Kit",  vendor: "BrewHouse",  price: "RM 79",  emoji: "☕" },
];

// ─── Status badge config ──────────────────────────────────────────────────────

const STATUS_STYLES: Record<Order["status"], { bg: string; color: string }> = {
  Shipped:    { bg: "#E1F5EE", color: "#0F6E56" },
  Delivered:  { bg: "#EAF3DE", color: "#3B6D11" },
  Processing: { bg: "#FAEEDA", color: "#854F0B" },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricNote}>{note}</Text>
    </View>
  );
}

function ActionCard({ item, onPress }: { item: QuickAction; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.actionIcon, { backgroundColor: item.bg }]}>
        <Text style={styles.actionEmoji}>{item.emoji}</Text>
      </View>
      <Text style={styles.actionLabel}>{item.label}</Text>
      <Text style={styles.actionDesc}>{item.desc}</Text>
    </TouchableOpacity>
  );
}

function OrderRow({ item, onPress }: { item: Order; onPress: () => void }) {
  const badge = STATUS_STYLES[item.status];
  return (
    <TouchableOpacity style={styles.orderRow} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.orderThumb}>
        <Text style={{ fontSize: 20 }}>{item.emoji}</Text>
      </View>
      <View style={styles.orderInfo}>
        <Text style={styles.orderName}>{item.name}</Text>
        <Text style={styles.orderMeta}>
          {item.vendor} · {item.date} · {item.price}
        </Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
        <Text style={[styles.statusText, { color: badge.color }]}>{item.status}</Text>
      </View>
    </TouchableOpacity>
  );
}

function RecCard({ item, onPress }: { item: RecommendedItem; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.recCard} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.recImage}>
        <Text style={{ fontSize: 30 }}>{item.emoji}</Text>
      </View>
      <View style={styles.recBody}>
        <Text style={styles.recName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.recVendor}>{item.vendor}</Text>
        <Text style={styles.recPrice}>{item.price}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function BuyerDashboard() {
  const router = useRouter();
  const [search, setSearch] = React.useState("");

  // Split quick actions into rows of 4
  const actionRows = [QUICK_ACTIONS.slice(0, 4), QUICK_ACTIONS.slice(4, 8)];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <Text style={styles.greeting}>Good morning, Sarah 👋</Text>
        <Text style={styles.sub}>Here's what's happening today.</Text>

        {/* Search */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search products, vendors, orders..."
            placeholderTextColor="#888"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
        </View>

        {/* Snapshot Metrics */}
        <Text style={styles.sectionTitle}>Your snapshot</Text>
        <View style={styles.metricsRow}>
          <MetricCard label="Active orders" value="3"      note="2 shipping soon" />
          <MetricCard label="Saved items"   value="14"     note="1 price drop" />
          <MetricCard label="Wallet"        value="RM 40"  note="Store credits" />
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick actions</Text>
        {actionRows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.actionRow}>
            {row.map((action) => (
              <ActionCard
                key={action.id}
                item={action}
                onPress={() => router.push(action.route as any)}
              />
            ))}
          </View>
        ))}

        {/* Recent Orders */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent orders</Text>
          <TouchableOpacity onPress={() => router.push("/orders" as any)}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}>
          {RECENT_ORDERS.map((order) => (
            <OrderRow
              key={order.id}
              item={order}
              onPress={() => router.push(`/orders/${order.id}` as any)}
            />
          ))}
        </View>

        {/* Recommendations */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Recommended for you</Text>
        <FlatList
          data={RECOMMENDATIONS}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingRight: 4 }}
          renderItem={({ item }) => (
            <RecCard
              item={item}
              onPress={() => router.push(`/product/${item.id}` as any)}
            />
          )}
          scrollEnabled
        />

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  // Greeting
  greeting: {
    fontSize: 22,
    fontWeight: "600",
    color: "#111",
    marginBottom: 4,
  },
  sub: {
    fontSize: 14,
    color: "#888",
    marginBottom: 20,
  },

  // Search
  searchRow: {
    marginBottom: 24,
  },
  searchInput: {
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: "#111",
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
  },

  // Section titles
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 13,
    color: "#534AB7",
    fontWeight: "500",
  },

  // Metrics
  metricsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    padding: 14,
  },
  metricLabel: {
    fontSize: 11,
    color: "#888",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "600",
    color: "#111",
  },
  metricNote: {
    fontSize: 10,
    color: "#aaa",
    marginTop: 2,
  },

  // Quick actions
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  actionCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
    padding: 12,
    alignItems: "flex-start",
    gap: 6,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  actionEmoji: {
    fontSize: 16,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111",
  },
  actionDesc: {
    fontSize: 10,
    color: "#888",
    lineHeight: 14,
  },

  // Orders
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
    paddingHorizontal: 14,
  },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F0F0F0",
  },
  orderThumb: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  orderInfo: {
    flex: 1,
  },
  orderName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111",
  },
  orderMeta: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },

  // Recommendations
  recCard: {
    width: 140,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
    overflow: "hidden",
  },
  recImage: {
    height: 80,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  recBody: {
    padding: 10,
  },
  recName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111",
  },
  recVendor: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  recPrice: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111",
    marginTop: 4,
  },
});