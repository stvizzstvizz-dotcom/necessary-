import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  ScrollView,
} from 'react-native';
import { supabase } from '../lib/supabase';
import {
  animationsEnabled,
  setAnimationsEnabled,
  fadeIn,
} from '../utils/animations';
import { THEME_PRESETS, setAppTheme, useTheme } from '../utils/theme';

export default function SettingsScreen() {
  const theme = useTheme();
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
    <Animated.View
      style={[styles.container, { backgroundColor: theme.bg, opacity }]}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>Настройки</Text>

        {/* Карточка профиля */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
          ]}
        >
          <View style={[styles.profileAvatar, { backgroundColor: theme.accent }]}>
            <Text style={styles.profileAvatarText}>N</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Necessary User</Text>
            <Text style={styles.profileSub}>В сети • Стандартный аккаунт</Text>
          </View>
        </View>

        {/* Выбор фона */}
        <Text style={styles.sectionTitle}>Фон и цвет темы</Text>
        <View
          style={[
            styles.glassCard,
            { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
          ]}
        >
          <View style={styles.themesGrid}>
            {THEME_PRESETS.map((preset) => {
              const selected = theme.id === preset.id;
              return (
                <TouchableOpacity
                  key={preset.id}
                  onPress={() => setAppTheme(preset.id)}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: preset.bg,
                      borderColor: selected ? preset.accent : 'rgba(255,255,255,0.18)',
                      borderWidth: selected ? 2 : 1,
                    },
                  ]}
                >
                  <View
                    style={[styles.themeDot, { backgroundColor: preset.accent }]}
                  />
                  <Text style={styles.themeName} numberOfLines={1}>
                    {preset.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Интерфейс */}
        <Text style={styles.sectionTitle}>Интерфейс и оптимизация</Text>
        <View
          style={[
            styles.glassCard,
            { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
          ]}
        >
          <View style={styles.row}>
            <View>
              <Text style={styles.rowText}>Анимации интерфейса</Text>
              <Text style={styles.rowSub}>Отключи на слабом iPhone</Text>
            </View>
            <Switch
              value={animOn}
              trackColor={{ false: '#333', true: theme.accent }}
              onValueChange={(val) => {
                setAnimOn(val);
                setAnimationsEnabled(val);
              }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View>
              <Text style={styles.rowText}>Компактный режим</Text>
              <Text style={styles.rowSub}>Уменьшить отступы карточек</Text>
            </View>
            <Switch
              value={compactMode}
              trackColor={{ false: '#333', true: theme.accent }}
              onValueChange={setCompactMode}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={handleSignOut}
        >
          <Text style={styles.logoutText}>Выйти из аккаунта</Text>
        </TouchableOpacity>
      </ScrollView>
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
    marginBottom: 16,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  profileAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  profileAvatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 3,
  },
  profileSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
  sectionTitle: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
  },
  glassCard: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    marginBottom: 20,
  },
  themesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 4,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
  },
  themeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  themeName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  rowText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  rowSub: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  logoutButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderRadius: 16,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    marginBottom: 30,
  },
  logoutText: {
    color: '#F87171',
    fontSize: 16,
    fontWeight: '700',
  },
});
