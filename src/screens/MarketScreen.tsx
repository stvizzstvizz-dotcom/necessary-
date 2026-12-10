import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from 'react-native';
import { fadeIn } from '../utils/animations';
import { useTheme } from '../utils/theme';

const MARKET_ITEMS = [
  {
    id: '1',
    icon: '💸',
    title: 'Orbiting Money Sticker',
    badge: 'ЛИМИТ',
    supply: '10 000 шт. • На аватарку',
    price: '100 ★',
    category: 'stickers',
  },
  {
    id: '2',
    icon: '🎁',
    title: 'Liquid Glass Gift',
    badge: 'РЕДКИЙ',
    supply: 'Комиссия перепродажи 10%',
    price: '250 ★',
    category: 'gifts',
  },
  {
    id: '3',
    icon: '💎',
    title: 'Purple Aura Frame',
    badge: 'НОВИНКА',
    supply: 'Неоновая рамка профиля',
    price: '180 ★',
    category: 'stickers',
  },
];

const CATEGORIES = [
  { id: 'all', label: 'Все' },
  { id: 'stickers', label: 'Стикеры' },
  { id: 'gifts', label: 'Подарки' },
];

export default function MarketScreen() {
  const theme = useTheme();
  const [category, setCategory] = useState('all');
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeIn(opacity, 220);
  }, []);

  const items = MARKET_ITEMS.filter(
    (item) => category === 'all' || item.category === category
  );

  const renderItem = ({ item }: { item: typeof MARKET_ITEMS[0] }) => (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: theme.glow }]}>
        <Text style={styles.iconText}>{item.icon}</Text>
      </View>

      <View style={styles.cardInfo}>
        <View style={styles.titleRow}>
          <Text style={styles.itemTitle} numberOfLines={1}>
            {item.title}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <View style={[styles.rarityBadge, { backgroundColor: theme.glow }]}>
            <Text style={styles.rarityText}>{item.badge}</Text>
          </View>
          <Text style={styles.itemSupply} numberOfLines={1}>
            {item.supply}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.buyButton, { backgroundColor: theme.accent }]}
        activeOpacity={0.8}
        onPress={() => Alert.alert('Маркет', `Выбран: ${item.title} (${item.price})`)}
      >
        <Text style={styles.buyText}>{item.price}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Animated.View
      style={[styles.container, { backgroundColor: theme.bg, opacity }]}
    >
      <Text style={styles.headerTitle}>Маркет</Text>

      <View
        style={[
          styles.balanceCard,
          { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
        ]}
      >
        <View>
          <Text style={styles.balanceLabel}>Твой баланс</Text>
          <Text style={styles.balanceValue}>1 250 ★</Text>
        </View>
        <TouchableOpacity
          style={[styles.promoButton, { backgroundColor: theme.accent }]}
          onPress={() => Alert.alert('Промокод', 'Ввод промокода ONEUSER1 скоро будет доступен')}
        >
          <Text style={styles.promoButtonText}>Промокод</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.categoriesRow}>
        {CATEGORIES.map((c) => {
          const active = category === c.id;
          return (
            <TouchableOpacity
              key={c.id}
              onPress={() => setCategory(c.id)}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? theme.accent : theme.cardBg,
                  borderColor: active ? theme.accent : theme.cardBorder,
                },
              ]}
            >
              <Text style={[styles.catText, active && styles.catTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        removeClippedSubviews={true}
        maxToRenderPerBatch={8}
        windowSize={5}
        initialNumToRender={10}
        updateCellsBatchingPeriod={50}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 56,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 14,
  },
  balanceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    marginBottom: 4,
  },
  balanceValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  promoButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  promoButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  categoriesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  catText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
  },
  catTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 24,
  },
  cardInfo: {
    flex: 1,
    marginRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  itemTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rarityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  rarityText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '700',
  },
  itemSupply: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 12,
    flex: 1,
  },
  buyButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  buyText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
