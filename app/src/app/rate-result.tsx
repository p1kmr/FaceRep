import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RatingParts } from '@/components/rating/RatingParts';
import { RatingScore } from '@/components/rating/RatingScore';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SheetHeader } from '@/components/ui/SheetHeader';
import type { FaceArea } from '@/constants/faceMap';
import { paywallFor } from '@/constants/paywall';
import { useFaceRatingActions, useFaceRatings } from '@/hooks/useFaceRatings';
import { useFaceScans } from '@/hooks/useFaceScans';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';
import { formatDay, formatTimeOf } from '@/utils/format';

/**
 * One AI rating (docs/face-rating.md): the overall score and summary, the AI's note on the face scan's numbers (after
 * a full scan); with Premium every part (the lowest tagged Focus, with their exercises) and a tip; without, the parts
 * locked and the paywall. Opened from its face scan's result, from Progress, or right after "AI rating now" in the
 * scan (a rating without a scan). ?id=<rating id> (its scan's id, or its own).
 */
export default function RateResultScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t, i18n } = useTranslation(['rating', 'common']);
  const styles = useStyles();
  const { colors } = useTheme();
  const { ratings, isPremium } = useFaceRatings();
  const actions = useFaceRatingActions();
  const { scans } = useFaceScans();
  const rating = ratings.find((r) => r.id === id) ?? null;
  const ofScan = !!rating && scans.some((s) => s.id === rating.id);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/progress'));
  const lang = i18n.language;

  if (!rating) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <SheetHeader title={t('rating:title')} onClose={close} />
        <AppText muted center style={styles.missing}>
          {t('rating:result.notFound')}
        </AppText>
      </SafeAreaView>
    );
  }

  const practice = (area: FaceArea) => {
    router.dismissAll();
    router.navigate({ pathname: '/exercises', params: { area } });
  };

  const confirmDelete = () =>
    Alert.alert(t('rating:result.deleteTitle'), t('rating:result.deleteBody'), [
      { text: t('common:cancel'), style: 'cancel' },
      {
        text: t('rating:result.deleteConfirm'),
        style: 'destructive',
        onPress: async () => {
          await actions.remove(rating);
          close();
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <SheetHeader title={t('rating:title')} onClose={close}>
        <IconButton icon="trash" onPress={confirmDelete} accessibilityLabel={t('rating:result.delete')} />
      </SheetHeader>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText muted>{`${formatDay(rating.day, lang)} · ${formatTimeOf(rating.takenAt, lang)}`}</AppText>
        <RatingScore rating={rating} />
        {rating.scanNote ? (
          <Card style={styles.note}>
            <SymbolView name="faceid" size={18} tintColor={colors.info} />
            <View style={styles.flex}>
              <AppText variant="headline">{t('rating:result.scanNote')}</AppText>
              <AppText variant="footnote">{rating.scanNote}</AppText>
            </View>
          </Card>
        ) : null}

        <SectionHeader title={t('rating:result.parts')} />
        {/* Symmetry points to the scan's Balance, on the result this opened from (a rating without a scan: no link). */}
        <RatingParts parts={rating.parts} onPractice={practice} onScan={ofScan ? close : undefined} />
        {rating.parts ? null : isPremium ? (
          <AppText variant="footnote" muted center>
            {t('rating:result.older')}
          </AppText>
        ) : (
          <Card style={styles.unlock}>
            <AppText variant="footnote" muted center>
              {t('rating:result.locked')}
            </AppText>
            <Button title={t('rating:result.unlock')} icon="lock.fill" fullWidth onPress={() => router.push(paywallFor('rating'))} />
          </Card>
        )}

        {rating.tip ? (
          <Card style={styles.note}>
            <SymbolView name="lightbulb.fill" size={18} tintColor={colors.primary} />
            <View style={styles.flex}>
              <AppText variant="headline">{t('rating:result.tip')}</AppText>
              <AppText variant="footnote">{rating.tip}</AppText>
            </View>
          </Card>
        ) : null}

        <Card style={styles.how}>
          <AppText variant="headline">{t('rating:result.how')}</AppText>
          <AppText variant="footnote" muted>
            {t('rating:result.howBody')}
          </AppText>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: tokens.space.lg, gap: tokens.space.lg, paddingBottom: tokens.space.xxl },
  missing: { padding: tokens.space.xl },
  unlock: { padding: tokens.space.lg, gap: tokens.space.md },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: tokens.space.md, padding: tokens.space.lg },
  flex: { flex: 1, gap: tokens.space.xs },
  how: { padding: tokens.space.lg, gap: tokens.space.sm },
}));
