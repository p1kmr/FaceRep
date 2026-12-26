import { useCameraPermissions } from 'expo-camera';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, AppState, View, type AlertButton } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RatingCameraPanel } from '@/components/rating/RatingCameraPanel';
import { RatingConsent } from '@/components/rating/RatingConsent';
import { CameraGuide } from '@/components/scan/CameraGuide';
import { ScanCamera } from '@/components/scan/ScanCamera';
import { IconButton } from '@/components/ui/IconButton';
import { LightStatusBar } from '@/components/ui/LightStatusBar';
import { paywallFor } from '@/constants/paywall';
import { useFaceRatings } from '@/hooks/useFaceRatings';
import { useFaceScans } from '@/hooks/useFaceScans';
import { useRatingCapture } from '@/hooks/useRatingCapture';
import { useSendRating } from '@/hooks/useSendRating';
import { useSettings, useSettingsDispatch } from '@/hooks/useSettings';
import { ratingScanOf } from '@/services/faceRating/scanInput';
import type { RatingError } from '@/services/faceRating/types';
import { deleteScanPhoto, faceScanMode, simulatorCamera } from '@/services/faceTracking';
import { haptics } from '@/services/haptics';
import { openSystemSettings } from '@/services/notifications/reminder';
import { setRatingConsent } from '@/state/settings/actions';
import { makeStyles } from '@/theme/makeStyles';
import { createId } from '@/utils/ids';

const KEEP_AWAKE_TAG = 'ai-rating';
/** ARError.Code.cameraUnauthorized. */
const CAMERA_UNAUTHORIZED = 103;
/** Another photo may work, and the try wasn't counted. */
const RETRY: RatingError[] = ['noFace', 'manyFaces', 'unclear', 'offline', 'server', 'notConfigured'];

/**
 * The AI rating's own camera (docs/face-rating.md), opened from a face scan's result when the scan has no rating: "Get
 * your AI rating", or another try after an error. The consent first if it wasn't given, then the front camera takes one
 * photo when the face is straight and close enough; it's sent with the scan's numbers to our Worker (Google Gemini rates
 * it), deleted, and the rating is saved under the scan's id, so the result shows it. ?scan=<scan id>. Without Premium: the paywall; a
 * note when today's rating is done.
 */
export default function RateScreen() {
  const { scan } = useLocalSearchParams<{ scan?: string }>();
  const { t } = useTranslation(['rating', 'scan']);
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const ratings = useFaceRatings();
  const { scans } = useFaceScans();
  const sendRating = useSendRating();
  const settings = useSettings();
  const dispatch = useSettingsDispatch();
  const [permission, requestPermission] = useCameraPermissions();
  // Decided when the screen opens: this rating is today's.
  const [allowed] = useState(!!scan && ratings.canRate);
  // paused: the camera is off while an alert asks what next.
  const [phase, setPhase] = useState<'consent' | 'camera' | 'paused' | 'sending'>(settings.ratingConsent === true ? 'camera' : 'consent');
  const [id, setId] = useState(createId);
  const [standIn] = useState(() => (faceScanMode === 'simulated' ? simulatorCamera('scan') : null));
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const retry = () => {
    setId(createId());
    setPhase('camera');
  };

  const fail = (kind: RatingError) => {
    haptics.warning();
    if (kind === 'freeUsed') {
      router.replace(paywallFor('rating'));
      return;
    }
    const key = kind === 'notConfigured' ? 'server' : kind;
    const buttons: AlertButton[] = RETRY.includes(kind)
      ? [
          { text: t('rating:error.close'), style: 'cancel', onPress: close },
          { text: t('rating:error.retry'), onPress: retry },
        ]
      : [{ text: t('rating:error.close'), onPress: close }];
    Alert.alert(t(`rating:error.${key}.title`), t(`rating:error.${key}.body`), buttons);
  };

  const onPhoto = async (name: string) => {
    // Taken just as the app was left, or without a scan: never sent.
    if (phase !== 'camera' || !scan) {
      deleteScanPhoto(name).catch(() => {});
      return;
    }
    setPhase('sending');
    haptics.tap();
    const moves = scans.find((s) => s.id === scan)?.moves;
    const error = await sendRating(name, scan, moves ? ratingScanOf(moves) : undefined);
    if (error) fail(error);
    else {
      haptics.success();
      close();
    }
  };

  const noCamera = () =>
    Alert.alert(t('scan:noCamera.title'), t('scan:noCamera.body'), [
      { text: t('scan:noCamera.cancel'), style: 'cancel', onPress: close },
      { text: t('scan:noCamera.open'), onPress: openSystemSettings },
    ]);

  const capture = useRatingCapture({
    running: allowed && phase === 'camera',
    id,
    onPhoto,
    onTimeout: () => {
      setPhase('paused');
      Alert.alert(t('rating:error.timeout.title'), t('rating:error.timeout.body'), [
        { text: t('rating:error.close'), style: 'cancel', onPress: close },
        { text: t('rating:error.retry'), onPress: retry },
      ]);
    },
    // ARKit stopped after its own retries (as in the face scan): 103 is no camera permission.
    onFailed: (code) => {
      setPhase('paused');
      if (code === CAMERA_UNAUTHORIZED) noCamera();
      else Alert.alert(t('scan:failed.title'), t('scan:failed.body', { code }), [{ text: t('scan:failed.close'), style: 'cancel', onPress: close }]);
    },
  });

  // Opened without a rating to make: Premium's for today is done (a note), else the paywall.
  useEffect(() => {
    if (allowed) return;
    if (!scan || !ratings.available) router.replace('/');
    else if (ratings.isPremium) Alert.alert(t('rating:error.today.title'), t('rating:error.today.body'), [{ text: t('rating:error.close'), onPress: close }]);
    else router.replace(paywallFor('rating'));
    // Only when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Leaving the app stops the camera: this try ends and nothing is taken.
  useEffect(() => {
    if (phase !== 'camera') return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    const sub = AppState.addEventListener('change', (state) => state === 'background' && close());
    return () => {
      sub.remove();
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [phase]);

  // After the consent: the camera, asking for it if the face scan didn't already.
  const agree = async () => {
    dispatch(setRatingConsent(true));
    if (faceScanMode === 'camera' && !permission?.granted) {
      const answer = permission && !permission.canAskAgain ? permission : await requestPermission();
      if (!answer.granted) {
        noCamera();
        return;
      }
    }
    retry();
  };

  if (!allowed) return <View style={styles.root} />;

  if (phase === 'consent') return <RatingConsent onConsent={agree} onClose={close} />;

  const sending = phase === 'sending';
  const tone = sending || !capture.issue ? 'good' : capture.issue === 'find' ? 'none' : 'warn';
  return (
    <View style={styles.root}>
      <LightStatusBar />
      {/* A new camera view for each try, like the face scan. */}
      <ScanCamera key={id} active={phase === 'camera'} onFace={capture.onFace} />
      <CameraGuide
        progress={sending ? 1 : capture.progress}
        tone={tone}
        part={tone === 'none' ? null : 'movement'}
        countdown={null}
        caption={faceScanMode === 'simulated' && !standIn ? t('rating:camera.simulator') : undefined}
      />
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <IconButton icon="xmark" onPress={close} accessibilityLabel={t('rating:error.close')} />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <RatingCameraPanel issue={capture.issue} sending={sending} />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  root: { flex: 1, backgroundColor: colors.heroBackground },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', paddingHorizontal: tokens.space.lg },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
}));
