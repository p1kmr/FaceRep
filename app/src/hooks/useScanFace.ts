import { useEffect, useMemo, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';

import { GUIDE_FACES } from '@/constants/guideFaces';
import { findFacePoints, scanPhotoUri } from '@/services/faceTracking';
import { readFacePoints } from '@/services/scanLook/facePoints';
import { uprightFace, type UprightFace } from '@/services/scanLook/marks';

import { useGuide, useGuideImages } from './useGuide';

/** A face the scan's look is drawn on (docs/face-scan.md "The look"). */
export interface ScanFace extends UprightFace {
  source: ImageSourcePropType;
  /** The user's own photo; false: the guide's drawing, on see-through ground. */
  photo: boolean;
}

/** What was found in a photo (null: no face in it). */
interface Looked {
  photo: string;
  face: UprightFace | null;
}

/** The photos looked at since the app started. In memory only: never saved. */
const looks = new Map<string, Looked>();

/**
 * The face for a scan: its own photo when it has one and the iPhone finds the face in it, else the guide's drawing.
 * Null for the moment it takes to look (a tenth of a second or so).
 */
export function useScanFace(photo: string | null): ScanFace | null {
  const guide = useGuide();
  const { scan: drawing } = useGuideImages();
  const [looked, setLooked] = useState<Looked | null>(() => (photo && looks.get(photo)) || null);

  useEffect(() => {
    if (!photo || looked?.photo === photo) return;
    let gone = false;
    findFacePoints(photo)
      .catch(() => null)
      .then((raw) => {
        const points = readFacePoints(raw);
        const look = { photo, face: points && uprightFace(points) };
        looks.set(photo, look);
        if (!gone) setLooked(look);
      });
    return () => {
      gone = true;
    };
  }, [photo, looked]);

  const uri = photo ? scanPhotoUri(photo) : null;
  const waiting = !!uri && looked?.photo !== photo;
  const face = uri ? looked?.face : null;
  return useMemo(() => {
    if (waiting) return null;
    if (face && uri) return { ...face, source: { uri }, photo: true };
    return { ...uprightFace(GUIDE_FACES[guide]), source: drawing, photo: false };
  }, [waiting, face, uri, guide, drawing]);
}
