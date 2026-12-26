import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, type AlertButton } from 'react-native';

import { paywallFor } from '@/constants/paywall';
import type { RatingError } from '@/services/faceRating/types';
import { haptics } from '@/services/haptics';
import { createId } from '@/utils/ids';

import { useSendRating } from './useSendRating';

/** A rating that failed this way may work with another photo, and the try wasn't counted. */
const RETRY: RatingError[] = ['noFace', 'manyFaces', 'unclear', 'offline', 'server', 'notConfigured'];

/**
 * "AI rating now" in the face scan's choice (docs/face-rating.md): the relaxed face's photo alone is sent (no scan is
 * saved) and the rating gets its own id; then its result (rate-result), the paywall when the server doesn't see Premium, or an
 * alert with another try (`onRetry`: the scan from the start).
 */
export function useRatingNow({ takePhoto, onRetry }: { takePhoto: () => Promise<string | null>; onRetry: () => void }) {
  const { t } = useTranslation('rating');
  const sendRating = useSendRating();

  return async () => {
    const name = await takePhoto();
    const id = createId();
    const error = name ? await sendRating(name, id) : 'server';
    if (!error) {
      haptics.success();
      router.replace({ pathname: '/rate-result', params: { id } });
      return;
    }
    haptics.warning();
    if (error === 'freeUsed') {
      router.replace(paywallFor('rating'));
      return;
    }
    const key = error === 'notConfigured' ? 'server' : error;
    const buttons: AlertButton[] = [{ text: t('error.close'), style: 'cancel', onPress: () => router.back() }];
    if (RETRY.includes(error)) buttons.push({ text: t('error.retry'), onPress: onRetry });
    Alert.alert(t(`error.${key}.title`), t(`error.${key}.body`), buttons);
  };
}
