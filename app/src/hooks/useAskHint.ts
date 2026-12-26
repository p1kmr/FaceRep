import { useEffect, useState } from 'react';

import { ASK_HINT } from '@/constants/limits';
import { setAskButton } from '@/state/settings/actions';

import { useFaceScans } from './useFaceScans';
import { useSettings, useSettingsDispatch } from './useSettings';

/** What the tip was about when it last showed: once per app launch, and once more after a new face scan. */
let shownFor: string | null = null;

/**
 * When the first-time tip next to the Coach button (components/coach/AskHint) shows: a moment after a main screen opens,
 * ASK_HINT.maxShows times in all, and never again once the user used or closed it (`done`). After a face scan it's about
 * that scan's lowest score.
 */
export function useAskHint(enabled: boolean) {
  const { hintShows } = useSettings().askButton;
  const dispatch = useSettingsDispatch();
  const { latest, isPremium } = useFaceScans();
  const [open, setOpen] = useState(false);
  const topic = latest?.id ?? 'general';
  const canShow = enabled && hintShows < ASK_HINT.maxShows;

  useEffect(() => {
    if (!canShow || shownFor === topic) return;
    const timer = setTimeout(() => {
      shownFor = topic;
      setOpen(true);
      dispatch(setAskButton({ hintShows: hintShows + 1 }));
    }, ASK_HINT.delayMs);
    return () => clearTimeout(timer);
  }, [canShow, topic, hintShows, dispatch]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), ASK_HINT.visibleMs);
    return () => clearTimeout(timer);
  }, [open]);

  return {
    open,
    lowest: latest?.lowest ?? null,
    isPremium,
    hide: () => setOpen(false),
    done: () => {
      setOpen(false);
      if (hintShows < ASK_HINT.maxShows) dispatch(setAskButton({ hintShows: ASK_HINT.maxShows }));
    },
  };
}
