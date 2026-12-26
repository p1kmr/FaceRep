import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { RATING, RATING_PARTS } from '@/constants/faceRating';
import { useTheme } from '@/hooks/useTheme';
import { formatScore } from '@/services/faceRating/parse';
import { makeStyles } from '@/theme/makeStyles';

import { usePartLinks, type RatingPartsProps } from './usePartLinks';

/**
 * Every part of a Premium rating: its score as a bar and the AI's note. The lowest ones are tagged "Focus", with the
 * exercises for that area (symmetry: the face scan, which shows how evenly both sides move; skin: no exercise).
 * Without parts, the part names with a lock.
 */
export function RatingParts(props: RatingPartsProps) {
  const { t, i18n } = useTranslation('rating');
  const styles = useStyles();
  const { colors } = useTheme();
  const { parts } = props;
  const { focus, linkFor } = usePartLinks(props);
  return (
    <Card>
      {RATING_PARTS.map((id, i) => {
        const part = parts?.[id] ?? null;
        const name = t(`parts.${id}`);
        const link = linkFor(id);
        const a11y = part ? `${name}: ${t('result.score', { score: formatScore(part.score, i18n.language) })}` : `${name}: ${t('result.lockedPart')}`;
        return (
          <View key={id} style={[styles.row, i < RATING_PARTS.length - 1 && styles.divider]}>
            <View style={styles.head} accessible accessibilityLabel={a11y}>
              <AppText style={styles.name}>{name}</AppText>
              {focus.includes(id) ? <Badge label={t('result.focus')} tone="primary" /> : null}
              <View style={styles.flex} />
              {part ? (
                <AppText variant="brand" style={styles.score}>
                  {formatScore(part.score, i18n.language)}
                </AppText>
              ) : (
                <SymbolView name="lock.fill" size={16} tintColor={colors.textMuted} />
              )}
            </View>
            {part ? (
              <>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${(part.score / RATING.maxScore) * 100}%` }]} />
                </View>
                {part.note ? (
                  <AppText variant="footnote" muted>
                    {part.note}
                  </AppText>
                ) : null}
              </>
            ) : null}
            {link ? (
              <Pressable onPress={link.go} accessibilityRole="link" style={({ pressed }) => [styles.link, pressed && styles.pressed]} hitSlop={8}>
                <AppText variant="footnote" style={styles.linkText}>
                  {link.text}
                </AppText>
                <SymbolView name="chevron.right" size={12} weight="semibold" tintColor={colors.primary} />
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  row: { padding: tokens.space.lg, gap: tokens.space.sm },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  head: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.sm },
  name: { fontWeight: tokens.font.weight.semibold },
  flex: { flex: 1 },
  score: { fontSize: 22, lineHeight: 28 },
  track: { height: 8, borderRadius: tokens.radius.pill, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: tokens.radius.pill, backgroundColor: colors.primary },
  link: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.xs, alignSelf: 'flex-start' },
  linkText: { color: colors.primary, fontWeight: tokens.font.weight.semibold },
  pressed: { opacity: 0.7 },
}));
