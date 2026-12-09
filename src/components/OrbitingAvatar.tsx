import React, { useEffect, useRef } from 'react';
import { View, Image, Text, Animated, Easing, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface Props {
  avatarUrl?: string;
  orbitingStickers: string[];
  size?: number;
}

export const OrbitingAvatar: React.FC<Props> = ({ avatarUrl, orbitingStickers, size = 96 }) => {
  const { animationsEnabled } = useTheme();
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animationsEnabled || orbitingStickers.length === 0) {
      spinValue.stopAnimation();
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [animationsEnabled, orbitingStickers.length]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const orbitRadius = size / 2 + 22;

  return (
    <View style={{ width: size + 60, height: size + 60, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { alignItems: 'center', justifyContent: 'center', transform: [{ rotate: spin }] },
        ]}
      >
        {orbitingStickers.map((icon, idx) => {
          const angle = (2 * Math.PI * idx) / orbitingStickers.length;
          const x = Math.cos(angle) * orbitRadius;
          const y = Math.sin(angle) * orbitRadius;
          return (
            <View
              key={idx}
              style={[
                styles.stickerBadge,
                { transform: [{ translateX: x }, { translateY: y }] },
              ]}
            >
              <Text style={{ fontSize: 20 }}>{icon}</Text>
            </View>
          );
        })}
      </Animated.View>

      <Image
        source={{ uri: avatarUrl || 'https://placehold.co/150x150/3B82F6/FFF?text=N' }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: 'rgba(255,255,255,0.35)',
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  stickerBadge: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
