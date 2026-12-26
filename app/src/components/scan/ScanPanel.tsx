import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { SCAN_MOVE_IDS, SCAN_STEPS } from '@/constants/faceScan';
import { useTheme } from '@/hooks/useTheme';
import type { ScanRunView } from '@/services/faceScan/engine';
import { makeStyles } from '@/theme/makeStyles';

import { ScanChoice } from './ScanChoice';

interface ScanPanelProps {
  view: ScanRunView;
  photoSaved: boolean;
  /** The AI rating's photo was taken in this scan (it's sent when the scan ends, or now from the choice). */
  ratingTaken: boolean;
  saving: boolean;
  /** The AI rating's photo is being rated. */
  rating: boolean;
  /** Skips the move on screen (shown while it can be skipped). */
  onSkip: () => void;
  /** After the relaxed face, with the AI rating on: the rating now, or the moves first. */
  onRatingNow: () => void;
  onMoves: () => void;
}

/** What the status line says: a problem first (the face can't be measured), else where the step is. */
function statusKey(view: ScanRunView, saving: boolean): string {
  if (saving) return 'saving';
  if (view.stage === 'done') return 'done';
  if (view.stage === 'find') return view.issue && view.issue !== 'noFace' ? view.issue : 'find';
  if (view.issue) return view.issue;
  if (view.stage === 'countdown') return 'ready';
  if (view.stage === 'release') return 'relax';
  return view.stage === 'hold' ? 'hold' : 'ready';
}

/**
 * The bottom of the scan screen: the move in big letters, how to do it, and a status line (what the scan is waiting
 * for, or "Hold it"; at the end "Rating your photo…" with the AI rating on). Skip at its top while a move can be
 * skipped. After the relaxed face with the AI rating on, the choice instead (ScanChoice). Read out by VoiceOver as it
 * changes.
 */
export function ScanPanel({ view, photoSaved, ratingTaken, saving, rating, onSkip, onRatingNow, onMoves }: ScanPanelProps) {
  const { t } = useTranslation(['scan', 'rating']);
  const styles = useStyles();
  const { colors } = useTheme();
  const choosing = view.stage === 'choice' && !saving && !rating;
  // Before the first move (finding the face, the countdown) the panel shows the first step: relax.
  const step = view.stage === 'release' ? Math.min(view.step + 1, SCAN_STEPS.length - 1) : view.step;
  const id = SCAN_STEPS[step];
  const warn = !!view.issue && view.stage !== 'done' && !saving && !rating && !choosing;
  const status = rating ? t('rating:camera.sending') : choosing ? (ratingTaken ? null : t('rating:camera.hold')) : t(`status.${statusKey(view, saving)}`);

  return (
    <View style={styles.panel}>
      {choosing ? null : (
        <View style={styles.top}>
          <AppText variant="caption" style={styles.stepOf}>
            {t('stepOf', { step: step + 1, count: SCAN_STEPS.length })}
          </AppText>
          {view.canSkip && !saving && !rating ? (
            <Pressable
              onPress={onSkip}
              accessibilityRole="button"
              accessibilityLabel={t('skipA11y')}
              hitSlop={10}
              style={({ pressed }) => [styles.status, pressed && styles.pressed]}
            >
              <AppText variant="footnote" style={styles.statusText}>
                {t('skip')}
              </AppText>
              <SymbolView name="forward.fill" size={12} tintColor={colors.onImage} />
            </Pressable>
          ) : null}
        </View>
      )}
      <AppText
        variant="brand"
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={styles.title}
        accessibilityLiveRegion="polite"
        accessibilityRole="header"
      >
        {(choosing ? t('choice.title') : t(`steps.${id}.title`)).toUpperCase()}
      </AppText>
      <AppText variant="footnote" style={styles.hint}>
        {choosing ? t('choice.hint', { n: SCAN_MOVE_IDS.length }) : t(`steps.${id}.hint`)}
      </AppText>
      <View style={styles.row}>
        {status ? (
          <View style={[styles.status, warn && { backgroundColor: colors.warning }]}>
            <AppText variant="footnote" style={styles.statusText} accessibilityLiveRegion="polite">
              {status}
            </AppText>
          </View>
        ) : null}
        {photoSaved ? (
          <View style={styles.status} accessible accessibilityLabel={t('photo.saved')}>
            <SymbolView name="camera.fill" size={13} tintColor={colors.onImage} />
            <AppText variant="footnote" style={styles.statusText}>
              {t('photo.saved')}
            </AppText>
          </View>
        ) : null}
        {ratingTaken ? (
          <View style={styles.status} accessible accessibilityLabel={t('rating:camera.taken')}>
            <SymbolView name="star.fill" size={13} tintColor={colors.onImage} />
            <AppText variant="footnote" style={styles.statusText}>
              {t('rating:camera.taken')}
            </AppText>
          </View>
        ) : null}
      </View>
      {choosing ? <ScanChoice ready={ratingTaken} onNow={onRatingNow} onMoves={onMoves} /> : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  panel: {
    marginHorizontal: tokens.space.lg,
    padding: tokens.space.lg,
    gap: tokens.space.xs,
    borderRadius: tokens.radius.xl,
    backgroundColor: colors.overlay,
  },
  // As high as Skip, which comes and goes: the panel never jumps.
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space.md, minHeight: 32 },
  stepOf: { flexShrink: 1, color: colors.onImage, opacity: 0.75, fontWeight: tokens.font.weight.semibold },
  title: { fontSize: 34, lineHeight: 40, color: colors.onImage },
  hint: { color: colors.onImage, opacity: 0.85 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space.sm, marginTop: tokens.space.sm },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space.xs,
    paddingHorizontal: tokens.space.md,
    paddingVertical: tokens.space.xs + 2,
    borderRadius: tokens.radius.pill,
    backgroundColor: colors.onImageSoft,
  },
  statusText: { color: colors.onImage, fontWeight: tokens.font.weight.semibold },
  pressed: { opacity: 0.7 },
}));
