import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { FaceShow } from '@/components/scanLook/FaceShow';
import { LatestScanLook } from '@/components/scanLook/LatestScanLook';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Gradient } from '@/components/ui/Gradient';
import { ListRow } from '@/components/ui/ListRow';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SCAN_LOOK } from '@/constants/faceScan';
import { paywallFor } from '@/constants/paywall';
import { useFaceRatings } from '@/hooks/useFaceRatings';
import { useFaceScans } from '@/hooks/useFaceScans';
import { useTheme } from '@/hooks/useTheme';
import { formatScore } from '@/services/faceRating/parse';
import { scanHistory } from '@/services/faceScan/history';
import { makeStyles } from '@/theme/makeStyles';
import type { ScoredScan } from '@/state/faceScan/selectors';
import { formatDay } from '@/utils/format';

import { LatestScanCard } from './LatestScanCard';
import { ScanPhoto } from './ScanPhoto';

const HISTORY_ROWS = 5;

/**
 * Progress → Face scan: the latest scan (LatestScanCard: its numbers with the chart, or a free scan's lowest score), the
 * progress photos and the history: the scans (with each one's AI rating, never in the chart) and the AI ratings asked
 * for before the moves. Hidden on iPhones that can't scan and have no scans.
 */
export function ScanProgressSection() {
  const { t, i18n } = useTranslation(['scan', 'rating']);
  const styles = useStyles();
  const { colors } = useTheme();
  const scans = useFaceScans();
  const { ratingOf, ratings } = useFaceRatings();
  const [all, setAll] = useState(false);
  if (!scans.available && !scans.scans.length) return null;

  const lang = i18n.language;
  const { latest } = scans;
  const open = () => router.push(scans.canScan ? '/scan' : paywallFor('scan'));
  const history = scanHistory(scans.scans, ratings);
  const rows = all ? history : history.slice(0, HISTORY_ROWS);
  const rowSubtitle = ({ id, score, lowest, locked }: ScoredScan) => {
    const rating = ratingOf(id)?.overall;
    return [
      ...(locked && lowest
        ? [`${t('result.start')}: ${t(`moves.${lowest.id}`)} ${lowest.score}`]
        : [`${t('result.movement')} ${score.movement ?? '–'}`, `${t('result.balance')} ${score.balance ?? '–'}`]),
      rating === undefined ? null : `${t('rating:title')} ${formatScore(rating, lang)}`,
    ]
      .filter(Boolean)
      .join(' · ');
  };
  const firstPhoto = scans.photos[0]?.photo;
  const light = SCAN_LOOK === 'light';
  const Latest = light ? LatestScanLook : LatestScanCard;

  return (
    <>
      <SectionHeader title={t('title')} />
      {latest ? (
        <Latest scans={scans} latest={latest} onScan={open} onUnlock={() => router.push(paywallFor('scan'))} />
      ) : (
        <Card style={styles.card}>
          {light ? (
            <FaceShow height={200} light="held" />
          ) : (
            <View style={styles.emptyHead}>
              <View style={styles.badge}>
                <Gradient colors={[colors.primaryEnd, colors.primary]} />
                <SymbolView name="faceid" size={28} tintColor={colors.onPrimary} />
              </View>
              <AppText variant="headline" style={styles.flex}>
                {t('card.emptyTitle')}
              </AppText>
            </View>
          )}
          <AppText muted>{t('card.emptyBody')}</AppText>
          <Button title={t('card.start')} icon="faceid" fullWidth onPress={open} />
          {scans.isPremium || !scans.canScan ? null : (
            <AppText variant="footnote" muted center>
              {t('free')}
            </AppText>
          )}
        </Card>
      )}

      {history.length ? (
        <Card>
          {scans.photos.length ? (
            <ListRow
              title={t('card.photos')}
              subtitle={t('card.photosCount', { count: scans.photos.length })}
              left={firstPhoto ? <ScanPhoto name={firstPhoto} style={styles.thumb} /> : null}
              onPress={() => router.push('/scan-photos')}
              chevron
              divider
            />
          ) : null}
          {rows.map((row, i) => {
            const divider = i < rows.length - 1 || history.length > HISTORY_ROWS;
            if (row.kind === 'rating') {
              const r = row.item;
              return (
                <ListRow
                  key={r.id}
                  title={formatDay(r.day, lang)}
                  subtitle={`${t('rating:title')} ${formatScore(r.overall, lang)}`}
                  onPress={() => router.push({ pathname: '/rate-result', params: { id: r.id } })}
                  chevron
                  divider={divider}
                />
              );
            }
            const s = row.item;
            return (
              <ListRow
                key={s.id}
                title={formatDay(s.day, lang)}
                subtitle={rowSubtitle(s)}
                onPress={() => router.push({ pathname: '/scan-result', params: { id: s.id } })}
                chevron
                divider={divider}
              />
            );
          })}
          {history.length > HISTORY_ROWS ? (
            <ListRow title={all ? t('card.fewer') : t('card.history', { count: history.length })} onPress={() => setAll(!all)} />
          ) : null}
        </Card>
      ) : null}
    </>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  card: { padding: tokens.space.lg, gap: tokens.space.md },
  emptyHead: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md },
  badge: { width: 52, height: 52, borderRadius: tokens.radius.md, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  thumb: { width: 36, height: 48, borderRadius: tokens.radius.sm, backgroundColor: colors.surfaceAlt },
}));
