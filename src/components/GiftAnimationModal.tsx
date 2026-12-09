import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export const GiftAnimationModal = ({ visible, emoji, title, onDone }: any) => {
  const { animationsEnabled } = useTheme();
  const scaleAnim = useRef(new Animated.Value(0.2)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    if (!animationsEnabled) {
      const t = setTimeout(onDone, 900);
      return () => clearTimeout(t);
    }

    scaleAnim.setValue(0.2);
    opacityAnim.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1.25, friction: 4, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]),
      Animated.delay(1100),
      Animated.timing(opacityAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(onDone);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none">
      <View style={styles.overlay}>
        <Animated.View style={[styles.box, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
          <Text style={{ fontSize: 74 }}>{emoji}</Text>
          <Text style={styles.text}>Подарок отправлен: {title}!</Text>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center' },
  box: { alignItems: 'center', padding: 28, borderRadius: 24, backgroundColor: 'rgba(30,41,59,0.9)' },
  text: { color: '#FFF', fontSize: 18, fontWeight: '700', marginTop: 12 },
});
