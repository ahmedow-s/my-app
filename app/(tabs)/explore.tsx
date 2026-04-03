import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCafe } from '@/contexts/CafeContext';

type Status = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';

export default function ManagerScreen() {
  const {
    manager,
    loginManager,
    logoutManager,
    orders,
    menu,
    setMenuAvailability,
    updateOrderStatus,
  } = useCafe();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const metrics = useMemo(() => {
    const active = orders.filter((o) => o.status === 'pending' || o.status === 'preparing').length;
    const ready = orders.filter((o) => o.status === 'ready').length;
    const served = orders.filter((o) => o.status === 'served').length;
    const revenue = orders.reduce((sum, o) => sum + o.total, 0);
    return { active, ready, served, revenue };
  }, [orders]);

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [orders]
  );

  const handleLogin = () => {
    const ok = loginManager(pin);
    if (!ok) {
      setError('Неверный пин. Попробуйте еще раз.');
    } else {
      setError('');
      setPin('');
    }
  };

  if (!manager.loggedIn) {
    return (
      <SafeAreaView style={styles.safe}>
        <LinearGradient
          colors={['#0b1220', '#0b1220', '#0f172a']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.screen}>
            <ThemedView style={styles.card}>
              <ThemedText type="title" style={styles.titleLight}>
                Панель менеджера
              </ThemedText>
              <ThemedText type="default" style={styles.muted}>
                Введите служебный пин, чтобы управлять меню и заказами. Пин по умолчанию: 2049.
              </ThemedText>
              <TextInput
                value={pin}
                onChangeText={setPin}
                placeholder="PIN"
                placeholderTextColor="#9ca3af"
                secureTextEntry
                style={styles.input}
                keyboardType="number-pad"
              />
              {error ? (
                <ThemedText type="default" style={styles.error}>
                  {error}
                </ThemedText>
              ) : null}
              <Pressable
                style={[styles.primaryButton, !pin && styles.disabled]}
                onPress={handleLogin}
                disabled={!pin}>
                <ThemedText type="defaultSemiBold" style={styles.primaryText}>
                  Войти
                </ThemedText>
              </Pressable>
            </ThemedView>
          </ScrollView>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={['#0b1220', '#0b1220', '#0f172a']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.screen}>
          <ThemedView style={styles.card}>
            <View style={styles.headerRow}>
              <ThemedText type="title" style={styles.titleLight}>
                Панель менеджера
              </ThemedText>
              <Pressable style={styles.ghostButton} onPress={logoutManager}>
                <Ionicons name="log-out-outline" size={20} color="#e5e7eb" />
                <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                  Выйти
                </ThemedText>
              </Pressable>
            </View>
            <ThemedText type="default" style={styles.muted}>
              Следите за залом, отмечайте готовность блюд, выключайте позиции в один тап.
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.card}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle" style={styles.titleLight}>
                Статистика
              </ThemedText>
              <Tag text="live" color="#10b981" />
            </View>
            <View style={styles.metricsRow}>
              <Metric label="В работе" value={metrics.active} />
              <Metric label="Готовы" value={metrics.ready} />
              <Metric label="Поданы" value={metrics.served} />
              <Metric label="Выручка" value={`$${metrics.revenue.toFixed(2)}`} />
            </View>
          </ThemedView>

          <ThemedView style={styles.card}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle" style={styles.titleLight}>
                Очередь заказов
              </ThemedText>
              <Tag text="живой режим" color="#10b981" />
            </View>
            {sortedOrders.map((order) => (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                    {order.id} • Стол {order.tableCode}
                  </ThemedText>
                  <Tag text={statusLabel(order.status)} color={statusColor(order.status)} />
                </View>
                <ThemedText type="default" style={styles.muted}>
                  {new Date(order.createdAt).toLocaleTimeString()}
                </ThemedText>
                <View style={{ gap: 4, marginTop: 6 }}>
                  {order.items.map((line) => (
                    <ThemedText key={line.itemId} type="default" style={styles.muted}>
                      {line.quantity} × {line.itemId}
                    </ThemedText>
                  ))}
                </View>
                <View style={styles.orderFooter}>
                  <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                    Сумма: {order.total.toFixed(2)} $
                  </ThemedText>
                  <View style={styles.actionsRow}>
                    {order.status !== 'cancelled' && order.status !== 'served' ? (
                      <Pressable
                        style={styles.primaryButton}
                        onPress={() => updateOrderStatus(order.id, nextStatus(order.status))}>
                        <ThemedText type="defaultSemiBold" style={styles.primaryText}>
                          {statusActionLabel(order.status)}
                        </ThemedText>
                      </Pressable>
                    ) : null}
                    {order.status !== 'cancelled' && order.status !== 'served' ? (
                      <Pressable
                        style={styles.destructive}
                        onPress={() => updateOrderStatus(order.id, 'cancelled')}>
                        <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
                          Отмена
                        </ThemedText>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            ))}
          </ThemedView>

          <ThemedView style={styles.card}>
            <ThemedText type="subtitle" style={styles.titleLight}>
              Меню — наличие
            </ThemedText>
            {menu.map((item) => (
              <View key={item.id} style={styles.menuRow}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                    {item.name}
                  </ThemedText>
                  <ThemedText type="default" style={styles.muted}>
                    {item.price.toFixed(2)} $
                  </ThemedText>
                </View>
                <Switch
                  value={item.available}
                  onValueChange={(v) => setMenuAvailability(item.id, v)}
                  thumbColor={item.available ? '#10b981' : '#f8fafc'}
                  trackColor={{ true: '#bbf7d0', false: '#cbd5e1' }}
                />
              </View>
            ))}
          </ThemedView>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.metricBox}>
      <ThemedText type="default" style={{ color: '#e2e8f0' }}>
        {label}
      </ThemedText>
      <ThemedText type="title" style={{ color: '#f8fafc' }}>
        {value}
      </ThemedText>
    </View>
  );
}

function Tag({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: color }]}>
      <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
        {text}
      </ThemedText>
    </View>
  );
}

function statusLabel(status: Status) {
  switch (status) {
    case 'pending':
      return 'Принят';
    case 'preparing':
      return 'Готовится';
    case 'ready':
      return 'Готов';
    case 'served':
      return 'Подан';
    case 'cancelled':
      return 'Отменен';
  }
}

function statusColor(status: Status) {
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

function nextStatus(status: Status): Status {
  switch (status) {
    case 'pending':
      return 'preparing';
    case 'preparing':
      return 'ready';
    case 'ready':
      return 'served';
    default:
      return status;
  }
}

function statusActionLabel(status: Status) {
  switch (status) {
    case 'pending':
      return 'В работу';
    case 'preparing':
      return 'Готов';
    case 'ready':
      return 'Подан';
    default:
      return '';
  }
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0b1220' },
  screen: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: 'rgba(17,24,39,0.9)',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    shadowColor: '#0f172a',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderCard: {
    borderWidth: 1,
    borderColor: '#1f2937',
    borderRadius: 12,
    padding: 10,
    gap: 6,
    marginTop: 6,
    backgroundColor: '#0f172a',
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderFooter: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  primaryText: {
    color: '#fff',
  },
  destructive: {
    backgroundColor: '#dc2626',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  ghostButton: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#1f2937',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  input: {
    borderWidth: 1,
    borderColor: '#1f2937',
    borderRadius: 12,
    padding: 14,
    color: '#e5e7eb',
    backgroundColor: '#111827',
  },
  disabled: {
    opacity: 0.5,
  },
  muted: { color: '#94a3b8' },
  titleLight: { color: '#e5e7eb' },
  error: { color: '#f87171' },
});
