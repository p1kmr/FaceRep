import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { usePartLinks, type RatingPartsProps } from '@/components/rating/usePartLinks';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { RATING, RATING_PARTS } from '@/constants/faceRating';
import type { ScanFace } from '@/hooks/useScanFace';
import { useTheme } from '@/hooks/useTheme';
import { formatScore } from '@/services/faceRating/parse';
import { makeStyles } from '@/theme/makeStyles';

import { ScoreTile } from './ScoreTile';
import { ScoreTiles } from './ScoreTiles';

const PICTURE = 168;

/**
 * Every part of a Premium rating on a close-up of the face, with the AI's note under it; the lowest ones tagged "Focus"
 * with their exercises. Without parts, their names on locked close-ups.
 */
export function RatingPartCards({ face, ...props }: RatingPartsProps & { face: ScanFace | null }) {
  const { t, i18n } = useTranslation('rating');
  const styles = useStyles();
  const { colors } = useTheme();
  const { focus, linkFor } = usePartLinks(props);
  const [width, setWidth] = useState(0);
  const { parts } = props;

  if (!parts) {
    const tiles = RATING_PARTS.map((id) => ({ part: id, name: t(`parts.${id}`), score: 'locked' as const, a11y: `${t(`parts.${id}`)}: ${t('result.lockedPart')}` }));
    return <ScoreTiles tiles={tiles} face={face} />;
  }
  return (
    <View style={styles.list} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {RATING_PARTS.map((id) => {
        const { score, note } = parts[id];
        const link = linkFor(id);
        const written = formatScore(score, i18n.language);
        const tile = {
          part: id,
          name: t(`parts.${id}`),
          score: (score / RATING.maxScore) * 100,
          written,
          start: focus.includes(id),
          tag: t('result.focus'),
          a11y: `${t(`parts.${id}`)}: ${t('result.score', { score: written })}`,
        };
        return (
          <Card key={id} style={styles.card}>
            {width > 0 ? <ScoreTile tile={tile} face={face} size={{ width, height: PICTURE }} large /> : null}
            {note || link ? (
              <View style={styles.words}>
                {note ? <AppText variant="footnote">{note}</AppText> : null}
                {link ? (
                  <Pressable onPress={link.go} accessibilityRole="link" style={({ pressed }) => [styles.link, pressed && styles.pressed]} hitSlop={8}>
                    <AppText variant="footnote" style={styles.linkText}>
                      {link.text}
                    </AppText>
                    <SymbolView name="chevron.right" size={12} weight="semibold" tintColor={colors.primary} />
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </Card>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  list: { gap: tokens.space.md },
  card: { overflow: 'hidden' },
  words: { padding: tokens.space.lg, gap: tokens.space.sm },
  link: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.xs, alignSelf: 'flex-start' },
  linkText: { color: colors.primary, fontWeight: tokens.font.weight.semibold },
  pressed: { opacity: 0.7 },
}));
