import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomDock } from '@/components/bottom-dock';

const faq = [
  {
    q: 'Как оплатить?',
    a: 'После отправки заказа подойдите к кассе или оплатите у официанта. Онлайн-оплата появится в следующем апдейте.',
  },
  {
    q: 'Можно поменять стол?',
    a: 'Да, отсканируйте новый QR или введите код стола вручную — активные заказы сохранятся.',
  },
  {
    q: 'Где статус моего заказа?',
    a: 'На главной странице в блоке “Активные заказы по столу”. Там же обновления этапов “Готовится/Готов”.',
  },
  {
    q: 'Нет камеры или она не работает',
    a: 'Введите код стола вручную. Если камера заблокирована — откройте настройки > Приложение > Камера: Разрешить.',
  },
];

export default function HelpScreen() {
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
              Помощь
            </ThemedText>
            <ThemedText type="default" style={styles.muted}>
              Частые вопросы и быстрые контакты зала.
            </ThemedText>
          </View>

          <ThemedView style={styles.card}>
            <View style={styles.row}>
              <Ionicons name="call" size={20} color="#22c55e" />
              <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                Позвать официанта
              </ThemedText>
            </View>
            <ThemedText type="default" style={styles.muted}>
              Скажите номер стола, мы подойдем в течение пары минут.
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.card}>
            <View style={styles.row}>
              <Ionicons name="chatbubbles" size={20} color="#60a5fa" />
              <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                Связаться с бариста
              </ThemedText>
            </View>
            <ThemedText type="default" style={styles.muted}>
              На баре всегда есть человек, который поможет с аллергиями и подбором кофе.
            </ThemedText>
          </ThemedView>

          {faq.map((item) => (
            <ThemedView key={item.q} style={styles.card}>
              <ThemedText type="defaultSemiBold" style={styles.titleLight}>
                {item.q}
              </ThemedText>
              <ThemedText type="default" style={styles.muted}>
                {item.a}
              </ThemedText>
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
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titleLight: { color: '#e5e7eb' },
  muted: { color: '#94a3b8' },
});
