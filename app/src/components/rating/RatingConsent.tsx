import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Gradient } from '@/components/ui/Gradient';
import { SheetHeader } from '@/components/ui/SheetHeader';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';

interface RatingConsentProps {
  isPremium: boolean;
  onConsent: () => void;
  onClose: () => void;
}

/**
 * The AI rating's consent (App Store 5.1.2(i)), asked once, from the face scan (its AI rating switch, or "Get your AI
 * rating" on a scan's result): what it is, where the photo goes, that it isn't kept and that the rating is an AI's
 * estimate. Nothing is taken or sent before Agree.
 */
export function RatingConsent({ isPremium, onConsent, onClose }: RatingConsentProps) {
  const { t } = useTranslation('rating');
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <SheetHeader title={t('title')} onClose={onClose} />
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="never">
        <View style={styles.hero}>
          <View style={styles.badge}>
            <Gradient colors={[colors.primaryEnd, colors.primary]} />
            <SymbolView name="star.fill" size={40} tintColor={colors.onPrimary} />
          </View>
          <AppText variant="headline" center>
            {t('intro.body')}
          </AppText>
        </View>

        <Card style={styles.consent}>
          <AppText variant="headline">{t('consent.title')}</AppText>
          <AppText>{t('consent.what')}</AppText>
          <AppText variant="footnote" muted>
            {t('consent.storage')}
          </AppText>
          <AppText variant="footnote" muted>
            {t('consent.estimate')}
          </AppText>
          <AppText variant="footnote" muted>
            {t('consent.own')}
          </AppText>
          <AppText variant="caption" muted>
            {t('consent.withdraw')}
          </AppText>
        </Card>

        <AppText variant="footnote" muted center>
          {isPremium ? t('intro.premium') : t('intro.free')}
        </AppText>
      </ScrollView>
      <View style={styles.footer}>
        <Button title={t('consent.allow')} fullWidth onPress={onConsent} />
        <Button title={t('consent.notNow')} variant="ghost" fullWidth onPress={onClose} />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: tokens.space.lg, gap: tokens.space.lg },
  hero: { alignItems: 'center', gap: tokens.space.lg, paddingVertical: tokens.space.sm },
  badge: { width: 88, height: 88, borderRadius: tokens.radius.xl, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  consent: { padding: tokens.space.lg, gap: tokens.space.sm },
  footer: { paddingHorizontal: tokens.space.lg, paddingTop: tokens.space.sm, paddingBottom: tokens.space.md, gap: tokens.space.sm },
}));
