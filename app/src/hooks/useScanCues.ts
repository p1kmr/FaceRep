import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo } from 'react-native';

import { beeps } from '@/services/beeps';
import type { ScanRunView } from '@/services/faceScan/engine';
import { haptics } from '@/services/haptics';
import { voice } from '@/services/voice';

import { useBeeps } from './useBeeps';
import { useSettings } from './useSettings';

/**
 * The face scan's cues, as Settings → Sound cues (or the scan's speaker button) says: the iPhone's voice says each
 * move once when it's shown, or beeps mark the countdown and the start and end of each hold; haptics always. With
 * VoiceOver on, it reads the move instead of the voice, so the two never talk over each other. `active`: the scan is
 * running; `open`: past the intro (the beeps stay loaded).
 */
export function useScanCues(view: ScanRunView, { active, open }: { active: boolean; open: boolean }) {
  const { t, i18n } = useTranslation('scan');
  const { soundCues } = useSettings();
  const beepsOn = soundCues === 'beeps';
  useBeeps(beepsOn && open);

  const [screenReader, setScreenReader] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setScreenReader, () => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);
    return () => sub.remove();
  }, []);

  // The speaker button turned the voice off: a cue that's still talking stops.
  useEffect(() => {
    if (soundCues !== 'voice') voice.stop();
  }, [soundCues]);

  // Beeps: 3, 2, 1 before the first move.
  useEffect(() => {
    if (active && beepsOn && view.countdown) beeps.play('count');
  }, [active, beepsOn, view.countdown]);

  // Each move is said once when it's shown, and felt (and with beeps heard) when its measuring starts and ends.
  const last = useRef('');
  useEffect(() => {
    if (!active) return;
    const cue = `${view.stage}:${view.step}`;
    if (cue === last.current) return;
    last.current = cue;
    const say = (text: string) => {
      if (screenReader) AccessibilityInfo.announceForAccessibility(text);
      else if (soundCues === 'voice') voice.say(text, i18n.language);
    };
    if (view.stage === 'prepare') say(t(`steps.${view.stepId}.title`));
    else if (view.stage === 'choice') {
      haptics.tap();
      say(t('choice.title'));
    } else if (view.stage === 'hold') {
      haptics.squeeze();
      if (beepsOn) beeps.play('go');
    } else if (view.stage === 'release') {
      haptics.release();
      if (beepsOn) beeps.play('release');
    }
  }, [active, view.stage, view.step, view.stepId, soundCues, beepsOn, screenReader, t, i18n.language]);

  /** Before a new run, so its first cue plays again. */
  const reset = useCallback(() => {
    last.current = '';
  }, []);

  /** The scan is done. */
  const done = useCallback(() => {
    if (soundCues === 'voice') voice.say(t('status.done'), i18n.language);
    else if (soundCues === 'beeps') beeps.play('done');
  }, [soundCues, t, i18n.language]);

  return { reset, done };
}
