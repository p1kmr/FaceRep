import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { openSystemSettings } from '@/services/notifications/reminder';

/** ARError.Code.cameraUnauthorized. */
const CAMERA_UNAUTHORIZED = 103;
/** ARError.Code.sensorUnavailable and sensorFailed. */
const SENSOR_ERRORS = [101, 102];

/**
 * ARKit stopped after its own retries (FaceTrackingView.swift): the scan stops and an alert says why. The code is
 * Apple's ARError: 103 is no camera permission; the others are shown so a failure on someone's iPhone can be looked
 * up. A sensor error usually means the TrueDepth camera (Face ID's) isn't working, while the plain camera still does.
 */
export function useScanFailure(failed: number | null, { onStop, onRetry }: { onStop: () => void; onRetry: () => void }) {
  const { t } = useTranslation('scan');
  const handlers = useRef({ onStop, onRetry });
  useEffect(() => {
    handlers.current = { onStop, onRetry };
  });

  useEffect(() => {
    if (failed === null) return;
    handlers.current.onStop();
    if (failed === CAMERA_UNAUTHORIZED) {
      Alert.alert(t('noCamera.title'), t('noCamera.body'), [
        { text: t('noCamera.cancel'), style: 'cancel', onPress: () => router.back() },
        { text: t('noCamera.open'), onPress: openSystemSettings },
      ]);
      return;
    }
    const texts = SENSOR_ERRORS.includes(failed) ? 'noTracking' : 'failed';
    Alert.alert(t(`${texts}.title`), t(`${texts}.body`, { code: failed }), [
      { text: t('failed.close'), style: 'cancel', onPress: () => router.back() },
      { text: t('failed.retry'), onPress: () => handlers.current.onRetry() },
    ]);
  }, [failed, t]);
}
