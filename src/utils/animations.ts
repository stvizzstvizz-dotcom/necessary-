import { Animated, AccessibilityInfo } from 'react-native';

export let animationsEnabled = true;

AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
  if (reduceMotion) animationsEnabled = false;
});

export function setAnimationsEnabled(value: boolean) {
  animationsEnabled = value;
}

export function fadeIn(animValue: Animated.Value, duration = 220) {
  if (!animationsEnabled) {
    animValue.setValue(1);
    return;
  }
  Animated.timing(animValue, {
    toValue: 1,
    duration,
    useNativeDriver: true,
  }).start();
}

export function pressScale(animValue: Animated.Value, toValue: number) {
  if (!animationsEnabled) {
    animValue.setValue(1);
    return;
  }
  Animated.spring(animValue, {
    toValue,
    speed: 30,
    bounciness: 4,
    useNativeDriver: true,
  }).start();
}
