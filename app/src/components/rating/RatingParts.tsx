import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import type { FaceArea } from '@/constants/faceMap';
import { PART_AREA, RATING, RATING_PARTS, type RatingPartId } from '@/constants/faceRating';
import { useTheme } from '@/hooks/useTheme';
import { focusParts, formatScore } from '@/services/faceRating/parse';
import type { RatingPart } from '@/services/faceRating/types';
import { makeStyles } from '@/theme/makeStyles';

interface RatingPartsProps {
  /** Null when the Worker sent no parts (without Premium). */
  parts: Record<RatingPartId, RatingPart> | null;
  onPractice: (area: FaceArea) => void;
  /** Symmetry's link to the face scan's Balance; none for a rating without a scan. */
  onScan?: () => void;
}

/**
 * Every part of a Premium rating: its score as a bar and the AI's note. The lowest ones are tagged "Focus", with the
 * exercises for that area (symmetry: the face scan, which shows how evenly both sides move; skin: no exercise).
 * Without parts, the part names with a lock.
 */
export function RatingParts({ parts, onPractice, onScan }: RatingPartsProps) {
  const { t, i18n } = useTranslation('rating');
  const styles = useStyles();
  const { colors } = useTheme();
  const focus = focusParts(parts);
  const linkFor = (id: RatingPartId) => {
    const area = PART_AREA[id];
    if (area) return { text: t('result.practice'), go: () => onPractice(area) };
    return id === 'symmetry' && onScan ? { text: t('result.scan'), go: onScan } : null;
  };
  return (
    <Card>
      {RATING_PARTS.map((id, i) => {
        const part = parts?.[id] ?? null;
        const name = t(`parts.${id}`);
        const link = focus.includes(id) ? linkFor(id) : null;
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
