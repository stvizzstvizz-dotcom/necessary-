import React, { useEffect, useRef } from 'react';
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

const MARKET_ITEMS = [
  { id: '1', title: 'Orbiting Money Sticker', supply: '10 000 шт.', price: '100 ★' },
  { id: '2', title: 'Liquid Glass Gift', supply: 'Лимитированный', price: '250 ★' },
];

export default function MarketScreen() {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeIn(opacity, 220);
  }, []);

  const renderItem = ({ item }: { item: typeof MARKET_ITEMS[0] }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemSupply}>{item.supply}</Text>
      </View>
      <TouchableOpacity
        style={styles.buyButton}
        activeOpacity={0.8}
        onPress={() => Alert.alert('Маркет', `Выбран: ${item.title} (${item.price})`)}
      >
        <Text style={styles.buyText}>{item.price}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Text style={styles.headerTitle}>Маркет</Text>
      <FlatList
        data={MARKET_ITEMS}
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
    backgroundColor: '#0A0A0F',
    paddingTop: 56,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemSupply: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 13,
  },
  buyButton: {
    backgroundColor: 'rgba(99, 102, 241, 0.85)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  buyText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
