import { useEffect } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface StaggeredEntranceOptions {
  count: number;
  delayPerItem?: number;
  duration?: number;
  translateY?: number;
}

export function useStaggeredEntrance({
  count,
  delayPerItem = 60,
  duration = 350,
  translateY = 20,
}: StaggeredEntranceOptions) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: 1, easing: Easing.linear });
  }, [count]);

  const getAnimatedStyle = (index: number) => {
    'worklet';
    const delay = index * delayPerItem;
    return {
      opacity: withDelay(
        delay,
        withTiming(1, { duration, easing: Easing.out(Easing.cubic) })
      ),
      transform: [
        {
          translateY: withDelay(
            delay,
            withTiming(0, { duration, easing: Easing.out(Easing.cubic) })
          ),
        },
      ],
    };
  };

  const getInitialStyle = () => ({
    opacity: 0,
    transform: [{ translateY }] as const,
  });

  return { getAnimatedStyle, getInitialStyle, progress };
}

export function useItemEntrance(index: number, delayPerItem = 60, duration = 350) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    const delay = index * delayPerItem;
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration, easing: Easing.out(Easing.cubic) })
    );
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration, easing: Easing.out(Easing.cubic) })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return animatedStyle;
}
