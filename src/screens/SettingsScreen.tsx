import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from 'react-native';
import { supabase } from '../lib/supabase';
import {
  animationsEnabled,
  setAnimationsEnabled,
  fadeIn,
} from '../utils/animations';

export default function SettingsScreen() {
  const [animOn, setAnimOn] = useState(animationsEnabled);
  const [compactMode, setCompactMode] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeIn(opacity, 220);
  }, []);

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Ошибка', error.message);
    }
  }

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Text style={styles.headerTitle}>Настройки</Text>

      <View style={styles.glassCard}>
        <View style={styles.row}>
          <Text style={styles.rowText}>Анимации интерфейса</Text>
          <Switch
            value={animOn}
            onValueChange={(val) => {
              setAnimOn(val);
              setAnimationsEnabled(val);
            }}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.rowText}>Компактный режим</Text>
          <Switch value={compactMode} onValueChange={setCompactMode} />
        </View>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        activeOpacity={0.8}
        onPress={handleSignOut}
      >
        <Text style={styles.logoutText}>Выйти из аккаунта</Text>
      </TouchableOpacity>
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
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  logoutButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  logoutText: {
    color: '#F87171',
    fontSize: 16,
    fontWeight: '600',
  },
});
