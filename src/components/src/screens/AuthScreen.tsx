import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as Device from 'expo-device';
import { supabase, hashString } from '../lib/supabase';
import { GlassCard } from '../components/GlassCard';

export const AuthScreen = ({ onAuthSuccess }: { onAuthSuccess: (user: any) => void }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [secretWord, setSecretWord] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const cleanUsername = (u: string) => u.trim().replace(/^@/, '').toLowerCase();

  const registerSession = async (userId: string) => {
    const deviceName = `${Device.modelName || 'iPhone'} • ${Device.osName || 'iOS'} ${Device.osVersion || ''}`;
    await supabase.from('user_sessions').insert({
      user_id: userId,
      device_name: deviceName,
      is_current: true,
    });
  };

  const handleSubmit = async () => {
    const uname = cleanUsername(username);
    if (!uname) return Alert.alert('Ошибка', 'Введите @username');

    if (mode === 'register') {
      if (password.length < 4 || !secretWord.trim()) {
        return Alert.alert('Ошибка', 'Пароль (от 4 символов) и кодовое слово обязательны');
      }
      const password_hash = await hashString(password);
      const secret_word_hash = await hashString(secretWord);

      const { data, error } = await supabase
        .from('users')
        .insert({
          username: uname,
          display_name: username.trim().replace(/^@/, ''),
          password_hash,
          secret_word_hash,
        })
        .select()
        .single();

      if (error) return Alert.alert('Ошибка', 'Этот @username уже занят');
      await registerSession(data.id);
      onAuthSuccess(data);
    }

    if (mode === 'login') {
      const password_hash = await hashString(password);
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', uname)
        .eq('password_hash', password_hash)
        .single();

      if (error || !data) return Alert.alert('Ошибка', 'Неверный @username или пароль');
      await registerSession(data.id);
      onAuthSuccess(data);
    }

    if (mode === 'reset') {
      const secret_word_hash = await hashString(secretWord);
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('username', uname)
        .eq('secret_word_hash', secret_word_hash)
        .single();

      if (!user) return Alert.alert('Ошибка', 'Кодовое слово не совпадает');
      const password_hash = await hashString(newPassword);
      await supabase.from('users').update({ password_hash }).eq('id', user.id);
      Alert.alert('Готово', 'Пароль обновлён! Теперь войдите.');
      setMode('login');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Necessary</Text>
      <GlassCard style={styles.card}>
        <Text style={styles.title}>
          {mode === 'login' ? 'Вход в аккаунт' : mode === 'register' ? 'Регистрация' : 'Сброс пароля'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="@username"
          placeholderTextColor="#8892A6"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />

        {mode !== 'reset' && (
          <TextInput
            style={styles.input}
            placeholder="Пароль"
            placeholderTextColor="#8892A6"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        )}

        {(mode === 'register' || mode === 'reset') && (
          <TextInput
            style={styles.input}
            placeholder="Кодовое слово (если забыл пароль)"
            placeholderTextColor="#8892A6"
            value={secretWord}
            onChangeText={setSecretWord}
          />
        )}

        {mode === 'reset' && (
          <TextInput
            style={styles.input}
            placeholder="Новый пароль"
            placeholderTextColor="#8892A6"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
        )}

        <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
          <Text style={styles.btnText}>
            {mode === 'login' ? 'Войти' : mode === 'register' ? 'Создать аккаунт' : 'Сменить пароль'}
          </Text>
        </TouchableOpacity>

        <View style={styles.links}>
          <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
            <Text style={styles.linkText}>
              {mode === 'login' ? 'Регистрация' : 'Уже есть аккаунт? Войти'}
            </Text>
          </TouchableOpacity>
          {mode === 'login' && (
            <TouchableOpacity onPress={() => setMode('reset')}>
              <Text style={styles.linkText}>Забыл пароль?</Text>
            </TouchableOpacity>
          )}
        </View>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#0B0E14' },
  brand: { fontSize: 34, fontWeight: '900', color: '#3B82F6', textAlign: 'center', marginBottom: 20 },
  card: { gap: 12 },
  title: { fontSize: 20, fontWeight: '700', color: '#FFF', marginBottom: 6, textAlign: 'center' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    color: '#FFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  btn: { backgroundColor: '#3B82F6', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  links: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  linkText: { color: '#60A5FA', fontSize: 13 },
});
