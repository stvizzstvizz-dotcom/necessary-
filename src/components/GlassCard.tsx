import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../context/ThemeContext';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
}

export const GlassCard: React.FC<Props> = ({ children, style }) => {
  const { liquidGlass, isLight, compactMode } = useTheme();
  const padding = compactMode ? 10 : 14;

  if (liquidGlass) {
    return (
      <BlurView
        intensity={isLight ? 45 : 35}
        tint={isLight ? 'light' : 'dark'}
        style={[
          styles.glass,
          {
            padding,
            borderColor: isLight ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.18)',
            backgroundColor: isLight ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.07)',
          },
          style,
        ]}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        styles.solid,
        {
          padding,
          backgroundColor: isLight ? '#FFFFFF' : '#161B26',
          borderColor: isLight ? '#E2E8F0' : '#262D3D',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  glass: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  solid: {
    borderRadius: 16,
    borderWidth: 1,
  },
});
