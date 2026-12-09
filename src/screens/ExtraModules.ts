import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Crypto from 'expo-crypto';
import { Alert } from 'react-native';
import { supabase, hashString } from '../lib/supabase';

// 1. Создание бота (как в Telegram)
export async function createBot(ownerId: string, name: string, username: string) {
  const clean = username.trim().replace(/^@/, '').toLowerCase();
  if (!clean.endsWith('_bot')) {
    return Alert.alert('Ошибка', 'Юзернейм бота должен заканчиваться на _bot');
  }
  const apiToken = `${ownerId.slice(0, 8)}:${await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${clean}-${Date.now()}`
  )}`.slice(0, 48);

  const { data, error } = await supabase
    .from('bots')
    .insert({ owner_id: ownerId, name, username: clean, api_token: apiToken })
    .select()
    .single();

  if (error) return Alert.alert('Ошибка', 'Этот @username бота уже занят');
  Alert.alert('Бот создан!', `Ваш API Token:\n${data.api_token}`);
  return data;
}

// 2. Создание своего стикера/эмодзи для отправки в чатах
export async function createCustomChatEmoji(userId: string, shortcode: string) {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.6,
  });
  if (res.canceled) return null;

  const { data } = await supabase
    .from('custom_emojis')
    .insert({
      creator_id: userId,
      shortcode: `:${shortcode.replace(/:/g, '')}:`,
      image_url: res.assets[0].uri,
    })
    .select()
    .single();

  Alert.alert('Готово', `Стикер ${data.shortcode} добавлен и доступен в чатах!`);
  return data;
}

// 3. Конфиденциальность: Чёрный список и смена пароля
export async function blockUser(currentUserId: string, targetUsername: string) {
  const clean = targetUsername.trim().replace(/^@/, '').toLowerCase();
  const { data: target } = await supabase.from('users').select('id').eq('username', clean).single();
  if (!target) return Alert.alert('Ошибка', 'Пользователь не найден');

  await supabase.from('blacklist').upsert({ user_id: currentUserId, blocked_user_id: target.id });
  Alert.alert('Заблокирован', `@${clean} добавлен в чёрный список`);
}

export async function changePassword(userId: string, newPassword: string) {
  if (newPassword.length < 4) return Alert.alert('Ошибка', 'Минимум 4 символа');
  const password_hash = await hashString(newPassword);
  await supabase.from('users').update({ password_hash }).eq('id', userId);
  Alert.alert('Готово', 'Пароль успешно изменён');
}

// 4. Данные и память: очистка кэша и чатов
export async function clearAppCache() {
  const keys = await AsyncStorage.getAllKeys();
  const cacheKeys = keys.filter((k) => k.startsWith('cache_'));
  await AsyncStorage.multiRemove(cacheKeys);
  Alert.alert('Память очищена', `Удалено элементов кэша: ${cacheKeys.length}`);
}

export async function clearUserChats(userId: string) {
  await supabase.from('chat_members').delete().eq('user_id', userId);
  Alert.alert('Готово', 'История ваших чатов очищена');
}
