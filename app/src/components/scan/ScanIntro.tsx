import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ToggleRow } from '@/components/settings/ToggleRow';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Gradient } from '@/components/ui/Gradient';
import { ListRow } from '@/components/ui/ListRow';
import { SheetHeader } from '@/components/ui/SheetHeader';
import { IntroHero } from '@/components/scanLook/IntroHero';
import { SCAN_LOOK } from '@/constants/faceScan';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';

/**
 * The AI rating in this scan (docs/face-rating.md): 'on' / 'off' (a switch: turning it on the first time opens its
 * consent), 'tomorrow' (Premium's rating for today is done) or 'premium' (it needs Premium: opens the paywall).
 */
export interface ScanRatingOption {
  state: 'on' | 'off' | 'tomorrow' | 'premium';
  onChange: (on: boolean) => void;
  onPremium: () => void;
}

interface ScanIntroProps {
  /** Settings → scan photos: null until the user answers the question here. */
  photos: boolean | null;
  onPhotos: (on: boolean) => void;
  rating: ScanRatingOption;
  /** Without Premium: says before the scan that the result shows one score. */
  free: boolean;
  onStart: () => void;
  onClose: () => void;
}

const TIPS: { key: 'light' | 'hold' | 'private'; icon: SymbolViewProps['name'] }[] = [
  { key: 'light', icon: 'sun.max.fill' },
  { key: 'hold', icon: 'iphone' },
  { key: 'private', icon: 'lock.fill' },
];

/**
 * Before the scan: what it does, three tips for a reading that compares well week to week, the progress photo and the
 * AI rating. The photo is asked once with its own buttons (nothing is taken until the user says yes); after that it's
 * a switch. The AI rating is a switch too, off until its consent is given.
 */
export function ScanIntro({ photos, onPhotos, rating, free, onStart, onClose }: ScanIntroProps) {
  const { t } = useTranslation(['scan', 'rating']);
  const styles = useStyles();
  const { colors } = useTheme();
  // Insets from the app root: inside a full-screen modal SafeAreaView gave no top inset on notch iPhones (as in workout).
  const insets = useSafeAreaInsets();
  const light = SCAN_LOOK === 'light';
  const tips = (
    <Card>
      {TIPS.map((tip, i) => (
        <View key={tip.key} style={[styles.tip, i < TIPS.length - 1 && styles.divider]}>
          <SymbolView name={tip.icon} size={20} tintColor={colors.primary} />
          <AppText style={styles.tipText}>{t(`intro.${tip.key}`)}</AppText>
        </View>
      ))}
    </Card>
  );
  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <SheetHeader title={t('title')} onClose={onClose} />
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="never">
        {light ? (
          <IntroHero text={t('intro.body')} />
        ) : (
          <View style={styles.hero}>
            <View style={styles.badge}>
              <Gradient colors={[colors.primaryEnd, colors.primary]} />
              <SymbolView name="faceid" size={44} tintColor={colors.onPrimary} />
            </View>
            <AppText variant="headline" center>
              {t('intro.body')}
            </AppText>
          </View>
        )}

        {/* In the new look the photo comes first: the result shows the scores on it. */}
        {light && photos === null ? null : tips}

        {photos === null ? (
          <Card style={styles.ask}>
            <View style={styles.askHead}>
              <SymbolView name="camera.fill" size={20} tintColor={colors.primary} />
              <AppText variant="headline" style={styles.tipText}>
                {t('photo.askTitle')}
              </AppText>
            </View>
            <AppText variant="footnote" muted>
              {t('photo.askBody')}
            </AppText>
            <View style={styles.askButtons}>
              <Button title={t('photo.no')} variant="secondary" onPress={() => onPhotos(false)} />
              <Button title={t('photo.yes')} onPress={() => onPhotos(true)} />
            </View>
          </Card>
        ) : (
          <Card>
            <ToggleRow title={t('photo.toggle')} subtitle={t('photo.toggleHint')} value={photos} onValueChange={onPhotos} />
          </Card>
        )}
        {light && photos === null ? tips : null}

        <Card>
          {rating.state === 'on' || rating.state === 'off' ? (
            <ToggleRow title={t('rating:title')} subtitle={t('rating:scan.hint')} value={rating.state === 'on'} onValueChange={rating.onChange} />
          ) : rating.state === 'tomorrow' ? (
            <ListRow title={t('rating:title')} subtitle={t('rating:card.tomorrow')} />
          ) : (
            <ListRow title={t('rating:title')} subtitle={t('rating:scan.premium')} onPress={rating.onPremium} chevron />
          )}
        </Card>

        <AppText variant="footnote" muted center>
          {t('intro.note')}
        </AppText>
      </ScrollView>
      <View style={styles.footer}>
        <Button title={t('intro.start')} size="large" icon="play.fill" fullWidth onPress={onStart} />
        {free ? (
          <AppText variant="footnote" center>
            {t('free')}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: tokens.space.lg, gap: tokens.space.lg },
  hero: { alignItems: 'center', gap: tokens.space.lg, paddingVertical: tokens.space.sm },
  badge: {
    width: 88,
    height: 88,
    borderRadius: tokens.radius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md, padding: tokens.space.lg },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  tipText: { flex: 1 },
  ask: { padding: tokens.space.lg, gap: tokens.space.sm },
  askHead: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md },
  askButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: tokens.space.sm, marginTop: tokens.space.xs },
  footer: { paddingHorizontal: tokens.space.lg, paddingTop: tokens.space.sm, paddingBottom: tokens.space.md, gap: tokens.space.sm },
}));
