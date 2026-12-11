import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { SOUND_CUES, SOUND_ICONS, type SoundCues } from '@/constants/sounds';
import { useSettings, useSettingsDispatch } from '@/hooks/useSettings';
import { setSoundCues } from '@/state/settings/actions';
import { makeStyles } from '@/theme/makeStyles';

import { ScanStepDots } from './ScanStepDots';

/** How long the speaker button's new choice shows in place of the steps. */
const NOTE_MS = 1500;

interface ScanTopBarProps {
  step: number;
  done: boolean;
  onClose: () => void;
  /** Space above (the status bar). */
  top: number;
}

/**
 * The face scan's top bar: stop, the steps, and the speaker button. Like the workout player's, it goes voice → beeps →
 * off (Settings → Sound cues, shared with workouts), and the new choice shows for a moment in place of the steps.
 */
export function ScanTopBar({ step, done, onClose, top }: ScanTopBarProps) {
  const { t } = useTranslation(['scan', 'workout']);
  const styles = useStyles();
  const { soundCues } = useSettings();
  const dispatch = useSettingsDispatch();
  const [note, setNote] = useState<SoundCues | null>(null);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), NOTE_MS);
    return () => clearTimeout(timer);
  }, [note]);

  const nextSound = () => {
    const next = SOUND_CUES[(SOUND_CUES.indexOf(soundCues) + 1) % SOUND_CUES.length];
    dispatch(setSoundCues(next));
    setNote(next);
    AccessibilityInfo.announceForAccessibility(t(`workout:sound.${next}`));
  };

  return (
    <View style={[styles.top, { paddingTop: top }]}>
      <IconButton icon="xmark" onPress={onClose} accessibilityLabel={t('cancel')} />
      {note ? (
        <AppText variant="caption" style={styles.note} numberOfLines={1}>
          {t(`workout:sound.${note}`).toUpperCase()}
        </AppText>
      ) : (
        <ScanStepDots step={step} done={done} />
      )}
      <IconButton
        icon={SOUND_ICONS[soundCues]}
        onPress={nextSound}
        accessibilityLabel={t('workout:sound.label')}
        value={t(`workout:sound.${soundCues}`)}
        tone={soundCues === 'off' ? 'surface' : 'primary'}
      />
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.space.lg,
  },
  note: { color: colors.onImage, fontWeight: tokens.font.weight.semibold },
}));
