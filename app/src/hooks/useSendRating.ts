import { File } from 'expo-file-system';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { requestRating } from '@/services/faceRating/client';
import { RatingRequestError, type RatingError, type RatingScan } from '@/services/faceRating/types';
import { deleteScanPhoto, scanPhotoUri } from '@/services/faceTracking';

import { useFaceRatingActions } from './useFaceRatings';
import { usePremium } from './usePremium';

/**
 * Sends one AI rating photo (docs/face-rating.md), with a full scan's numbers when there are some: to our Worker
 * (Google Gemini rates it), then the photo is deleted from the iPhone whatever happened. The rating is saved under
 * `id`: the face scan it belongs to, or its own id when it was asked for before the moves. Returns null, or why there's
 * no rating (freeUsed: the server doesn't see Premium).
 */
export function useSendRating() {
  const { i18n } = useTranslation();
  const actions = useFaceRatingActions();
  const { appUserId } = usePremium();

  return useCallback(
    async (photoName: string, id: string, scan?: RatingScan): Promise<RatingError | null> => {
      try {
        const uri = scanPhotoUri(photoName);
        if (!uri || !appUserId) throw new RatingRequestError('server');
        const photo = await new File(uri).base64();
        const reply = await requestRating({ appUserId, locale: i18n.language, photo, ...(scan ? { scan } : {}) });
        await actions.save({ id, ...reply });
        return null;
      } catch (err) {
        return err instanceof RatingRequestError ? err.kind : 'server';
      } finally {
        // Never kept: the photo was only for this rating.
        deleteScanPhoto(photoName).catch(() => {});
      }
    },
    [actions, appUserId, i18n.language],
  );
}
