import { useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RatingConsent } from '@/components/rating/RatingConsent';
import { CameraGuide } from '@/components/scan/CameraGuide';
import { ScanCamera } from '@/components/scan/ScanCamera';
import { ScanIntro, type ScanRatingOption } from '@/components/scan/ScanIntro';
import { ScanPanel } from '@/components/scan/ScanPanel';
import { ScanTopBar } from '@/components/scan/ScanTopBar';
import { LightStatusBar } from '@/components/ui/LightStatusBar';
import { paywallFor } from '@/constants/paywall';
import { useFaceRatings } from '@/hooks/useFaceRatings';
import { useFaceScanActions, useFaceScans } from '@/hooks/useFaceScans';
import { useRatingNow } from '@/hooks/useRatingNow';
import { useScanCues } from '@/hooks/useScanCues';
import { useScanFailure } from '@/hooks/useScanFailure';
import { useScanRun } from '@/hooks/useScanRun';
import { useScanSession } from '@/hooks/useScanSession';
import { useSendRating } from '@/hooks/useSendRating';
import { useSettings, useSettingsDispatch } from '@/hooks/useSettings';
import { ratingScanOf } from '@/services/faceRating/scanInput';
import { tooStill, type RawScan } from '@/services/faceScan/score';
import { deleteScanPhoto, faceScanMode, simulatorCamera } from '@/services/faceTracking';
import { haptics } from '@/services/haptics';
import { partInView } from '@/services/scanLook/parts';
import { openSystemSettings } from '@/services/notifications/reminder';
import { voice } from '@/services/voice';
import { setRatingConsent, setScanPhotos } from '@/state/settings/actions';
import { makeStyles } from '@/theme/makeStyles';
import { createId } from '@/utils/ids';

/**
 * The face scan (docs/face-scan.md): the intro (tips, the progress photo question, the AI rating switch), then about
 * 35 seconds in front of the camera, one move at a time (each can be skipped), then the results (scan-result). Without
 * Premium there are FREE_LIMITS.scans in all, showing the lowest score (the intro says so); with none left this opens
 * the paywall. Leaving the app or closing the scan stops it, saves nothing and sends nothing. A face that never moved
 * (a picture) gives no scan.
 * With the AI rating on (docs/face-rating.md: its consent first, and a rating left) one photo is taken during the
 * relaxed face, then the scan asks: the AI rating now (the photo alone, no scan saved: rate-result), or the moves first
 * (the photo and the scan's numbers are sent once the scan is saved; the rating is saved under the scan's id).
 * ?start=1 starts at once, only in the Simulator (its pretend face), for tests and screenshot captures without taps.
 */
