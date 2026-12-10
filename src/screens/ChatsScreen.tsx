import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { fadeIn } from '../utils/animations';
import { useTheme } from '../utils/theme';

const INITIAL_CHATS = [
  {
    id: '1',
    name: 'Necessary Bot',
    tag: 'BOT',
    lastMessage: 'Добро пожаловать в Necessary! Проверь маркет ★',
    time: '12:00',
    unread: 2,
    online: true,
    category: 'bots',
  },
  {
    id: '2',
    name: 'Избранное',
    tag: 'SAVED',
    lastMessage: 'Сохранённые сообщения и заметки',
    time: '11:45',
    unread: 0,
    online: false,
    category: 'personal',
  },
  {
    id: '3',
    name: 'Новости Necessary',
    tag: 'CHANNEL',
    lastMessage: 'Вышло обновление: новые фоны и стикеры!',
    time: '10:20',
    unread: 5,
    online: true,
    category: 'bots',
  },
];

const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'bots', label: 'Боты и каналы' },
  { id: 'personal', label: 'Личные' },
];

export default function ChatsScreen() {
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeIn(opacity, 220);
  }, []);

  const filteredChats = INITIAL_CHATS.filter((chat) => {
    const matchesFilter = activeFilter === 'all' || chat.category === activeFilter;
    const matchesSearch =
      chat.name.toLowerCase().includes(search.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const renderItem = ({ item }: { item: typeof INITIAL_CHATS[0] }) => (
    <TouchableOpacity
      style={[
        styles.chatCard,
        { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
      ]}
      activeOpacity={0.75}
    >
      <View style={styles.avatarWrap}>
        <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
          <Text style={styles.avatarText}>{item.name[0]}</Text>
        </View>
        {item.online && <View style={styles.onlineDot} />}
      </View>

      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <View style={styles.nameRow}>
            <Text style={styles.chatName} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={[styles.tagBadge, { backgroundColor: theme.glow }]}>
              <Text style={styles.tagText}>{item.tag}</Text>
            </View>
          </View>
          <Text style={styles.chatTime}>{item.time}</Text>
        </View>

        <View style={styles.bottomRow}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage}
          </Text>
          {item.unread > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: theme.accent }]}>
              <Text style={styles.unreadText}>{item.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <Animated.View
      style={[styles.container, { backgroundColor: theme.bg, opacity }]}
    >
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.headerTitle}>Чаты</Text>
          <Text style={styles.headerSub}>В сети • Necessary</Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: theme.glow, borderColor: theme.cardBorder }]}>
          <Text style={styles.statusPillText}>★ 1 250</Text>
        </View>
      </View>

      <TextInput
        style={[
          styles.searchInput,
          { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
        ]}
        placeholder="Поиск чатов и сообщений..."
        placeholderTextColor="rgba(255,255,255,0.45)"
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filtersRow}>
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              onPress={() => setActiveFilter(f.id)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isActive ? theme.accent : theme.cardBg,
                  borderColor: isActive ? theme.accent : theme.cardBorder,
                },
              ]}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filteredChats}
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
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.55)',
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  statusPillText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  searchInput: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 15,
    borderWidth: 1,
    marginBottom: 12,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingBottom: 24,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 13,
    marginBottom: 10,
    borderWidth: 1,
  },
  avatarWrap: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  onlineDot: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#0B0614',
  },
  chatInfo: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  chatName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  tagBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '700',
  },
  chatTime: {
    color: 'rgba(255, 255, 255, 0.45)',
    fontSize: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    color: 'rgba(255, 255, 255, 0.68)',
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
