import { Image } from 'expo-image';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LINKS } from '@/constants/links';
import { PAYWALL_BENEFITS, type PaywallBenefit, type PaywallTopic } from '@/constants/paywall';
import { WEEKS } from '@/constants/weeks';
import { useGuideImages } from '@/hooks/useGuide';
import type { PlanCard } from '@/hooks/usePaywall';
import { useTheme } from '@/hooks/useTheme';
import { PLAN_PERIOD, type PlanId } from '@/services/purchases/plans';
import { makeStyles } from '@/theme/makeStyles';

import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { PlanCardView } from './PlanCardView';

interface PaywallViewProps {
  topic: PaywallTopic;
  cards: PlanCard[];
  loading: boolean;
  busy: boolean;
  onPurchase: (id: PlanId) => void;
  onRestore: () => void;
  onClose: () => void;
}

const ICONS: Record<PaywallBenefit, SymbolViewProps['name']> = {
  exercises: 'square.grid.2x2.fill',
  weeks: 'calendar',
  coach: 'sparkles',
  scans: 'faceid',
  rating: 'star.fill',
};

/** The photo gives way on smaller iPhones, so the title, all three prices and the first benefit show without scrolling. */
const heroHeight = (windowHeight: number) => Math.max(64, Math.round(windowHeight * 0.4) - 200);
/** Both guides' photos: eyebrows to mouth in that low strip. */
const HERO_POSITION = { top: '28%', left: '50%' } as const;

/**
 * Pure UI: knows nothing about RevenueCat. The title repeats what was tapped (`topic`), and the plans come before the
 * list. Yearly is pre-selected. Price, period, trial and auto-renewal are stated next to the button, and Restore /
 * Terms / Privacy are always visible (App Store guideline 3.1.2).
 */
export function PaywallView({ topic, cards, loading, busy, onPurchase, onRestore, onClose }: PaywallViewProps) {
  const { t } = useTranslation('paywall');
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const styles = useStyles();
  const [selected, setSelected] = useState<PlanId>('yearly');
  const { hero } = useGuideImages();
  // Yearly is pre-selected; if the store doesn't sell it, the last plan shown.
  const card = cards.find((c) => c.id === selected) ?? cards[cards.length - 1];
  const trial = card.trialDays;

  const footnote = trial
    ? t('trialThen', { count: trial, price: card.price, period: t(PLAN_PERIOD[card.id]) })
    : t('cancelAnytime');

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={[styles.hero, { height: heroHeight(height) }]}>
          <Image source={hero.paywall} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={HERO_POSITION} />
          <SafeAreaView edges={['top']} style={styles.top}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={12} style={styles.close}>
              <SymbolView name="xmark" size={15} weight="bold" tintColor={colors.onImage} />
            </Pressable>
          </SafeAreaView>
        </View>
        <View style={styles.body}>
          <View style={styles.titles}>
            <AppText variant="title" center accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>
              {t(`topics.${topic}.headline`)}
            </AppText>
            {/* "standard" keeps a last word from standing alone on its line, like iOS's own labels. */}
            <AppText muted center lineBreakStrategyIOS="standard">
              {t(`topics.${topic}.subhead`, { free: WEEKS.freeDays })}
            </AppText>
          </View>
          <View style={[styles.plans, loading && styles.loading]} accessibilityRole="radiogroup">
            {cards.map((c) => (
              <PlanCardView key={c.id} card={c} selected={c.id === card.id} onPress={() => setSelected(c.id)} />
            ))}
          </View>
          <View style={styles.benefits}>
            {PAYWALL_BENEFITS[topic].map((benefit) => (
              <View key={benefit} style={styles.benefit}>
                <SymbolView name={ICONS[benefit]} size={20} tintColor={colors.primary} />
                <AppText style={styles.benefitText}>{t(`benefits.${benefit}`)}</AppText>
              </View>
            ))}
          </View>
          <AppText variant="caption" muted center>
            {t('renewal')}
          </AppText>
          <AppText variant="caption" muted center>
            {t('aiNote')}
          </AppText>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button title={trial ? t('startTrial') : t('continue')} onPress={() => onPurchase(card.id)} loading={busy} fullWidth />
        <AppText variant="caption" muted center>
          {footnote}
        </AppText>
        <View style={styles.links}>
          <Pressable onPress={onRestore} accessibilityRole="button" hitSlop={8}>
            <AppText variant="caption" style={styles.link}>
              {t('restoreButton')}
            </AppText>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(LINKS.terms)} accessibilityRole="link" hitSlop={8}>
            <AppText variant="caption" style={styles.link}>
              {t('terms')}
            </AppText>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(LINKS.privacy)} accessibilityRole="link" hitSlop={8}>
            <AppText variant="caption" style={styles.link}>
              {t('privacy')}
            </AppText>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: tokens.space.lg },
  hero: { backgroundColor: colors.heroBackground },
  top: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: tokens.space.lg, paddingTop: tokens.space.sm },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.onImageSoft,
  },
  body: { padding: tokens.space.lg, gap: tokens.space.xl, marginTop: -tokens.space.xl, borderTopLeftRadius: tokens.radius.xl, borderTopRightRadius: tokens.radius.xl, backgroundColor: colors.background },
  titles: { gap: tokens.space.sm },
  benefits: { gap: tokens.space.md },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md },
  benefitText: { flex: 1 },
  plans: { gap: tokens.space.lg },
  loading: { opacity: 0.6 },
  footer: { paddingHorizontal: tokens.space.lg, paddingTop: tokens.space.sm, paddingBottom: tokens.space.sm, gap: tokens.space.sm },
  // Wraps when a language's words don't fit one line (German on a 375-pt iPhone).
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: tokens.space.xl, rowGap: tokens.space.xs },
  link: { color: colors.textMuted, textDecorationLine: 'underline' },
}));