export default function ScanScreen() {
  const { t } = useTranslation('scan');
  const params = useLocalSearchParams<{ start?: string }>();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const scans = useFaceScans();
  const actions = useFaceScanActions();
  const settings = useSettings();
  const dispatch = useSettingsDispatch();
  const ratings = useFaceRatings();
  const sendRating = useSendRating();
  const [permission, requestPermission] = useCameraPermissions();
  // Decided when the screen opens: finishing this scan may use the last free one.
  const [allowed] = useState(scans.canScan);
  const [phase, setPhase] = useState<'intro' | 'consent' | 'scanning' | 'saving' | 'rating'>('intro');
  // The AI rating switch: on unless turned off here, but only with its consent and a rating left.
  const [ratingWanted, setRatingWanted] = useState(true);
  const ratingOn = ratingWanted && settings.ratingConsent === true && ratings.canRate;
  const [id, setId] = useState(createId);
  const scanning = phase === 'scanning';
  // The Simulator says under the oval that a pretend face does the moves, except behind the store screenshots'
  // stand-in picture (ScanCamera) and at the choice after the relaxed face (its taller panel covers the oval's foot).
  const [standIn] = useState(() => (faceScanMode === 'simulated' ? simulatorCamera('scan') : null));

  /** Another run from the start (a new id, so a new camera session). */
  const again = () => {
    cues.reset();
    setId(createId());
    setPhase('scanning');
  };

  const onDone = async (readings: RawScan | null, photo: string | null, ratingPhoto: string | null) => {
    const still = !!readings && tooStill(readings);
    if (!readings || still) {
      for (const name of [photo, ratingPhoto]) if (name) deleteScanPhoto(name).catch(() => {});
      haptics.warning();
      const texts = still ? 'still' : 'tooFew';
      Alert.alert(t(`${texts}.title`), t(`${texts}.body`), [
        { text: t('tooFew.close'), style: 'cancel', onPress: () => router.back() },
        { text: t('tooFew.retry'), onPress: again },
      ]);
      return;
    }
    setPhase('saving');
    haptics.success();
    cues.done();
    await actions.save({ id, moves: readings, photo, open: scans.isPremium });
    // The AI rating: its photo and the scan's numbers are sent only now that the scan is saved. Without a photo (the
    // face never passed the rating's checks) the result offers another try ('timeout').
    let rating: string | null = null;
    if (ratingPhoto) {
      setPhase('rating');
      rating = await sendRating(ratingPhoto, id, ratingScanOf(readings));
    } else if (ratingOn) rating = 'timeout';
    router.replace({ pathname: '/scan-result', params: { id, fresh: '1', ...(rating ? { rating } : {}) } });
  };

  const run = useScanRun({ running: scanning, id, photo: settings.scanPhotos === true, rating: ratingOn, onDone });
  const { view, discard } = run;
  const cues = useScanCues(view, { active: scanning, open: phase !== 'intro' && phase !== 'consent' });
  useScanFailure(run.failed, {
    onStop: () => {
      discard();
      voice.stop();
    },
    onRetry: again,
  });

  // The AI rating now, from the relaxed face's photo alone (the camera stops, no scan is saved).
  const rateNow = useRatingNow({ takePhoto: run.ratingOnly, onRetry: again });
  const ratingNow = () => {
    setPhase('rating');
    rateNow();
  };

  // Opened without a free scan left (or on an iPhone that can't scan): the paywall instead.
  useEffect(() => {
    if (!allowed) router.replace(scans.available ? paywallFor('scan') : '/');
  }, [allowed, scans.available]);

  useScanSession(scanning, () => {
    discard();
    voice.stop();
    setPhase('intro');
    setId(createId());
  });

  useEffect(() => {
    if (run.photoSaved) haptics.tap();
  }, [run.photoSaved]);

  const autoStarted = useRef(false);
  useEffect(() => {
    if (params.start !== '1' || faceScanMode !== 'simulated' || !allowed || autoStarted.current) return;
    autoStarted.current = true;
    cues.reset();
    setPhase('scanning');
  }, [params.start, allowed, cues]);

  const close = () => {
    discard();
    voice.stop();
    router.back();
  };

  const start = async () => {
    if (faceScanMode === 'camera' && !permission?.granted) {
      const answer = permission && !permission.canAskAgain ? permission : await requestPermission();
      if (!answer.granted) {
        Alert.alert(t('noCamera.title'), t('noCamera.body'), [
          { text: t('noCamera.cancel'), style: 'cancel' },
          { text: t('noCamera.open'), onPress: openSystemSettings },
        ]);
        return;
      }
    }
    cues.reset();
    setPhase('scanning');
  };

  if (!allowed) return <View style={styles.root} />;

  if (phase === 'consent') {
    return (
      <RatingConsent
        onConsent={() => {
          dispatch(setRatingConsent(true));
          setRatingWanted(true);
          setPhase('intro');
        }}
        onClose={() => setPhase('intro')}
      />
    );
  }

  if (phase === 'intro') {
    const rating: ScanRatingOption = {
      state: ratings.canRate ? (ratingOn ? 'on' : 'off') : ratings.isPremium ? 'tomorrow' : 'premium',
      onChange: (on) => (on && settings.ratingConsent !== true ? setPhase('consent') : setRatingWanted(on)),
      onPremium: () => router.push(paywallFor('rating')),
    };
    return (
      <ScanIntro
        photos={settings.scanPhotos}
        onPhotos={(on) => dispatch(setScanPhotos(on))}
        rating={rating}
        free={!scans.isPremium}
        onStart={start}
        onClose={close}
      />
    );
  }

  const tone = view.issue && view.stage !== 'find' ? 'warn' : view.stage === 'find' ? 'none' : 'good';
  return (
    <View style={styles.root}>
      <LightStatusBar />
      {/* A new native view (and ARKit session) for each run, so "Try again" after a failure starts the camera fresh. */}
      <ScanCamera key={id} active={scanning} onFace={run.onFace} />
      <CameraGuide
        progress={view.stage === 'hold' ? view.progress : 0}
        tone={tone}
        part={partInView(view)}
        countdown={view.countdown}
        caption={faceScanMode === 'simulated' && !standIn && view.stage !== 'choice' ? t('simulator') : undefined}
      />
      <ScanTopBar step={view.step} done={view.stage === 'done'} onClose={close} top={insets.top + 8} />
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <ScanPanel
          view={view}
          photoSaved={run.photoSaved}
          ratingTaken={run.ratingTaken}
          saving={phase === 'saving'}
          rating={phase === 'rating'}
          onSkip={run.skip}
          onRatingNow={ratingNow}
          onMoves={run.proceed}
        />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  root: { flex: 1, backgroundColor: colors.heroBackground },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
}));
