import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import type { Order } from "./index";

// ─── Mock Data (replace with API fetch by id) ─────────────────────────────────

type OrderItem = { id: string; name: string; emoji: string; qty: number; price: string };

type OrderDetail = Order & {
  trackingNumber: string;
  estimatedDelivery: string;
  address: string;
  items: OrderItem[];
  subtotal: string;
  shipping: string;
  total: string;
  timeline: { label: string; date: string; done: boolean }[];
};

const ORDERS_DETAIL: Record<string, OrderDetail> = {
  "1": {
    id: "1",
    name: "Running Shoes",
    vendor: "SportHub",
    vendorId: "v1",
    date: "18 Mar 2025",
    price: "RM 199",
    status: "Shipped",
    emoji: "👟",
    itemCount: 1,
    trackingNumber: "MY-3829102-SH",
    estimatedDelivery: "21 Mar 2025",
    address: "12, Jalan Bukit Bintang, 55100 Kuala Lumpur",
    items: [
      { id: "i1", name: "Running Shoes — Size 42", emoji: "👟", qty: 1, price: "RM 199" },
    ],
    subtotal: "RM 199",
    shipping: "RM 0",
    total: "RM 199",
    timeline: [
      { label: "Order placed",      date: "18 Mar, 10:22 AM", done: true  },
      { label: "Payment confirmed", date: "18 Mar, 10:23 AM", done: true  },
      { label: "Packed by vendor",  date: "19 Mar, 2:00 PM",  done: true  },
      { label: "Shipped",           date: "19 Mar, 5:30 PM",  done: true  },
      { label: "Out for delivery",  date: "Expected 21 Mar",  done: false },
      { label: "Delivered",         date: "—",                done: false },
    ],
  },
  "2": {
    id: "2",
    name: "Phone Case",
    vendor: "TechGear",
    vendorId: "v2",
    date: "15 Mar 2025",
    price: "RM 35",
    status: "Delivered",
    emoji: "📱",
    itemCount: 1,
    trackingNumber: "MY-2910283-TG",
    estimatedDelivery: "17 Mar 2025",
    address: "12, Jalan Bukit Bintang, 55100 Kuala Lumpur",
    items: [
      { id: "i1", name: "iPhone Case — Black", emoji: "📱", qty: 1, price: "RM 35" },
    ],
    subtotal: "RM 35",
    shipping: "RM 5",
    total: "RM 40",
    timeline: [
      { label: "Order placed",      date: "15 Mar, 9:00 AM",  done: true },
      { label: "Payment confirmed", date: "15 Mar, 9:01 AM",  done: true },
      { label: "Packed by vendor",  date: "15 Mar, 3:00 PM",  done: true },
      { label: "Shipped",           date: "16 Mar, 8:00 AM",  done: true },
      { label: "Out for delivery",  date: "17 Mar, 10:00 AM", done: true },
      { label: "Delivered",         date: "17 Mar, 1:45 PM",  done: true },
    ],
  },
};

const FALLBACK_ORDER = ORDERS_DETAIL["1"];

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  Shipped:    { bg: "#E1F5EE", color: "#0F6E56" },
  Delivered:  { bg: "#EAF3DE", color: "#3B6D11" },
  Processing: { bg: "#FAEEDA", color: "#854F0B" },
  Cancelled:  { bg: "#FCEBEB", color: "#A32D2D" },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.sectionCard}>{children}</View>;
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, bold && { fontWeight: "700", color: "#111" }]}>{value}</Text>
    </View>
  );
}

