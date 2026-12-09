import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Switch, TouchableOpacity, TextInput, StyleSheet, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';
import { LANGUAGES } from '../lib/i18n';
import { useTheme, BACKGROUNDS } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';
import { OrbitingAvatar } from '../components/OrbitingAvatar';
import {
  createBot, createCustomChatEmoji, blockUser, changePassword, clearAppCache, clearUserChats,
} from './ExtraModules';

export const SettingsScreen = ({ currentUser, setCurrentUser, onLogout }: any) => {
  const {
    background, setBackground,
    liquidGlass, setLiquidGlass,
    boldText, setBoldText,
    compactMode, setCompactMode,
    animationsEnabled, setAnimationsEnabled,
    lang, setLang, t, scale, isLight,
  } = useTheme();

  const textColor = isLight ? '#0F172A' : '#F8FAFC';

  // Профиль
  const [displayName, setDisplayName] = useState(currentUser.display_name);
  const [username, setUsername] = useState(currentUser.username);
  const [avatarUri, setAvatarUri] = useState(currentUser.avatar_url);
  const [orbitStickers, setOrbitStickers] = useState<string[]>([]);

  // Уведомления
  const [pushEnabled, setPushEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [previewEnabled, setPreviewEnabled] = useState(true);

  // Приватность, боты, стикеры, устройства
  const [blockTarget, setBlockTarget] = useState('');
  const [newPass, setNewPass] = useState('');
  const [botName, setBotName] = useState('');
  const [botUser, setBotUser] = useState('');
  const [emojiCode, setEmojiCode] = useState('');
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from('user_sessions')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('last_active', { ascending: false })
      .then(({ data }) => setSessions(data || []));

    supabase
      .from('user_stickers')
      .select('market_stickers(icon)')
      .eq('owner_id', currentUser.id)
      .eq('is_orbiting', true)
      .then(({ data }) => {
        if (data) {
          setOrbitStickers(data.map((d: any) => d.market_stickers?.icon).filter(Boolean));
        }
      });
  }, [currentUser.id]);

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled) {
      const uri = res.assets[0].uri;
      setAvatarUri(uri);
      await supabase.from('users').update({ avatar_url: uri }).eq('id', currentUser.id);
    }
  };

  const saveProfile = async () => {
    const cleanNew = username.trim().replace(/^@/, '').toLowerCase();
    const updates: any = { display_name: displayName.trim() };

    if (cleanNew !== currentUser.username) {
      const lastChange = new Date(currentUser.username_updated_at).getTime();
      const daysPassed = (Date.now() - lastChange) / (1000 * 60 * 60 * 24);

      if (daysPassed < 7) {
        const left = Math.ceil(7 - daysPassed);
        return Alert.alert(
          'Ограничение',
          `Менять @username можно раз в 7 дней. Осталось: ${left} дн.`
        );
      }
      updates.username = cleanNew;
      updates.username_updated_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', currentUser.id)
      .select()
      .single();

    if (error) return Alert.alert('Ошибка', 'Этот @username уже занят');
    setCurrentUser(data);
    Alert.alert('Сохранено', 'Профиль обновлён');
  };

  const terminateSession = async (sessionId: string) => {
    await supabase.from('user_sessions').delete().eq('id', sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 110, gap: 14 }}>
      <Text style={[styles.pageTitle, { color: textColor, fontSize: 24 * scale }]}>{t('settings')}</Text>

      {/* 1. ПРОФИЛЬ И ОРБИТАЛЬНЫЕ СТИКЕРЫ */}
      <GlassCard style={{ gap: 10, alignItems: 'center' }}>
        <TouchableOpacity onPress={pickAvatar}>
          <OrbitingAvatar avatarUrl={avatarUri} orbitingStickers={orbitStickers} size={88 * scale} />
        </TouchableOpacity>
        <Text style={{ color: '#60A5FA', fontSize: 13 * scale }}>Нажмите на фото, чтобы сменить</Text>

        <View style={{ width: '100%', gap: 8 }}>
          <Text style={styles.label}>Визуальное имя</Text>
          <TextInput
            style={[styles.input, { color: textColor, fontSize: 14 * scale }]}
            value={displayName}
            onChangeText={setDisplayName}
          />
          <Text style={styles.label}>@username (раз в 7 дней)</Text>
          <TextInput
            style={[styles.input, { color: textColor, fontSize: 14 * scale }]}
            value={username}
            autoCapitalize="none"
            onChangeText={setUsername}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
            <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 14 * scale }}>Сохранить профиль</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* 2. ОФОРМЛЕНИЕ */}
      <GlassCard style={{ gap: 12 }}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: 16 * scale }]}>{t('appearance')}</Text>

        <View style={styles.switchRow}>
          <Text style={{ color: textColor, fontSize: 14 * scale }}>{t('liquidGlass')}</Text>
          <Switch value={liquidGlass} onValueChange={setLiquidGlass} />
        </View>
        <View style={styles.switchRow}>
          <Text style={{ color: textColor, fontSize: 14 * scale }}>Жирный шрифт</Text>
          <Switch value={boldText} onValueChange={setBoldText} />
        </View>
        <View style={styles.switchRow}>
          <Text style={{ color: textColor, fontSize: 14 * scale }}>Компактный режим</Text>
          <Switch value={compactMode} onValueChange={setCompactMode} />
        </View>
        <View style={styles.switchRow}>
          <Text style={{ color: textColor, fontSize: 14 * scale }}>{t('animations')}</Text>
          <Switch value={animationsEnabled} onValueChange={setAnimationsEnabled} />
        </View>

        <Text style={styles.label}>Задний фон</Text>
        <View style={styles.chipGrid}>
          {BACKGROUNDS.map((bg) => (
            <TouchableOpacity
              key={bg.id}
              onPress={() => setBackground(bg)}
              style={[
                styles.chip,
                { backgroundColor: bg.colors[0] },
                background.id === bg.id && styles.chipActive,
              ]}
            >
              <Text style={{ color: bg.id === 'solid_light' ? '#000' : '#FFF', fontSize: 11 * scale }}>
                {bg.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </GlassCard>

      {/* 3. ЯЗЫК */}
      <GlassCard style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: 16 * scale }]}>Язык / Language</Text>
        <View style={styles.chipGrid}>
          {LANGUAGES.map((l) => (
            <TouchableOpacity
              key={l.code}
              onPress={() => setLang(l.code)}
              style={[styles.chip, { backgroundColor: 'rgba(148,163,184,0.15)' }, lang === l.code && styles.chipActive]}
            >
              <Text style={{ color: textColor, fontSize: 12 * scale }}>{l.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </GlassCard>

      {/* 4. УВЕДОМЛЕНИЯ */}
      <GlassCard style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: 16 * scale }]}>Уведомления</Text>
        <View style={styles.switchRow}>
          <Text style={{ color: textColor, fontSize: 14 * scale }}>Push-уведомления</Text>
          <Switch value={pushEnabled} onValueChange={setPushEnabled} />
        </View>
        <View style={styles.switchRow}>
          <Text style={{ color: textColor, fontSize: 14 * scale }}>Звук сообщений</Text>
          <Switch value={soundEnabled} onValueChange={setSoundEnabled} />
        </View>
        <View style={styles.switchRow}>
          <Text style={{ color: textColor, fontSize: 14 * scale }}>Текст на экране блокировки</Text>
          <Switch value={previewEnabled} onValueChange={setPreviewEnabled} />
        </View>
      </GlassCard>

      {/* 5. КОНФИДЕНЦИАЛЬНОСТЬ (ЧС И ПАРОЛЬ) */}
      <GlassCard style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: 16 * scale }]}>{t('privacy')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            style={[styles.input, { flex: 1, color: textColor }]}
            placeholder="@username в ЧС"
            placeholderTextColor="#8892A6"
            autoCapitalize="none"
            value={blockTarget}
            onChangeText={setBlockTarget}
          />
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => { blockUser(currentUser.id, blockTarget); setBlockTarget(''); }}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>В ЧС</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            style={[styles.input, { flex: 1, color: textColor }]}
            placeholder="Новый пароль"
            placeholderTextColor="#8892A6"
            secureTextEntry
            value={newPass}
            onChangeText={setNewPass}
          />
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => { changePassword(currentUser.id, newPass); setNewPass(''); }}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>Сменить</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* 6. БОТЫ И СВОИ СТИКЕРЫ ДЛЯ ЧАТА */}
      <GlassCard style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: 16 * scale }]}>{t('bots')} & Эмодзи</Text>
        <TextInput
          style={[styles.input, { color: textColor }]}
          placeholder="Имя бота"
          placeholderTextColor="#8892A6"
          value={botName}
          onChangeText={setBotName}
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            style={[styles.input, { flex: 1, color: textColor }]}
            placeholder="@my_helper_bot"
            placeholderTextColor="#8892A6"
            autoCapitalize="none"
            value={botUser}
            onChangeText={setBotUser}
          />
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => { createBot(currentUser.id, botName, botUser); setBotName(''); setBotUser(''); }}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>Создать</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          <TextInput
            style={[styles.input, { flex: 1, color: textColor }]}
            placeholder="Код стикера (напр. cat)"
            placeholderTextColor="#8892A6"
            autoCapitalize="none"
            value={emojiCode}
            onChangeText={setEmojiCode}
          />
          <TouchableOpacity
            style={[styles.smallBtn, { backgroundColor: '#10B981' }]}
            onPress={() => { createCustomChatEmoji(currentUser.id, emojiCode || 'emoji'); setEmojiCode(''); }}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>+ Стикер</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* 7. ДАННЫЕ И ПАМЯТЬ */}
      <GlassCard style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: 16 * scale }]}>{t('storage')}</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity style={[styles.saveBtn, { flex: 1, backgroundColor: '#475569' }]} onPress={clearAppCache}>
            <Text style={{ color: '#FFF', fontWeight: '600' }}>{t('clearCache')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.saveBtn, { flex: 1, backgroundColor: '#DC2626' }]}
            onPress={() => clearUserChats(currentUser.id)}
          >
            <Text style={{ color: '#FFF', fontWeight: '600' }}>{t('clearChats')}</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* 8. УСТРОЙСТВА */}
      <GlassCard style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: 16 * scale }]}>
          Устройства ({sessions.length})
        </Text>
        {sessions.map((s) => (
          <View key={s.id} style={styles.sessionRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: textColor, fontWeight: '600', fontSize: 14 * scale }}>{s.device_name}</Text>
              <Text style={{ color: '#8892A6', fontSize: 12 * scale }}>
                Активность: {new Date(s.last_active).toLocaleDateString()}
              </Text>
            </View>
            <TouchableOpacity onPress={() => terminateSession(s.id)}>
              <Text style={{ color: '#EF4444', fontSize: 12 * scale }}>Завершить</Text>
            </TouchableOpacity>
          </View>
        ))}
      </GlassCard>

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Text style={{ color: '#EF4444', fontWeight: '700' }}>Выйти из аккаунта</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 54 },
  pageTitle: { fontWeight: '800' },
  sectionTitle: { fontWeight: '700', marginBottom: 4 },
  label: { color: '#8892A6', fontSize: 12 },
  input: {
    backgroundColor: 'rgba(148,163,184,0.12)',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.2)',
  },
  saveBtn: { backgroundColor: '#3B82F6', padding: 12, borderRadius: 10, alignItems: 'center' },
  smallBtn: { backgroundColor: '#3B82F6', paddingHorizontal: 14, justifyContent: 'center', borderRadius: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:
