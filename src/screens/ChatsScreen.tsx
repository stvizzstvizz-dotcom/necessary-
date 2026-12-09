import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import { Search, Plus, Users, Megaphone, MessageCircle } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';

export const ChatsScreen = ({ currentUser, navigation }: any) => {
  const { scale, boldText, isLight, t } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [foundUsers, setFoundUsers] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newChatType, setNewChatType] = useState<'group' | 'channel'>('group');
  const [newChatTitle, setNewChatTitle] = useState('');

  const textColor = isLight ? '#0F172A' : '#F8FAFC';
  const weight = boldText ? '700' : '400';

  useEffect(() => {
    const clean = searchQuery.trim().replace(/^@/, '').toLowerCase();
    if (clean.length < 2) {
      setFoundUsers([]);
      return;
    }
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from('users')
        .select('id, username, display_name, avatar_url')
        .ilike('username', `%${clean}%`)
        .neq('id', currentUser.id)
        .limit(10);
      setFoundUsers(data || []);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadChats = async () => {
    const { data } = await supabase
      .from('chat_members')
      .select('chat_id, chats(id, type, title, username)')
      .eq('user_id', currentUser.id);
    if (data) setChats(data.map((item: any) => item.chats).filter(Boolean));
  };

  useEffect(() => { loadChats(); }, []);

  const startDirectChat = async (targetUser: any) => {
    const { data: chat } = await supabase
      .from('chats')
      .insert({ type: 'direct', title: targetUser.display_name, owner_id: currentUser.id })
      .select()
      .single();

    if (chat) {
      await supabase.from('chat_members').insert([
        { chat_id: chat.id, user_id: currentUser.id, role: 'owner' },
        { chat_id: chat.id, user_id: targetUser.id, role: 'member' },
      ]);
      setSearchQuery('');
      loadChats();
      navigation.navigate('ChatRoom', { chat, currentUser });
    }
  };

  const createGroupOrChannel = async () => {
    if (!newChatTitle.trim()) return Alert.alert('Ошибка', 'Введите название');
    const { data: chat } = await supabase
      .from('chats')
      .insert({ type: newChatType, title: newChatTitle.trim(), owner_id: currentUser.id })
      .select()
      .single();

    if (chat) {
      await supabase.from('chat_members').insert({
        chat_id: chat.id,
        user_id: currentUser.id,
        role: 'owner',
      });
      setNewChatTitle('');
      setModalVisible(false);
      loadChats();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: textColor, fontSize: 24 * scale }]}>{t('chats')}</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Plus color="#FFF" size={20 * scale} />
        </TouchableOpacity>
      </View>

      <GlassCard style={styles.searchBox}>
        <Search color="#8892A6" size={18 * scale} />
        <TextInput
          style={[styles.searchInput, { color: textColor, fontSize: 15 * scale, fontWeight: weight }]}
          placeholder="Поиск людей по @username..."
          placeholderTextColor="#8892A6"
          autoCapitalize="none"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </GlassCard>

      {foundUsers.length > 0 && (
        <View style={{ marginBottom: 14 }}>
          <Text style={styles.sectionLabel}>Найденные пользователи</Text>
          {foundUsers.map((u) => (
            <TouchableOpacity key={u.id} onPress={() => startDirectChat(u)} style={{ marginBottom: 8 }}>
              <GlassCard style={styles.row}>
                <View>
                  <Text style={{ color: textColor, fontSize: 16 * scale, fontWeight: '700' }}>
                    {u.display_name}
                  </Text>
                  <Text style={{ color: '#60A5FA', fontSize: 13 * scale }}>@{u.username}</Text>
                </View>
                <Text style={{ color: '#3B82F6', fontSize: 13 * scale }}>Написать →</Text>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{ marginBottom: 10 }}
            onPress={() => navigation.navigate('ChatRoom', { chat: item, currentUser })}
          >
            <GlassCard style={styles.row}>
              <View style={styles.iconCircle}>
                {item.type === 'channel' ? (
                  <Megaphone color="#FFF" size={18 * scale} />
                ) : item.type === 'group' ? (
                  <Users color="#FFF" size={18 * scale} />
                ) : (
                  <MessageCircle color="#FFF" size={18 * scale} />
                )}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: textColor, fontSize: 16 * scale, fontWeight: boldText ? '800' : '600' }}>
                  {item.title}
                </Text>
                <Text style={{ color: '#8892A6', fontSize: 12 * scale }}>
                  {item.type === 'channel' ? 'Канал' : item.type === 'group' ? 'Группа' : 'Личный чат'}
                </Text>
              </View>
            </GlassCard>
          </TouchableOpacity>
        )}
      />

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Создать</Text>
            <View style={styles.typeSwitch}>
              <TouchableOpacity
                style={[styles.typeBtn, newChatType === 'group' && styles.typeBtnActive]}
                onPress={() => setNewChatType('group')}
              >
                <Text style={{ color: '#FFF' }}>Группа</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, newChatType === 'channel' && styles.typeBtnActive]}
                onPress={() => setNewChatType('channel')}
              >
                <Text style={{ color: '#FFF' }}>Канал</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.modalInput}
              placeholder={newChatType === 'group' ? 'Название группы' : 'Название канала'}
              placeholderTextColor="#8892A6"
              value={newChatTitle}
              onChangeText={setNewChatTitle}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.typeBtn, { flex: 1 }]} onPress={() => setModalVisible(false)}>
                <Text style={{ color: '#FFF', textAlign: 'center' }}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, styles.typeBtnActive, { flex: 1 }]}
                onPress={createGroupOrChannel}
              >
                <Text style={{ color: '#FFF', textAlign: 'center', fontWeight: '700' }}>Создать</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 54 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerTitle: { fontWeight: '800' },
  addBtn: { backgroundColor: '#3B82F6', padding: 10, borderRadius: 14 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  searchInput: { flex: 1 },
  sectionLabel: { color: '#8892A6', fontSize: 12, marginBottom: 6, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 20 },
  modalCard: { gap: 12 },
  modalTitle: { color: '#FFF', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  typeSwitch: { flexDirection: 'row', gap: 8 },
  typeBtn: { flex: 1, padding: 10, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#3B82F6' },
  modalInput: { backgroundColor: 'rgba(255,255,255,0.08)', color: '#FFF', padding: 12, borderRadius: 10 },
});
