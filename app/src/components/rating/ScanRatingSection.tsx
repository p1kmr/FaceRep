import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { RatingStrip } from '@/components/scanLook/RatingStrip';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Gradient } from '@/components/ui/Gradient';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { paywallFor } from '@/constants/paywall';
import { useFaceRatings } from '@/hooks/useFaceRatings';
import type { ScanFace } from '@/hooks/useScanFace';
import { useTheme } from '@/hooks/useTheme';
import { formatScore } from '@/services/faceRating/parse';
import { makeStyles } from '@/theme/makeStyles';

/** Errors with their own texts (rating.json error.*); the others read as 'server'. timeout: no clear photo in the scan. */
const ERRORS = ['noFace', 'manyFaces', 'unclear', 'offline', 'server', 'today', 'rateLimited', 'device', 'timeout'];
/** Another photo may work, and the try wasn't counted. */
const RETRY = ['noFace', 'manyFaces', 'unclear', 'offline', 'server', 'timeout'];

interface ScanRatingSectionProps {
  /** The face scan: its AI rating is saved under the same id. */
  scanId: string;
  /** Right after the scan: when it has no rating, offer one (or another try). */
  fresh: boolean;
  /** Why the scan's rating didn't come (a RatingError, or 'timeout': no clear photo during the scan). */
  error?: string;
  /** The scan's face: the rating's parts show on it. Without one, only the overall score (the classic look). */
  face?: ScanFace | null;
}

/**
 * A face scan's AI rating, on its result (docs/face-rating.md): the score, labelled an AI estimate, the summary and the
 * AI's note on the scan's numbers; a tap opens every part (rate-result). Right after a scan without one: why, with another try, or "Get your AI
 * rating" (its own camera, rate.tsx). Older scans without a rating show nothing.
 */
export function ScanRatingSection({ scanId, fresh, error, face }: ScanRatingSectionProps) {
  const { t, i18n } = useTranslation('rating');
  const styles = useStyles();
  const { colors } = useTheme();
  const ratings = useFaceRatings();
  if (!ratings.hydrated) return null;
  const rating = ratings.ratingOf(scanId);
  const rate = () => router.push({ pathname: '/rate', params: { scan: scanId } });

  if (rating) {
    const score = formatScore(rating.overall, i18n.language);
    return (
      <>
        <SectionHeader title={t('title')} />
        <Pressable
          onPress={() => router.push({ pathname: '/rate-result', params: { id: rating.id } })}
          accessibilityRole="button"
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Card style={styles.card}>
            <View style={styles.top} accessible accessibilityLabel={`${t('result.estimate')}: ${t('result.score', { score })}`}>
              <AppText variant="brand" style={styles.score}>
                {score}
              </AppText>
              <AppText variant="footnote" muted>
                {`${t('result.outOf')} · ${t('result.estimate')}`}
              </AppText>
            </View>
            {face && rating.parts ? <RatingStrip face={face} parts={rating.parts} /> : null}
            {rating.summary ? <AppText>{rating.summary}</AppText> : null}
            {rating.scanNote ? (
              <View style={styles.scanNote}>
                <SymbolView name="faceid" size={16} tintColor={colors.info} />
                <AppText variant="footnote" style={styles.flex}>
                  {rating.scanNote}
                </AppText>
              </View>
            ) : null}
            <View style={styles.more}>
              <SymbolView name={rating.parts ? 'list.bullet' : 'lock.fill'} size={15} tintColor={colors.primary} />
              <AppText variant="footnote" style={styles.moreText}>
                {t('scan.details')}
              </AppText>
              <SymbolView name="chevron.right" size={14} weight="semibold" tintColor={colors.textMuted} />
            </View>
          </Card>
        </Pressable>
      </>
    );
  }

  if (!fresh) return null;

  if (error === 'freeUsed') {
    return (
      <Card style={styles.card}>
        <AppText variant="headline">{t('error.freeUsed.title')}</AppText>
        <AppText variant="footnote" muted>
          {t('error.freeUsed.body')}
        </AppText>
        <Button title={t('scan.seePremium')} icon="lock.fill" fullWidth onPress={() => router.push(paywallFor('rating'))} />
      </Card>
    );
  }

  if (error) {
    const key = ERRORS.includes(error) ? error : 'server';
    return (
      <Card style={styles.card}>
        <AppText variant="headline">{t(`error.${key}.title`)}</AppText>
        <AppText variant="footnote" muted>
          {t(`error.${key}.body`)}
        </AppText>
        {RETRY.includes(key) && ratings.canRate ? <Button title={t('error.retry')} icon="camera.fill" fullWidth onPress={rate} /> : null}
      </Card>
    );
  }

  if (!ratings.canRate) return null;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <View style={styles.badge}>
          <Gradient colors={[colors.primaryEnd, colors.primary]} />
          <SymbolView name="star.fill" size={22} tintColor={colors.onPrimary} />
        </View>
        <AppText variant="headline" style={styles.flex}>
          {t('title')}
        </AppText>
      </View>
      <AppText muted>{t('card.emptyBody')}</AppText>
      <Button title={t('card.start')} icon="camera.fill" fullWidth onPress={rate} />
    </Card>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  card: { padding: tokens.space.lg, gap: tokens.space.md },
  top: { flexDirection: 'row', alignItems: 'baseline', gap: tokens.space.sm },
  score: { fontSize: 44, lineHeight: 52, color: colors.primary },
  more: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.sm },
  scanNote: { flexDirection: 'row', alignItems: 'flex-start', gap: tokens.space.sm },
  moreText: { flex: 1, color: colors.primary, fontWeight: tokens.font.weight.semibold },
  head: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md },
  badge: { width: 44, height: 44, borderRadius: tokens.radius.md, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
}));
