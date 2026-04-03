import { useEffect, useMemo, useState } from 'react';
import { BarCodeScanner } from 'expo-barcode-scanner';
import type { BarCodeScannerResult } from 'expo-barcode-scanner';
import { useRouter } from 'expo-router';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useCafe } from '@/contexts/CafeContext';
import { BottomDock } from '@/components/bottom-dock';
import { MenuCard } from '@/components/menu-card';

export default function GuestScreen() {
  const router = useRouter();
  const {
    menu,
    cart,
    cartTotal,
    tableCode,
    tableOrders,
    addToCart,
    updateCartItem,
    setTableCode,
    placeOrder,
  } = useCafe();

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [manualCode, setManualCode] = useState(tableCode);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (scannerOpen && hasPermission === null) {
      BarCodeScanner.requestPermissionsAsync().then(({ status }) =>
        setHasPermission(status === 'granted')
      );
    }
  }, [scannerOpen, hasPermission]);

  useEffect(() => {
    setManualCode(tableCode);
  }, [tableCode]);

  const groupedMenu = useMemo(() => {
    return menu.reduce<Record<string, typeof menu>>((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {});
  }, [menu]);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredMenu = useMemo(() => {
    if (!selectedCategory) return groupedMenu;
    const filtered: Record<string, typeof menu> = {};
    if (groupedMenu[selectedCategory]) {
      filtered[selectedCategory] = groupedMenu[selectedCategory];
    }
    return filtered;
  }, [groupedMenu, selectedCategory]);

  const categories = useMemo(() => Object.keys(groupedMenu), [groupedMenu]);

  const handleScan = ({ data }: BarCodeScannerResult) => {
    setTableCode(data.trim());
    setManualCode(data.trim());
    setScannerOpen(false);
  };

  const handlePlaceOrder = () => {
    const order = placeOrder(note);
    if (order) {
      Alert.alert('Заказ оформлен', `Номер: ${order.id}\nСтол: ${order.tableCode}`);
      setNote('');
    } else {
      Alert.alert('Сначала выберите стол и добавьте позиции');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={['#0b1220', '#0b1220', '#0f172a']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={[styles.screen, { paddingBottom: 110 }]}>
          <View style={styles.hero}>
            <View style={styles.heroBadge}>
              <Ionicons name="sparkles" color="#fff" size={16} />
              <ThemedText type="defaultSemiBold" style={styles.heroBadgeText}>
                Новый заказ за минуту
              </ThemedText>
            </View>
            <ThemedText type="title" style={styles.heroTitle}>
              Меню кафе
            </ThemedText>
            <ThemedText type="default" style={styles.heroSubtitle}>
              Сканируйте QR на столе, собирайте заказ и отправляйте его на кухню без ожидания официанта.
            </ThemedText>
            <View style={styles.quickRow}>
              <Pressable style={styles.quickCard} onPress={() => router.push('/promo')}>
                <Ionicons name="pricetag" size={22} color="#f8fafc" />
                <ThemedText type="defaultSemiBold" style={styles.quickText}>
                  Акции
                </ThemedText>
              </Pressable>
              <Pressable style={styles.quickCard} onPress={() => router.push('/help')}>
                <Ionicons name="help-circle" size={22} color="#f8fafc" />
                <ThemedText type="defaultSemiBold" style={styles.quickText}>
                  Поддержка
                </ThemedText>
              </Pressable>
            </View>
          </View>

          <View style={styles.filtersRow}>
            <Pressable
              style={[styles.filterButton, !selectedCategory && styles.filterButtonActive]}
              onPress={() => setSelectedCategory(null)}>
              <ThemedText type="defaultSemiBold" style={[styles.filterText, !selectedCategory && styles.filterTextActive]}>
                Все
              </ThemedText>
            </Pressable>
            {categories.map((category) => (
              <Pressable
                key={category}
                style={[styles.filterButton, selectedCategory === category && styles.filterButtonActive]}
                onPress={() => setSelectedCategory(selectedCategory === category ? null : category)}>
                <ThemedText type="defaultSemiBold" style={[styles.filterText, selectedCategory === category && styles.filterTextActive]}>
                  {category}
                </ThemedText>
              </Pressable>
            ))}
          </View>

          <ThemedView style={styles.card}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Сканирование стола
              </ThemedText>
              {tableCode ? (
                <Tag color="#10b981" text={`Стол: ${tableCode}`} />
              ) : (
                <Tag color="#f97316" text="Стол не выбран" />
              )}
            </View>

            <Pressable
              onPress={() => setScannerOpen((prev) => !prev)}
              style={[styles.scanButton, scannerOpen && styles.scanButtonActive]}>
              <Ionicons name="qr-code-outline" size={20} color="#0f172a" />
              <ThemedText type="defaultSemiBold" style={styles.scanButtonText}>
                {scannerOpen ? 'Остановить сканер' : 'Открыть сканер'}
              </ThemedText>
            </Pressable>

            {scannerOpen && (
              <View style={styles.scannerBox}>
                {hasPermission === false ? (
                  <ThemedText type="default" style={styles.muted}>
                    Доступ к камере не разрешен. Проверьте настройки.
                  </ThemedText>
                ) : (
                  <BarCodeScanner
                    onBarCodeScanned={handleScan}
                    style={StyleSheet.absoluteFillObject}
                  />
                )}
              </View>
            )}

            <View style={styles.manualRow}>
              <TextInput
                value={manualCode}
                onChangeText={setManualCode}
                placeholder="Код стола вручную"
                placeholderTextColor="#9ca3af"
                style={styles.input}
              />
              <Pressable
                style={[styles.primaryButton, !manualCode && styles.buttonDisabled]}
                onPress={() => manualCode && setTableCode(manualCode.trim())}
                disabled={!manualCode}>
                <ThemedText type="defaultSemiBold" style={styles.primaryButtonText}>
                  Сохранить
                </ThemedText>
              </Pressable>
            </View>
          </ThemedView>

          {Object.entries(filteredMenu).map(([category, items]) => (
            <ThemedView key={category} style={styles.card}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                {category}
              </ThemedText>
              {items.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  onAdd={() => addToCart(item.id)}
                />
              ))}
            </ThemedView>
          ))}

          <ThemedView style={styles.card}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Корзина
            </ThemedText>
            {cart.length === 0 ? (
              <ThemedText type="default" style={styles.muted}>
                Пока пусто. Добавьте позиции из меню.
              </ThemedText>
            ) : (
              cart.map((line) => {
                const item = menu.find((i) => i.id === line.itemId);
                if (!item) return null;
                return (
                  <View key={line.itemId} style={styles.cartRow}>
                    <View style={{ flex: 1 }}>
                      <ThemedText type="defaultSemiBold" style={styles.menuTitle}>
                        {item.name}
                      </ThemedText>
                      <ThemedText type="default" style={styles.muted}>
                        {(item.price * line.quantity).toFixed(2)} $
                      </ThemedText>
                    </View>
                    <View style={styles.stepper}>
                      <Pressable
                        onPress={() => updateCartItem(line.itemId, line.quantity - 1)}
                        style={styles.stepperButton}>
                        <Ionicons name="remove" size={18} color="#0f172a" />
                      </Pressable>
                      <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
                        {line.quantity}
                      </ThemedText>
                      <Pressable
                        onPress={() => updateCartItem(line.itemId, line.quantity + 1)}
                        style={styles.stepperButton}>
                        <Ionicons name="add" size={18} color="#0f172a" />
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}

            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Комментарий для кухни (опционально)"
              placeholderTextColor="#9ca3af"
              style={[styles.input, { marginTop: 12 }]}
            />

            <View style={styles.checkoutRow}>
              <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
                Итого: {cartTotal.toFixed(2)} $
              </ThemedText>
              <Pressable
                style={[
                  styles.primaryButton,
                  (cart.length === 0 || !tableCode) && styles.buttonDisabled,
                ]}
                onPress={handlePlaceOrder}
                disabled={cart.length === 0 || !tableCode}>
                <ThemedText type="defaultSemiBold" style={styles.primaryButtonText}>
                  Отправить заказ
                </ThemedText>
              </Pressable>
            </View>
          </ThemedView>

          <ThemedView style={styles.card}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Активные заказы по столу
            </ThemedText>
            {tableOrders.length === 0 ? (
              <ThemedText type="default" style={styles.muted}>
                Пока нет заказов для этого стола.
              </ThemedText>
            ) : (
              tableOrders.map((order) => (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderHeader}>
                    <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
                      {order.id}
                    </ThemedText>
                    <Tag text={statusLabel(order.status)} color={statusColor(order.status)} />
                  </View>
                  <ThemedText type="default" style={styles.muted}>
                    {new Date(order.createdAt).toLocaleTimeString()}
                  </ThemedText>
                  <View style={{ gap: 4, marginTop: 6 }}>
                    {order.items.map((line) => {
                      const item = menu.find((i) => i.id === line.itemId);
                      return (
                        <ThemedText key={line.itemId} type="default" style={styles.muted}>
                          {line.quantity} × {item?.name ?? 'Позиция'} —{' '}
                          {(item ? item.price * line.quantity : 0).toFixed(2)} $
                        </ThemedText>
                      );
                    })}
                  </View>
                  <ThemedText type="defaultSemiBold" style={{ marginTop: 6, color: '#e5e7eb' }}>
                    Сумма: {order.total.toFixed(2)} $
                  </ThemedText>
                  {order.note && (
                    <ThemedText type="default" style={styles.muted}>
                      Комментарий: {order.note}
                    </ThemedText>
                  )}
                </View>
              ))
            )}
          </ThemedView>
        </ScrollView>
        <BottomDock />
      </LinearGradient>
    </SafeAreaView>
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

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0b1220' },
  screen: {
    padding: 16,
    gap: 14,
  },
  hero: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 10,
    marginBottom: 6,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  heroBadgeText: { color: '#e5e7eb' },
  heroTitle: { color: '#f8fafc', fontSize: 28, lineHeight: 32 },
  heroSubtitle: { color: '#cbd5e1', lineHeight: 20 },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  quickCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
  },
  quickText: { color: '#f8fafc' },
  card: {
    borderRadius: 16,
    padding: 14,
    gap: 12,
    backgroundColor: 'rgba(17,24,39,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    shadowColor: '#0f172a',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { color: '#e5e7eb' },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#e0f2fe',
  },
  scanButtonActive: {
    backgroundColor: '#bfdbfe',
  },
  scanButtonText: { color: '#0f172a' },
  scannerBox: {
    height: 200,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
    backgroundColor: '#0f172a',
  },
  manualRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#1f2937',
    borderRadius: 12,
    padding: 14,
    color: '#e5e7eb',
    backgroundColor: '#111827',
  },
  primaryButton: {
    backgroundColor: Colors.light.tint,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  menuRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#1f2937',
  },
  menuTitle: { color: '#e5e7eb', fontSize: 16 },
  menuDesc: { color: '#94a3b8' },
  addButton: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    alignSelf: 'center',
  },
  addButtonText: {
    color: '#fff',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#1f2937',
    gap: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepperButton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    padding: 6,
  },
  checkoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 10,
  },
  orderCard: {
    borderWidth: 1,
    borderColor: '#1f2937',
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  muted: { color: '#94a3b8' },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterButtonActive: {
    backgroundColor: '#8b5cf6',
    borderColor: '#8b5cf6',
  },
  filterText: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  filterTextActive: {
    color: '#fff',
  },
});
