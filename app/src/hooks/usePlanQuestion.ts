import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { SCAN_MOVES } from '@/constants/faceScan';
import type { MoveScore } from '@/services/faceScan/score';

/**
 * Opens the Coach with "Plan exercises for my <area>" filled in, for the area of a face scan's lowest score. It names the
 * area only, never a score; the user reads it and sends it (or not), and without Premium Send opens the paywall.
 */
export function usePlanQuestion() {
  const { t } = useTranslation('scan');
  return (lowest: MoveScore) => router.push({ pathname: '/coach', params: { q: t(`plan.question.${SCAN_MOVES[lowest.id].area}`) } });
}
