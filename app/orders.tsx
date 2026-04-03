import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCafe } from '@/contexts/CafeContext';
import { BottomDock } from '@/components/bottom-dock';

function Tag({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: color }]}>
      <ThemedText type="defaultSemiBold" style={{ color: '#fff', fontSize: 12 }}>
        {text}
      </ThemedText>
    </View>
  );
}

function statusLabel(status: string) {
  switch (status) {
    case 'pending':
      return 'Принят';
    case 'preparing':
      return 'Готовится';
    case 'ready':
      return 'Готов';
    case 'served':
      return 'Подача';
    case 'cancelled':
      return 'Отменен';
    default:
      return status;
  }
}

function statusColor(status: string) {
  switch (status) {
    case 'pending':
      return '#0ea5e9';
    case 'preparing':
      return '#f59e0b';
    case 'ready':
      return '#10b981';
    case 'served':
      return '#6366f1';
    case 'cancelled':
      return '#dc2626';
    default:
      return '#475569';
  }
}

export default function OrdersScreen() {
  const { orders, tableCode, tableOrders } = useCafe();

  const displayOrders = tableCode ? tableOrders : orders.slice(0, 10);

  const stats = useMemo(() => {
    const total = displayOrders.length;
    const active = displayOrders.filter(o => o.status === 'pending' || o.status === 'preparing').length;
    const ready = displayOrders.filter(o => o.status === 'ready').length;
    const completed = displayOrders.filter(o => o.status === 'served').length;
    return { total, active, ready, completed };
  }, [displayOrders]);

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={['#0b1220', '#0b1220', '#0f172a']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={[styles.screen, { paddingBottom: 110 }]}>
          <View style={styles.header}>
            <ThemedText type="title" style={styles.titleLight}>
              {tableCode ? `Заказы стола ${tableCode}` : 'Все заказы'}
            </ThemedText>
            <ThemedText type="default" style={styles.muted}>
              Отслеживайте статус ваших заказов в реальном времени
            </ThemedText>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="time" size={24} color="#0ea5e9" />
              <ThemedText type="title" style={styles.statNumber}>{stats.active}</ThemedText>
              <ThemedText type="default" style={styles.statLabel}>Активных</ThemedText>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle" size={24} color="#10b981" />
              <ThemedText type="title" style={styles.statNumber}>{stats.ready}</ThemedText>
              <ThemedText type="default" style={styles.statLabel}>Готово</ThemedText>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="restaurant" size={24} color="#6366f1" />
              <ThemedText type="title" style={styles.statNumber}>{stats.completed}</ThemedText>
              <ThemedText type="default" style={styles.statLabel}>Подано</ThemedText>
            </View>
          </View>

          {displayOrders.length === 0 ? (
            <ThemedView style={styles.emptyCard}>
              <Ionicons name="receipt-outline" size={48} color="#6b7280" />
              <ThemedText type="subtitle" style={styles.emptyTitle}>
                Нет заказов
              </ThemedText>
              <ThemedText type="default" style={styles.muted}>
                {tableCode ? 'Заказы для этого стола появятся здесь' : 'Активные заказы появятся здесь'}
              </ThemedText>
            </ThemedView>
          ) : (
            displayOrders.map((order) => (
              <ThemedView key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <ThemedText type="defaultSemiBold" style={styles.orderId}>
                      {order.id}
                    </ThemedText>
                    <ThemedText type="default" style={styles.muted}>
                      Стол {order.tableCode} • {new Date(order.createdAt).toLocaleString()}
                    </ThemedText>
                  </View>
                  <Tag text={statusLabel(order.status)} color={statusColor(order.status)} />
                </View>

                <View style={styles.itemsList}>
                  {order.items.map((line, index) => (
                    <View key={index} style={styles.itemRow}>
                      <ThemedText type="default" style={styles.itemText}>
                        {line.quantity}× • {line.itemId}
                      </ThemedText>
                    </View>
                  ))}
                </View>

                <View style={styles.orderFooter}>
                  <ThemedText type="defaultSemiBold" style={styles.totalText}>
                    Сумма: {order.total.toFixed(2)} $
                  </ThemedText>
                  {order.note && (
                    <ThemedText type="default" style={styles.noteText}>
                      Примечание: {order.note}
                    </ThemedText>
                  )}
                </View>
              </ThemedView>
            ))
          )}
        </ScrollView>
        <BottomDock />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0b1220' },
  screen: { padding: 16, gap: 16 },
  header: { marginBottom: 8 },
  titleLight: { color: '#f8fafc', fontSize: 28, lineHeight: 32 },
  muted: { color: '#9ca3af' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statNumber: { color: '#f8fafc', fontSize: 24, marginVertical: 4 },
  statLabel: { color: '#cbd5e1', fontSize: 12 },
  emptyCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  emptyTitle: { color: '#f8fafc', textAlign: 'center' },
  orderCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderId: { color: '#f8fafc', fontSize: 16 },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  itemsList: { gap: 4 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between' },
  itemText: { color: '#e5e7eb', flex: 1 },
  orderFooter: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 12 },
  totalText: { color: '#f8fafc', fontSize: 16 },
  noteText: { color: '#9ca3af', fontSize: 14, marginTop: 4 },
});