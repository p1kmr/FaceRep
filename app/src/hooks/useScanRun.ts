import { useCallback, useEffect, useRef, useState } from 'react';
import type { NativeSyntheticEvent } from 'react-native';

import { ratingPhotoName } from '@/constants/faceRating';
import { SCAN } from '@/constants/faceScan';
import { scanRatingMoment } from '@/services/faceRating/capture';
import {
  continueScan,
  createScanRun,
  scanRunReducer,
  scanRunView,
  scanSample,
  skipMove,
  type ScanRunState,
  type ScanRunView,
} from '@/services/faceScan/engine';
import { scanReadings } from '@/services/faceScan/readings';
import type { RawScan } from '@/services/faceScan/score';
import { createSimulatedFace } from '@/services/faceScan/simulatedFace';
import { deleteScanPhoto, faceScanMode, takeScanPhoto, type NativeFaceEvent } from '@/services/faceTracking';

interface ScanRunOptions {
  /** The camera runs and samples count (false on the intro and while saving). A new run starts each time it turns on. */
  running: boolean;
  /** The scan's id: its photo is "<id>.jpg". */
  id: string;
  /** Save a progress photo during the relaxed face (the user said yes to scan photos). */
  photo: boolean;
  /**
   * Take the AI rating's photo during the relaxed face (the rating is on for this scan, after its consent), then wait
   * for the choice: the rating now (ratingOnly) or the moves first (proceed).
   */
  rating: boolean;
  /**
   * Once, at the end: the readings (null when too few moves could be read), the progress photo's file name and the AI
   * rating photo's (null when none was taken).
   */
  onDone: (readings: RawScan | null, photo: string | null, ratingPhoto: string | null) => void;
}

const sameView = (a: ScanRunView, b: ScanRunView) =>
  a.stage === b.stage &&
  a.step === b.step &&
  a.issue === b.issue &&
  a.countdown === b.countdown &&
  a.canSkip === b.canSkip &&
  Math.abs(a.progress - b.progress) < 0.02;

/**
 * Runs a face scan (services/faceScan/engine.ts): the camera's samples, or the Simulator's pretend face, go into the
 * engine; the screen gets what to show. The engine lives in a ref (15 samples a second) and the screen re-renders
 * only when something it shows changes. The progress photo is taken halfway through the relaxed face, while the face
 * is still and looking at the screen; the AI rating's photo earlier in it, once the face also passes the rating's
 * checks (scanRatingMoment). Both are files on the iPhone until the scan ends: a scan that's left deletes them.
 * The person can skip a move (skip) and, with the AI rating, pick after the relaxed face: the moves (proceed) or the
 * rating now (ratingOnly: the run ends, nothing is saved).
 */
export function useScanRun({ running, id, photo, rating, onDone }: ScanRunOptions) {
  const engine = useRef<ScanRunState>(createScanRun());
  const [view, setView] = useState<ScanRunView>(() => scanRunView(createScanRun()));
  const [photoSaved, setPhotoSaved] = useState(false);
  const [ratingTaken, setRatingTaken] = useState(false);
  /** ARKit's error code when the camera stopped for good (no permission, camera taken). */
  const [failed, setFailed] = useState<number | null>(null);
  const photoTask = useRef<Promise<string | null> | null>(null);
  const ratingTask = useRef<Promise<string | null> | null>(null);
  const finished = useRef(false);
  const onDoneRef = useRef(onDone);
  const ratingFor = useRef({ id, rating });
  useEffect(() => {
    onDoneRef.current = onDone;
    ratingFor.current = { id, rating };
  });

  const feed = useCallback((raw: NativeFaceEvent) => {
    if (finished.current) return;
    engine.current = scanRunReducer(engine.current, scanSample(raw));
    const next = scanRunView(engine.current);
    setView((prev) => (sameView(prev, next) ? prev : next));
    if (!ratingFor.current.rating || ratingTask.current || !scanRatingMoment(next, raw)) return;
    const task: Promise<string | null> = takeScanPhoto(ratingPhotoName(ratingFor.current.id)).then(
      (name) => {
        setRatingTaken(true);
        return name;
      },
      () => {
        // No picture: the next good sample of the relaxed face tries again.
        if (ratingTask.current === task) ratingTask.current = null;
        return null;
      },
    );
    ratingTask.current = task;
  }, []);

  /** A change the person made (continue, skip), applied like a sample. */
  const act = useCallback((change: (s: ScanRunState) => ScanRunState) => {
    if (finished.current) return;
    engine.current = change(engine.current);
    const next = scanRunView(engine.current);
    setView((prev) => (sameView(prev, next) ? prev : next));
  }, []);
  const proceed = useCallback(() => act(continueScan), [act]);
  const skip = useCallback(() => act(skipMove), [act]);

  /**
   * The AI rating now, without the moves: the run ends (no scan is saved, its progress photo is deleted) and this gives
   * the rating photo's file name once it's written (null if none was taken).
   */
  const ratingOnly = useCallback(async (): Promise<string | null> => {
    finished.current = true;
    photoTask.current?.then((name) => (name ? deleteScanPhoto(name) : undefined)).catch(() => {});
    photoTask.current = null;
    const task = ratingTask.current;
    ratingTask.current = null;
    return task ?? null;
  }, []);

  const onFace = useCallback(
    (event: NativeSyntheticEvent<NativeFaceEvent>) => {
      if (event.nativeEvent.error !== undefined) setFailed(event.nativeEvent.error);
      else feed(event.nativeEvent);
    },
    [feed],
  );

  // A new run each time the camera turns on.
  useEffect(() => {
    if (!running) return;
    engine.current = createScanRun({ askAfterRest: ratingFor.current.rating });
    photoTask.current = null;
    ratingTask.current = null;
    finished.current = false;
    setView(scanRunView(engine.current));
    setPhotoSaved(false);
    setRatingTaken(false);
    setFailed(null);
  }, [running, id]);

  // The Simulator has no camera: the pretend face answers whatever the scan asks.
  useEffect(() => {
    if (!running || faceScanMode !== 'simulated') return;
    const face = createSimulatedFace();
    const timer = setInterval(() => feed(face(Date.now() / 1000, engine.current.stage, engine.current.step)), 1000 / SCAN.sampleHz);
    return () => clearInterval(timer);
  }, [running, id, feed]);

  useEffect(() => {
    if (!running || !photo || photoTask.current) return;
    if (view.stage !== 'hold' || view.step !== 0 || view.progress < SCAN.photoAt || view.issue) return;
    photoTask.current = takeScanPhoto(id)
      .then((name) => {
        setPhotoSaved(true);
        return name;
      })
      .catch(() => null);
  }, [running, photo, id, view]);

  useEffect(() => {
    if (view.stage !== 'done' || finished.current) return;
    finished.current = true;
    const readings = scanReadings(engine.current);
    Promise.all([photoTask.current ?? Promise.resolve(null), ratingTask.current ?? Promise.resolve(null)]).then(([name, ratingName]) =>
      onDoneRef.current(readings, name, ratingName),
    );
  }, [view.stage]);

  /** The scan was left before the end: its photos, if any were taken, are deleted (the rating's is never sent). */
  const discard = useCallback(() => {
    finished.current = true;
    for (const task of [photoTask.current, ratingTask.current]) task?.then((name) => (name ? deleteScanPhoto(name) : undefined)).catch(() => {});
    photoTask.current = null;
    ratingTask.current = null;
  }, []);

  return { view, onFace, photoSaved, ratingTaken, failed, discard, proceed, skip, ratingOnly };
}
