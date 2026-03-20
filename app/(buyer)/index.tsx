import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";

// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus = "All" | "Processing" | "Shipped" | "Delivered" | "Cancelled";

export type Order = {
  id: string;
  name: string;
  vendor: string;
  vendorId: string;
  date: string;
  price: string;
  status: Exclude<OrderStatus, "All">;
  emoji: string;
  itemCount: number;
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ORDERS: Order[] = [
  { id: "1", name: "Running Shoes",       vendor: "SportHub",   vendorId: "v1", date: "18 Mar 2025", price: "RM 199", status: "Shipped",    emoji: "👟", itemCount: 1 },
  { id: "2", name: "Phone Case",          vendor: "TechGear",   vendorId: "v2", date: "15 Mar 2025", price: "RM 35",  status: "Delivered",  emoji: "📱", itemCount: 1 },
  { id: "3", name: "Skincare Set",        vendor: "GlowCo",     vendorId: "v3", date: "12 Mar 2025", price: "RM 88",  status: "Processing", emoji: "🧴", itemCount: 3 },
  { id: "4", name: "Mechanical Keyboard", vendor: "TechGear",   vendorId: "v2", date: "5 Mar 2025",  price: "RM 320", status: "Delivered",  emoji: "⌨️", itemCount: 1 },
  { id: "5", name: "Yoga Mat",            vendor: "SportHub",   vendorId: "v1", date: "28 Feb 2025", price: "RM 75",  status: "Delivered",  emoji: "🧘", itemCount: 1 },
  { id: "6", name: "Desk Lamp",           vendor: "HomeGoods",  vendorId: "v4", date: "20 Feb 2025", price: "RM 110", status: "Cancelled",  emoji: "💡", itemCount: 1 },
];

// ─── Config ───────────────────────────────────────────────────────────────────

const TABS: OrderStatus[] = ["All", "Processing", "Shipped", "Delivered", "Cancelled"];

const STATUS_STYLES: Record<Exclude<OrderStatus, "All">, { bg: string; color: string }> = {
  Shipped:    { bg: "#E1F5EE", color: "#0F6E56" },
  Delivered:  { bg: "#EAF3DE", color: "#3B6D11" },
  Processing: { bg: "#FAEEDA", color: "#854F0B" },
  Cancelled:  { bg: "#FCEBEB", color: "#A32D2D" },
};

// ─── Order Card ───────────────────────────────────────────────────────────────

function OrderCard({ item, onPress }: { item: Order; onPress: () => void }) {
  const badge = STATUS_STYLES[item.status];
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.cardTop}>
        <View style={styles.thumb}>
          <Text style={{ fontSize: 24 }}>{item.emoji}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardVendor}>{item.vendor}</Text>
          <Text style={styles.cardMeta}>{item.itemCount} item{item.itemCount > 1 ? "s" : ""} · {item.date}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.color }]}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.cardPrice}>{item.price}</Text>
        <Text style={styles.cardAction}>View details →</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function OrdersScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OrderStatus>("All");
  const [search, setSearch] = useState("");

  const filtered = ORDERS.filter((o) => {
    const matchTab = activeTab === "All" || o.status === activeTab;
    const matchSearch =
      o.name.toLowerCase().includes(search.toLowerCase()) ||
      o.vendor.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My orders</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search orders or vendors..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Tabs */}
      <FlatList
        data={TABS}
        keyExtractor={(t) => t}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
        renderItem={({ item: tab }) => (
          <TouchableOpacity
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Orders list */}
      <FlatList
        data={filtered}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No orders found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <OrderCard
            item={item}
            onPress={() => router.push(`/orders/${item.id}` as any)}
          />
        )}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F0F0F0",
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  backIcon: { fontSize: 20, color: "#111" },
  headerTitle: { fontSize: 17, fontWeight: "600", color: "#111" },

  searchWrap: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 },
  searchInput: {
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 14,
    color: "#111",
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
  },

  tabs: { paddingHorizontal: 20, paddingVertical: 14, gap: 8 },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
    backgroundColor: "#fff",
  },
  tabActive: { backgroundColor: "#111", borderColor: "#111" },
  tabText: { fontSize: 13, color: "#888", fontWeight: "500" },
  tabTextActive: { color: "#fff" },

  list: { paddingHorizontal: 20, paddingBottom: 32 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
    padding: 14,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 12 },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: "600", color: "#111" },
  cardVendor: { fontSize: 12, color: "#888", marginTop: 2 },
  cardMeta: { fontSize: 12, color: "#aaa", marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: "600" },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 0.5,
    borderTopColor: "#F0F0F0",
    paddingTop: 10,
  },
  cardPrice: { fontSize: 15, fontWeight: "700", color: "#111" },
  cardAction: { fontSize: 13, color: "#534AB7", fontWeight: "500" },

  empty: { alignItems: "center", paddingTop: 60 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 15, color: "#aaa" },
});