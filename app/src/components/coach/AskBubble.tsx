import { router, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAskHint } from '@/hooks/useAskHint';
import { useSettings, useSettingsDispatch } from '@/hooks/useSettings';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/services/haptics';
import { setAskButton } from '@/state/settings/actions';
import { makeStyles } from '@/theme/makeStyles';

import { AppText } from '../ui/AppText';
import { Gradient } from '../ui/Gradient';
import { AskHint } from './AskHint';

const SIZE = 56;
const MARGIN = 12;
/** Room for the tab bar so the button never covers it. */
const TAB_BAR = 64;
/** Screens where the button would be in the way (or is the Coach itself). */
const HIDDEN = ['/coach', '/coach-history', '/workout', '/scan', '/scan-result', '/paywall', '/ai-consent', '/onboarding', '/safety', '/reminder'];
const spring = { damping: 18, stiffness: 220 };

/**
 * Floating Coach button on every main screen (same as Elowa's Ask button): tap to open the Coach,
 * drag to move it. On release it snaps to the nearest side, and the spot is remembered.
 * Lives outside the navigator (root layout), so it shows over every tab.
 */
export function AskBubble() {
  const { t } = useTranslation('coach');
  const styles = useStyles();
  const pathname = usePathname();
  const { askButton } = useSettings();
  const { colors } = useTheme();
  const dispatch = useSettingsDispatch();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const minY = insets.top + MARGIN;
  const maxY = height - insets.bottom - TAB_BAR - SIZE - MARGIN;
  const leftX = MARGIN;
  const rightX = width - SIZE - MARGIN;
  const restX = askButton.side === 'left' ? leftX : rightX;
  const restY = minY + askButton.y * Math.max(0, maxY - minY);

  const x = useSharedValue(restX);
  const y = useSharedValue(restY);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const lifted = useSharedValue(1);
  const wave = useSharedValue(0);
  // Exact screen or its sub-screens: '/reminder' (the editor) hides it, '/reminders' (the list) doesn't.
  const hidden = !askButton.visible || HIDDEN.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const hint = useAskHint(!hidden);

  // The button wiggles as its first-time tip opens.
  useEffect(() => {
    if (hint.open) wave.set(withSequence(...[-12, 10, -6, 0].map((deg) => withTiming(deg, { duration: 140 }))));
  }, [hint.open, wave]);

  // Follow screen size changes and restored settings.
  useEffect(() => {
    x.set(withSpring(restX, spring));
    y.set(withSpring(restY, spring));
  }, [restX, restY, x, y]);

  const openCoach = () => {
    haptics.tap();
    hint.done();
    router.push('/coach');
  };

  const choose = (question: string | null) => {
    haptics.tap();
    hint.done();
    router.push(question ? { pathname: '/coach', params: { q: question } } : '/coach');
  };

  const save = (side: 'left' | 'right', newY: number) => {
    haptics.tap();
    hint.hide();
    dispatch(setAskButton({ side, y: maxY > minY ? (newY - minY) / (maxY - minY) : 1 }));
  };

  const pan = Gesture.Pan()
    .minDistance(6)
    .onStart(() => {
      startX.set(x.get());
      startY.set(y.get());
      lifted.set(withSpring(1.12, spring));
    })
    .onUpdate((e) => {
      x.set(startX.get() + e.translationX);
      y.set(Math.min(maxY, Math.max(minY, startY.get() + e.translationY)));
    })
    .onEnd((e) => {
      const side = x.get() + SIZE / 2 + e.velocityX * 0.1 < width / 2 ? 'left' : 'right';
      x.set(withSpring(side === 'left' ? leftX : rightX, spring));
      lifted.set(withSpring(1, spring));
      runOnJS(save)(side, y.get());
    });

  const tap = Gesture.Tap().onEnd(() => {
    runOnJS(openCoach)();
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: lifted.get() }, { rotate: `${wave.get()}deg` }],
  }));

  if (hidden) return null;

  // The hint opens toward the middle of the screen: above the button in the lower half.
  const below = restY < height / 2;
  const hintPosition = {
    maxWidth: width - 2 * MARGIN,
    ...(askButton.side === 'right' ? { right: MARGIN } : { left: MARGIN }),
    ...(below ? { top: restY + SIZE + 8 } : { bottom: height - restY + 8 }),
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
        <Animated.View
          style={[styles.bubble, style]}
          accessible
          accessibilityRole="button"
          accessibilityLabel={t('bubble.open')}
          accessibilityHint={t('bubble.openHint')}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={openCoach}
        >
          <View style={styles.fill}>
            <Gradient colors={[colors.primaryEnd, colors.primary]} />
          </View>
          {/* In its own view: the web build paints a bare icon under the gradient. */}
          <View>
            <SymbolView
              name="sparkles"
              size={24}
              tintColor={colors.onPrimary}
              fallback={<AppText style={styles.fallback}>✦</AppText>}
            />
          </View>
        </Animated.View>
      </GestureDetector>
      {hint.open ? (
        <AskHint
          position={hintPosition}
          side={askButton.side}
          lowest={hint.lowest}
          isPremium={hint.isPremium}
          onChoose={choose}
          onClose={hint.done}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  bubble: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    boxShadow: `${tokens.elevation.glow} ${colors.glow}`,
  },
  // The brand gradient in its own clipped circle, so the glow can spread around the button.
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: SIZE / 2, overflow: 'hidden' },
  fallback: { color: colors.onPrimary, fontSize: tokens.font.size.headline },
}));
