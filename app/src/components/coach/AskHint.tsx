import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable, View, type ViewStyle } from 'react-native';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';

import { SCAN_MOVES } from '@/constants/faceScan';
import { useTheme } from '@/hooks/useTheme';
import { askHintOptions } from '@/services/chat/askHint';
import type { MoveScore } from '@/services/faceScan/score';
import { makeStyles } from '@/theme/makeStyles';

import { AppText } from '../ui/AppText';
import { Badge } from '../ui/Badge';

interface AskHintProps {
  /** Absolute placement next to the button (computed by AskBubble). */
  position: ViewStyle;
  side: 'left' | 'right';
  /** The latest face scan's lowest score: the tip shows it and asks about its area. Null: the general tip. */
  lowest: MoveScore | null;
  /** Without Premium the tip says that the Coach is part of it (its Send opens the paywall). */
  isPremium: boolean;
  /** The question to fill in, or null for an empty Coach. */
  onChoose: (question: string | null) => void;
  onClose: () => void;
}

/**
 * First-time speech bubble next to the floating Coach button: what to ask the Coach, with shortcuts that open it with a
 * question ready (the user still sends it). After a face scan it's about the scan's lowest score.
 */
export function AskHint({ position, side, lowest, isPremium, onChoose, onClose }: AskHintProps) {
  const { t } = useTranslation(['coach', 'scan']);
  const styles = useStyles();
  const { colors } = useTheme();
  const move = lowest ? t(`scan:moves.${lowest.id}`) : '';

  return (
    <Animated.View
      entering={ZoomIn.springify().damping(14)}
      exiting={FadeOut.duration(150)}
      style={[styles.card, lowest && styles.wide, position, { transformOrigin: side === 'right' ? 'bottom right' : 'bottom left' }]}
    >
      <View style={styles.header}>
        <AppText variant="footnote" style={styles.title}>
          {t('coach:hint.title')}
        </AppText>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('coach:hint.close')}>
          <SymbolView
            name="xmark"
            size={12}
            weight="bold"
            tintColor={colors.textMuted}
            fallback={<AppText variant="footnote" muted>✕</AppText>}
          />
        </Pressable>
      </View>
      {lowest ? (
        <View style={styles.lowest} accessible accessibilityLabel={`${t('scan:result.start')}. ${move}: ${lowest.score} / 100`}>
          <Badge label={t('scan:result.start')} tone="primary" />
          <AppText variant="footnote" style={styles.title}>
            {/* A no-break space: the number never lands alone on a second line. */}
            {`${move}\u00a0${lowest.score}`}
          </AppText>
        </View>
      ) : (
        <AppText variant="footnote" muted>
          {t('coach:hint.body')}
        </AppText>
      )}
      <View style={styles.chips}>
        {askHintOptions(lowest ? SCAN_MOVES[lowest.id].area : null).map(({ id, label, question }) => (
          <Pressable key={id} onPress={() => onChoose(question && t(question))} accessibilityRole="button" style={styles.chip}>
            <AppText variant="footnote" style={styles.chipText}>
              {t(label)}
            </AppText>
          </Pressable>
        ))}
      </View>
      {isPremium ? null : (
        <AppText variant="caption" muted>
          {t('coach:premium')}
        </AppText>
      )}
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  card: {
    position: 'absolute',
    width: 260,
    padding: tokens.space.md,
    gap: tokens.space.sm,
    borderRadius: tokens.radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: `0 8px 24px ${colors.shadow}`,
  },
  // The scan's score and the questions about its area, each on one line in every language (German's score is the longest).
  wide: { width: 348 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space.sm },
  title: { flexShrink: 1, fontWeight: tokens.font.weight.semibold },
  lowest: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space.xs },
  chip: {
    paddingHorizontal: tokens.space.md,
    paddingVertical: tokens.space.xs + 2,
    borderRadius: tokens.radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  chipText: { color: colors.primary, fontWeight: tokens.font.weight.semibold },
}));
