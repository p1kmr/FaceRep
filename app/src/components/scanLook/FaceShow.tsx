import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { useReveal } from '@/hooks/useReveal';
import { useScanFace } from '@/hooks/useScanFace';
import type { ScanPart } from '@/services/faceScan/score';

import { FaceStage } from './FaceStage';

interface FaceShowProps {
  height: number;
  /** Room at the bottom for `children`; the picture fades to dark there. */
  foot?: number;
  /** The part in the brackets once the light has passed. */
  focus?: ScanPart | null;
  /**
   * play: the light passes down the face once. held: it stands still halfway, as in the middle of a scan (small cards:
   * nothing moves there).
   */
  light: 'play' | 'held';
  bare?: boolean;
  children?: ReactNode;
}

/** How far down the held light stands. */
const HELD = 0.56;

/** The guide's face on the scan's stage: what the scan looks like, before there is one (docs/face-scan.md "The look"). */
export function FaceShow({ height, foot = 0, focus = null, light, bare, children }: FaceShowProps) {
  const face = useScanFace(null);
  const [width, setWidth] = useState(0);
  const { pass, done } = useReveal(light === 'play', width > 0);
  const held = useSharedValue(HELD);
  const room = height - foot * 0.8;
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
      {width > 0 ? (
        <FaceStage
          face={face}
          size={{ width, height }}
          share={(room * 0.8) / height}
          centerY={(room * 0.51) / height}
          focus={focus}
          fade={foot * 1.5}
          pass={light === 'play' ? pass : held}
          done={light === 'play' && done}
          bare={bare}
        >
          {children}
        </FaceStage>
      ) : null}
    </View>
  );
}
