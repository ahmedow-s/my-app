import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags?: string[];
  spicy?: boolean;
  vegetarian?: boolean;
  available: boolean;
};

type MenuCardProps = {
  item: MenuItem;
  onAdd: () => void;
};

function Tag({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: color }]}>
      <ThemedText type="defaultSemiBold" style={{ color: '#fff', fontSize: 10 }}>
        {text}
      </ThemedText>
    </View>
  );
}

export function MenuCard({ item, onAdd }: MenuCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [opacityAnim]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradient}>
        <View style={styles.cardContent}>
          <View style={styles.leftSection}>
            <View style={styles.titleRow}>
              <ThemedText type="defaultSemiBold" style={styles.itemTitle}>
                {item.name}
              </ThemedText>
              {!item.available && (
                <Ionicons name="close-circle" size={16} color="#ef4444" />
              )}
            </View>
            <ThemedText type="default" style={styles.itemDesc}>
              {item.description}
            </ThemedText>
            <View style={styles.tagsRow}>
              <Tag text={`${item.price.toFixed(2)} $`} color="#8b5cf6" />
              {!item.available && <Tag text="Нет на сегодня" color="#ef4444" />}
              {item.spicy && <Tag text="острый" color="#f59e0b" />}
              {item.vegetarian && <Tag text="вегетарианское" color="#10b981" />}
              {item.tags?.slice(0, 2).map((tag) => (
                <Tag key={tag} text={tag} color="#6b7280" />
              ))}
            </View>
          </View>
          <Pressable
            disabled={!item.available}
            style={[
              styles.addButton,
              !item.available && styles.buttonDisabled,
            ]}
            onPress={onAdd}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}>
            <Ionicons
              name="add"
              size={20}
              color={item.available ? '#0f172a' : '#6b7280'}
            />
          </Pressable>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  gradient: {
    padding: 16,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  leftSection: {
    flex: 1,
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemTitle: {
    color: '#f8fafc',
    fontSize: 16,
    flex: 1,
  },
  itemDesc: {
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 18,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: '#8b5cf6',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#374151',
    shadowOpacity: 0,
    elevation: 0,
  },
});