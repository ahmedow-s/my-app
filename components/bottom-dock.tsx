import { StyleSheet, View, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';

import { ThemedText } from '@/components/themed-text';

type DockItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
};

const items: DockItem[] = [
  { label: 'Меню', icon: 'restaurant', route: '/' },
  { label: 'Акции', icon: 'pricetag', route: '/promo' },
  { label: 'Заказы', icon: 'receipt', route: '/orders' },
  { label: 'Помощь', icon: 'help-circle', route: '/help' },
];

export function BottomDock() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <LinearGradient
      colors={['rgba(11,18,32,0.9)', 'rgba(11,18,32,0.95)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.wrap}>
      <View style={styles.bar}>
        {items.map((item) => {
          const active = pathname === item.route || (item.route === '/' && pathname === '/(tabs)');
          return (
            <Pressable
              key={item.route}
              style={[styles.btn, active && styles.btnActive]}
              onPress={() => router.push(item.route as any)}>
              <Ionicons
                name={item.icon}
                size={20}
                color={active ? '#f8fafc' : '#cbd5e1'}
              />
              <ThemedText
                type="defaultSemiBold"
                style={[styles.label, { color: active ? '#f8fafc' : '#cbd5e1' }]}>
                {item.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 6,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(17,24,39,0.95)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  btn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
  },
  btnActive: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  label: { fontSize: 12 },
});
