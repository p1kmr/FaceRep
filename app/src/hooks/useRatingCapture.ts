import { useCallback, useEffect, useRef, useState } from 'react';
import type { NativeSyntheticEvent } from 'react-native';

import { RATING, ratingPhotoName } from '@/constants/faceRating';
import { captureIssue, holdProgress, type CaptureIssue } from '@/services/faceRating/capture';
import { faceScanMode, takeScanPhoto, type NativeFaceEvent } from '@/services/faceTracking';

interface RatingCaptureOptions {
  /** The camera runs (false on the intro and while sending). Each try has its own `id`. */
  running: boolean;
  id: string;
  /** Once per try: the photo's file name in the app's photo folder. */
  onPhoto: (name: string) => void;
  /** No usable face within RATING.timeoutMs. */
  onTimeout: () => void;
  /** ARKit stopped after its own retries: Apple's ARError code (103: no camera permission). */
  onFailed: (code: number) => void;
}

interface Reading {
  id: string;
  issue: CaptureIssue | null;
  progress: number;
}

/**
 * Takes the AI rating's one photo (docs/face-rating.md). Once the face has been found, looking at the screen and at the
 * right distance for RATING.holdMs, the camera's picture is saved in the app's photo folder (the screen deletes it
 * after sending). In the Simulator the stand-in picture is taken after a moment. What the screen shows (the issue and
 * the hold's progress) is kept with its try, so a new `id` starts clean.
 */
export function useRatingCapture({ running, id, onPhoto, onTimeout, onFailed }: RatingCaptureOptions) {
  const [reading, setReading] = useState<Reading | null>(null);
  const readySince = useRef<number | null>(null);
  const taking = useRef(false);
  const failedFor = useRef<string | null>(null);
  const callbacks = useRef({ onPhoto, onTimeout, onFailed });
  useEffect(() => {
    callbacks.current = { onPhoto, onTimeout, onFailed };
  });

  const take = useCallback(() => {
    if (taking.current) return;
    taking.current = true;
    takeScanPhoto(ratingPhotoName(id))
      .then((name) => callbacks.current.onPhoto(name))
      .catch(() => {
        // No picture yet: the next ready face tries again.
        taking.current = false;
        readySince.current = null;
      });
  }, [id]);

  // A new try each time the camera turns on; it ends if no photo was taken in time.
  useEffect(() => {
    if (!running) return;
    readySince.current = null;
    taking.current = false;
    const timer = setTimeout(() => {
      if (!taking.current) callbacks.current.onTimeout();
    }, RATING.timeoutMs);
    return () => clearTimeout(timer);
  }, [running, id]);

  // The Simulator has no camera: its stand-in picture is ready after a moment.
  useEffect(() => {
    if (!running || faceScanMode !== 'simulated') return;
    const started = Date.now();
    const tick = setInterval(() => {
      const progress = Math.min(1, (Date.now() - started) / RATING.simulatorReadyMs);
      setReading({ id, issue: null, progress });
      if (progress >= 1) {
        clearInterval(tick);
        take();
      }
    }, 100);
    return () => clearInterval(tick);
  }, [running, id, take]);

  const onFace = useCallback(
    (event: NativeSyntheticEvent<NativeFaceEvent>) => {
      const face = event.nativeEvent;
      if (face.error !== undefined) {
        if (failedFor.current === id) return;
        failedFor.current = id;
        callbacks.current.onFailed(face.error);
        return;
      }
      if (!running || taking.current) return;
      const issue = captureIssue(face);
      const now = Date.now();
      if (issue) readySince.current = null;
      else if (readySince.current === null) readySince.current = now;
      const progress = holdProgress(readySince.current, now);
      setReading((prev) => {
        const same = prev?.id === id && prev.issue === issue && progress < 1 && Math.abs(prev.progress - progress) < 0.05;
        return same ? prev : { id, issue, progress };
      });
      if (progress >= 1) take();
    },
    [running, id, take],
  );

  const current = reading?.id === id ? reading : null;
  const waiting: CaptureIssue | null = faceScanMode === 'simulated' ? null : 'find';
  return { issue: current ? current.issue : waiting, progress: current?.progress ?? 0, onFace };
}