function Timeline({ steps }: { steps: OrderDetail["timeline"] }) {
  return (
    <View>
      {steps.map((step, i) => (
        <View key={i} style={styles.timelineRow}>
          <View style={styles.timelineLeft}>
            <View style={[styles.timelineDot, step.done ? styles.dotDone : styles.dotPending]} />
            {i < steps.length - 1 && (
              <View style={[styles.timelineLine, step.done ? styles.lineDone : styles.linePending]} />
            )}
          </View>
          <View style={styles.timelineContent}>
            <Text style={[styles.timelineLabel, !step.done && { color: "#aaa" }]}>{step.label}</Text>
            <Text style={styles.timelineDate}>{step.date}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = ORDERS_DETAIL[id ?? ""] ?? FALLBACK_ORDER;
  const badge = STATUS_STYLES[order.status];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order details</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* Status hero */}
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>{order.emoji}</Text>
          <Text style={styles.heroName}>{order.name}</Text>
          <Text style={styles.heroVendor}>{order.vendor}</Text>
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.badgeText, { color: badge.color }]}>{order.status}</Text>
          </View>
          {order.status === "Shipped" && (
            <Text style={styles.etaText}>Estimated delivery: {order.estimatedDelivery}</Text>
          )}
        </View>

        {/* Tracking */}
        {order.trackingNumber && (
          <SectionCard>
            <Text style={styles.cardTitle}>Tracking</Text>
            <Row label="Tracking no." value={order.trackingNumber} />
            <Row label="Carrier" value="J&T Express" />
          </SectionCard>
        )}

        {/* Timeline */}
        <SectionCard>
          <Text style={styles.cardTitle}>Order timeline</Text>
          <Timeline steps={order.timeline} />
        </SectionCard>

        {/* Items */}
        <SectionCard>
          <Text style={styles.cardTitle}>Items ordered</Text>
          {order.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemThumb}>
                <Text style={{ fontSize: 20 }}>{item.emoji}</Text>
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQty}>Qty: {item.qty}</Text>
              </View>
              <Text style={styles.itemPrice}>{item.price}</Text>
            </View>
          ))}
        </SectionCard>

        {/* Price breakdown */}
        <SectionCard>
          <Text style={styles.cardTitle}>Payment summary</Text>
          <Row label="Subtotal"  value={order.subtotal} />
          <Row label="Shipping"  value={order.shipping} />
          <View style={styles.divider} />
          <Row label="Total"     value={order.total} bold />
        </SectionCard>

        {/* Delivery address */}
        <SectionCard>
          <Text style={styles.cardTitle}>Delivery address</Text>
          <Text style={styles.address}>{order.address}</Text>
        </SectionCard>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => router.push(`/messages?vendorId=${order.vendorId}` as any)}
          >
            <Text style={styles.btnPrimaryText}>💬  Message vendor</Text>
          </TouchableOpacity>

          {order.status === "Delivered" && (
            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={() => router.push(`/returns?orderId=${order.id}` as any)}
            >
              <Text style={styles.btnSecondaryText}>↩️  Request return</Text>
            </TouchableOpacity>
          )}

          {order.status === "Delivered" && (
            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={() => router.push(`/reviews?orderId=${order.id}` as any)}
            >
              <Text style={styles.btnSecondaryText}>⭐  Leave a review</Text>
            </TouchableOpacity>
          )}

          {order.status === "Processing" && (
            <TouchableOpacity style={[styles.btnSecondary, { borderColor: "#F09595" }]}>
              <Text style={[styles.btnSecondaryText, { color: "#A32D2D" }]}>✕  Cancel order</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F7F7F7" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 0.5,
    borderBottomColor: "#F0F0F0",
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  backIcon: { fontSize: 20, color: "#111" },
  headerTitle: { fontSize: 17, fontWeight: "600", color: "#111" },

  container: { padding: 16, gap: 12 },

  hero: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
    padding: 20,
    alignItems: "center",
    gap: 6,
  },
  heroEmoji: { fontSize: 40, marginBottom: 4 },
  heroName: { fontSize: 17, fontWeight: "700", color: "#111" },
  heroVendor: { fontSize: 13, color: "#888" },
  badge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginTop: 4 },
  badgeText: { fontSize: 12, fontWeight: "600" },
  etaText: { fontSize: 12, color: "#888", marginTop: 4 },

  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
    padding: 16,
    gap: 10,
  },
  cardTitle: { fontSize: 13, fontWeight: "700", color: "#111", marginBottom: 2 },

  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowLabel: { fontSize: 13, color: "#888" },
  rowValue: { fontSize: 13, color: "#444", fontWeight: "500" },

  divider: { height: 0.5, backgroundColor: "#F0F0F0" },

  address: { fontSize: 13, color: "#444", lineHeight: 20 },

  // Timeline
  timelineRow: { flexDirection: "row", gap: 12, minHeight: 48 },
  timelineLeft: { alignItems: "center", width: 16 },
  timelineDot: { width: 14, height: 14, borderRadius: 7, marginTop: 2 },
  dotDone: { backgroundColor: "#1D9E75" },
  dotPending: { backgroundColor: "#E0E0E0" },
  timelineLine: { flex: 1, width: 2, marginVertical: 2 },
  lineDone: { backgroundColor: "#1D9E75" },
  linePending: { backgroundColor: "#E0E0E0" },
  timelineContent: { flex: 1, paddingBottom: 12 },
  timelineLabel: { fontSize: 13, fontWeight: "600", color: "#111" },
  timelineDate: { fontSize: 11, color: "#aaa", marginTop: 2 },

  // Items
  itemRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  itemThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: "600", color: "#111" },
  itemQty: { fontSize: 12, color: "#888", marginTop: 2 },
  itemPrice: { fontSize: 14, fontWeight: "700", color: "#111" },

  // Actions
  actions: { gap: 10 },
  btnPrimary: {
    backgroundColor: "#111",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnPrimaryText: { fontSize: 15, fontWeight: "600", color: "#fff" },
  btnSecondary: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#E0E0E0",
  },
  btnSecondaryText: { fontSize: 15, fontWeight: "600", color: "#111" },
});