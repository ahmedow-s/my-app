import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomDock } from '@/components/bottom-dock';

const promos = [
  {
    title: '−20% на второй кофе',
    desc: 'Каждый будний день до 12:00. Просто покажите баристе код “MORNING”.',
    icon: 'sunny',
    color: '#22d3ee',
  },
  {
    title: 'Счастливый стол',
    desc: 'Раз в час выбираем случайный стол — десерт в подарок. Следите за экраном!',
    icon: 'sparkles',
    color: '#a855f7',
  },
  {
    title: 'Комбо ланч 11.9$',
    desc: 'Суп дня + салат + фильтр. Будни 12:00–16:00.',
    icon: 'restaurant',
    color: '#f59e0b',
  },
  {
    title: 'Матча тоник 1+1',
    desc: 'Возьмите два — заплатите за один. Идеально для встречи друзей.',
    icon: 'leaf',
    color: '#10b981',
  },
];

export default function PromoScreen() {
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
              Акции и бонусы
            </ThemedText>
            <ThemedText type="default" style={styles.muted}>
              Обновляем каждую неделю. Покажите баристе экран акции.
            </ThemedText>
          </View>
          {promos.map((promo) => (
            <ThemedView key={promo.title} style={styles.card}>
              <View style={[styles.iconBubble, { backgroundColor: promo.color + '33' }]}>
                <Ionicons name={promo.icon as any} size={22} color={promo.color} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                  {promo.title}
                </ThemedText>
                <ThemedText type="default" style={styles.muted}>
                  {promo.desc}
                </ThemedText>
              </View>
            </ThemedView>
          ))}
        </ScrollView>
        <BottomDock />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0b1220' },
  screen: { padding: 16, gap: 12 },
  header: { gap: 6, marginBottom: 4 },
  card: {
    backgroundColor: 'rgba(17,24,39,0.9)',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBubble: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleLight: { color: '#e5e7eb' },
  muted: { color: '#94a3b8' },
});
