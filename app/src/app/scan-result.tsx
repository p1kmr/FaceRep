import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ClassicResult } from '@/components/scan/ClassicResult';
import { ScanResultFooter } from '@/components/scan/ScanResultFooter';
import { LookResult } from '@/components/scanLook/LookResult';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { SheetHeader } from '@/components/ui/SheetHeader';
import type { FaceArea } from '@/constants/faceMap';
import { SCAN_LOOK } from '@/constants/faceScan';
import { paywallFor } from '@/constants/paywall';
import { useFaceRatingActions, useFaceRatings } from '@/hooks/useFaceRatings';
import { useFaceScanActions, useFaceScans } from '@/hooks/useFaceScans';
import { usePlanQuestion } from '@/hooks/usePlanQuestion';
import { makeStyles } from '@/theme/makeStyles';
import { formatDay, formatDayMonth, formatTimeOf } from '@/utils/format';

const Result = SCAN_LOOK === 'light' ? LookResult : ClassicResult;

/**
 * One face scan's numbers (docs/face-scan.md): Movement and Balance with the change since the scan before, its AI
 * rating (docs/face-rating.md), every move, the photo if one was saved, and how it's measured. A free scan without
 * Premium shows its lowest score, the others locked. Under it, the Coach with a question filled in for
 * the lowest score's area. ?id=<scan id>; &fresh=1 right after the scan (a Done button); &rating=<why> when the scan's
 * AI rating didn't come.
 */
export default function ScanResultScreen() {
  const { id, fresh, rating: ratingError } = useLocalSearchParams<{ id?: string; fresh?: string; rating?: string }>();
  const { t, i18n } = useTranslation(['scan', 'common']);
  const styles = useStyles();
  const { scans, isPremium } = useFaceScans();
  const planWithCoach = usePlanQuestion();
  const actions = useFaceScanActions();
  const ratings = useFaceRatings();
  const ratingActions = useFaceRatingActions();
  const index = scans.findIndex((s) => s.id === id);
  const scan = index >= 0 ? scans[index] : null;
  const previous = index >= 0 ? (scans[index + 1] ?? null) : null;
  // The change needs both scans' numbers: a locked one before has none to compare with.
  const compared = previous && !previous.locked ? previous : null;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/progress'));
  const lang = i18n.language;

  if (!scan) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <SheetHeader title={t('scan:title')} onClose={close} />
        <AppText muted center style={styles.missing}>
          {t('scan:result.notFound')}
        </AppText>
      </SafeAreaView>
    );
  }

  const { lowest } = scan;

  const practice = (area: FaceArea) => {
    router.dismissAll();
    router.navigate({ pathname: '/exercises', params: { area } });
  };

  const confirmDelete = () =>
    Alert.alert(t('scan:result.deleteTitle'), t('scan:result.deleteBody'), [
      { text: t('common:cancel'), style: 'cancel' },
      {
        text: t('scan:result.deleteConfirm'),
        style: 'destructive',
        onPress: async () => {
          // Its AI rating goes with it (it's only shown with its scan).
          const rating = ratings.ratingOf(scan.id);
          if (rating) await ratingActions.remove(rating);
          await actions.remove(scan);
          close();
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <SheetHeader title={t('scan:title')} onClose={close}>
        <IconButton icon="trash" onPress={confirmDelete} accessibilityLabel={t('scan:result.delete')} />
      </SheetHeader>
      <ScrollView contentContainerStyle={styles.content}>
        <Result
          scan={scan}
          compared={compared}
          first={!previous}
          when={`${formatDay(scan.day, lang)} · ${formatTimeOf(scan.takenAt, lang)}`}
          since={compared ? formatDayMonth(compared.day, lang) : null}
          fresh={!!fresh}
          ratingError={ratingError}
          onUnlock={() => router.push(paywallFor('scan'))}
          onPractice={practice}
        />
      </ScrollView>
      <ScanResultFooter isPremium={isPremium} onPlan={lowest ? () => planWithCoach(lowest) : null} onDone={fresh ? close : null} />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: tokens.space.lg, gap: tokens.space.lg, paddingBottom: tokens.space.xxl },
  missing: { padding: tokens.space.xl },
}));
