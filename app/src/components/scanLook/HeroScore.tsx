import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { makeStyles } from '@/theme/makeStyles';
import { inBrandFont } from '@/utils/brandText';

import { ScoreBar } from './ScoreBar';

interface HeroScoreProps {
  /** As it's written: "34", "7.2". */
  number: string;
  /** 0–100, for the bar. */
  share: number;
  tag: ReactNode;
  name: string;
  compact: boolean;
  /** It slides in (after the light has passed). */
  enter: boolean;
  a11y: string;
}

/** The score at the foot of a hero: the number in big letters, its tag and name, and a bar. */
export function HeroScore({ number, share, tag, name, compact, enter, a11y }: HeroScoreProps) {
  const styles = useStyles();
  const brand = inBrandFont(name);
  return (
    <Animated.View entering={enter ? FadeInDown.duration(350) : undefined} style={styles.block} accessible accessibilityLabel={a11y}>
      <AppText variant="brand" maxFontSizeMultiplier={1.1} style={[styles.number, compact && styles.numberCompact]}>
        {number}
      </AppText>
      <View style={styles.words}>
        {tag}
        <AppText
          variant={brand ? 'brand' : 'title'}
          maxFontSizeMultiplier={1.1}
          numberOfLines={2}
          style={[styles.name, compact && styles.nameCompact, !brand && styles.heavy]}
        >
          {name.toUpperCase()}
        </AppText>
        <ScoreBar score={share} height={7} />
      </View>
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  block: {
    position: 'absolute',
    left: tokens.space.lg,
    right: tokens.space.lg,
    bottom: tokens.space.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: tokens.space.lg,
  },
  number: { fontSize: 88, lineHeight: 92, color: colors.onImage, letterSpacing: 0 },
  numberCompact: { fontSize: 64, lineHeight: 68 },
  words: { flex: 1, gap: tokens.space.sm, paddingBottom: tokens.space.sm },
  name: { fontSize: 26, lineHeight: 32, color: colors.onImage },
  nameCompact: { fontSize: 21, lineHeight: 26 },
  heavy: { fontWeight: tokens.font.weight.heavy },
}));
