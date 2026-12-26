import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { FaceGuideProps } from '@/components/scan/FaceGuide';
import { AppText } from '@/components/ui/AppText';
import { GUIDE_FACES } from '@/constants/guideFaces';
import { useGuide } from '@/hooks/useGuide';
import { useScanLight } from '@/hooks/useScanLight';
import type { ScanPart } from '@/services/faceScan/score';
import { mapMarks, uprightFace } from '@/services/scanLook/marks';
import { scanOval } from '@/services/scanLook/oval';
import { cameraBox } from '@/services/scanLook/parts';
import { onScreen, placeInOval, type Size } from '@/services/scanLook/place';
import { makeStyles } from '@/theme/makeStyles';

import { OvalLight } from './OvalLight';
import { OvalRing, OvalShade } from './OvalRing';
import { ScanFrame } from './ScanFrame';

export interface ScanGuideProps extends FaceGuideProps {
  /** What the brackets are around: the part of the face that moves next, or the whole face; null: no brackets. */
  part?: ScanPart | null;
}

/** The front camera's distance above the bottom of the notch or Dynamic Island (the top inset). */
const CAMERA_ABOVE_INSET = 28;
/** Room between the oval and the brackets around the whole face. */
const AROUND = 12;

/**
 * The camera's guide in the scan's light (docs/face-scan.md "The look"): the screen dims outside the oval, faint lines
 * bend over the face, and as a step is measured rays from the iPhone's camera sweep down it while the oval's edge fills.
 * Brackets glide to the part that moves. Drawn over the camera only: never in the photos, and nothing is read from it.
 */
export function ScanGuide({ progress, tone, countdown, caption, part = null }: ScanGuideProps) {
  const styles = useStyles();
  const guide = useGuide();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState<Size | null>(null);
  const { at, bright } = useScanLight(progress, progress > 0 && tone === 'good');
  const oval = useMemo(() => size && scanOval(size), [size]);

  // The user's face fills the oval, so its parts are about where a drawn face has them there.
  const box = useMemo(() => {
    if (!oval || !part) return null;
    const { x, y, radiusX, radiusY } = oval;
    if (part === 'movement' || part === 'balance') {
      return { x: x - radiusX - AROUND, y: y - radiusY - AROUND, width: 2 * (radiusX + AROUND), height: 2 * (radiusY + AROUND) };
    }
    const { marks } = uprightFace(GUIDE_FACES[guide]);
    return cameraBox(part, mapMarks(marks, onScreen(placeInOval(marks, oval))));
  }, [oval, part, guide]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {size && oval ? (
        <>
          <OvalShade size={size} oval={oval} />
          <OvalLight oval={oval} camera={Math.max(6, insets.top - CAMERA_ABOVE_INSET)} at={at} bright={bright} />
          <OvalRing size={size} oval={oval} progress={progress} tone={tone} />
          {box ? <ScanFrame box={box} /> : null}
          {countdown !== null ? (
            <View style={[styles.center, { top: oval.y - 60 }]}>
              <AppText variant="brand" style={styles.countdown}>
                {countdown}
              </AppText>
            </View>
          ) : null}
          {caption ? (
            <View style={[styles.center, { top: oval.y + oval.radiusY + AROUND + 8 }]}>
              <AppText variant="caption" center style={styles.caption}>
                {caption}
              </AppText>
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  center: { position: 'absolute', left: tokens.space.xl, right: tokens.space.xl, alignItems: 'center' },
  countdown: { fontSize: 96, lineHeight: 120, color: colors.onImage },
  caption: { color: colors.onImage, opacity: 0.8 },
}));
