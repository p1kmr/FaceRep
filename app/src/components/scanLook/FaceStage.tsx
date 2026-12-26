import { useMemo, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Gradient } from '@/components/ui/Gradient';
import type { ScanFace } from '@/hooks/useScanFace';
import { useTheme } from '@/hooks/useTheme';
import type { ScanPart } from '@/services/faceScan/score';
import { mapMarks } from '@/services/scanLook/marks';
import { besideWindow, partBox, partPin } from '@/services/scanLook/parts';
import { keepInside, onScreen, placeFace, type Size } from '@/services/scanLook/place';
import { makeStyles } from '@/theme/makeStyles';

import { FaceMesh } from './FaceMesh';
import { FacePicture } from './FacePicture';
import { FaceWindow } from './FaceWindow';
import { BEAM_TRAIL, ScanBeam } from './ScanBeam';
import { ScanPin } from './ScanPin';

export interface StagePin {
  part: ScanPart;
  /** Null: locked. */
  score: number | null;
  start?: boolean;
}

interface FaceStageProps {
  /** Null while the face is looked for: the empty stage. */
  face: ScanFace | null;
  size: Size;
  /** The face's height (hairline to chin) as a share of the stage's, and where its middle is. */
  share: number;
  centerY: number;
  /** The face blurred, but for the part in `focus`. */
  blurred?: boolean;
  /** The part in the brackets. */
  focus?: ScanPart | null;
  pins?: StagePin[];
  /** How high the picture fades to dark at the bottom, for words there. */
  fade?: number;
  /** 0–1: how far the scan's light has come down the face (hooks/useReveal.ts); the lines show behind it. */
  pass: SharedValue<number>;
  /** The light has passed: the brackets close on the part in focus. */
  done: boolean;
  /** No ground and no corners of its own: it lies on a dark card. */
  bare?: boolean;
  /** The fine lines over the face (the scan's sign; the AI rating has none: it reads a picture, not a moving face). */
  lines?: boolean;
  /** Over the picture. */
  children?: ReactNode;
}

/** From the middle of a lock or score to the stage's edge, and to the sharp window, at least. */
const PIN_ROOM = { edge: 24, window: 17, windowSmall: 15 };
/** On a face smaller than this (hairline to chin, in points) the locks and scores are smaller too. */
const SMALL_FACE = 230;

/**
 * The scan's dark stage: a face with fine lines over it, one part sharp in brackets, a lock or a score on the others.
 * The scan's light can pass down it once.
 */
export function FaceStage({ face, size, share, centerY, blurred = false, focus = null, pins = [], fade = 0, pass, done, bare = false, lines = true, children }: FaceStageProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { width, height } = size;
  const place = useMemo(() => face && placeFace(face, { width, height }, { share, centerY, photo: face.photo }), [face, width, height, share, centerY]);
  const marks = useMemo(() => face && place && mapMarks(face.marks, onScreen(place)), [face, place]);
  const window = marks && focus ? partBox(focus, marks) : null;
  const small = share * height < SMALL_FACE;
  const placed = marks
    ? pins.flatMap((pin) => {
        const own = partPin(pin.part, marks);
        const at = window ? besideWindow(own, window, small ? PIN_ROOM.windowSmall : PIN_ROOM.window) : own;
        return at ? [{ ...pin, at: keepInside(at, size, PIN_ROOM.edge) }] : [];
      })
    : [];

  // The lines show down to the light: a box that slides down, with its content held in place.
  const outer = useAnimatedStyle(() => ({ transform: [{ translateY: (pass.value - 1) * height }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - pass.value) * height }] }));
  const beam = useAnimatedStyle(() => ({
    opacity: pass.value <= 0 || pass.value >= 1 ? 0 : Math.min(1, (1 - pass.value) * 8),
    transform: [{ translateY: pass.value * height - BEAM_TRAIL }],
  }));
  // Under a photo the ground is the dark its sides fade into.
  const ground = face?.photo ? <View style={[styles.fill, styles.dark]} /> : <Gradient colors={[colors.locked, colors.lockedEnd]} direction="vertical" />;
  const foot = fade ? (
    <View style={[styles.foot, { height: fade }]}>
      <Gradient colors={[colors.scanDeepFade, colors.scanDeep, colors.scanDeep]} direction="vertical" />
    </View>
  ) : null;

  return (
    <View style={[size, styles.clip, !bare && styles.stage]}>
      {bare ? null : ground}
      {face && place && marks ? (
        <>
          <FacePicture face={face} place={place} />
          {foot}
          <Animated.View style={[styles.fill, styles.clip, outer]} pointerEvents="none">
            <Animated.View style={[styles.fill, inner]}>
              {blurred ? (
                <>
                  {ground}
                  <FacePicture face={face} place={place} blurred />
                </>
              ) : null}
              {/* None on a card: its edge would show there. */}
              {bare ? null : <View style={[styles.fill, blurred ? styles.shade : styles.lightShade]} />}
              {lines ? <FaceMesh marks={marks} size={size} /> : null}
              {foot}
              {placed.map((pin) => (
                <ScanPin key={pin.part} at={pin.at} score={pin.score} start={pin.start} small={small} />
              ))}
            </Animated.View>
          </Animated.View>
          {window ? <FaceWindow face={face} place={place} box={window} open={done} sharp={blurred} /> : null}
          <Animated.View style={[styles.beam, beam]} pointerEvents="none">
            <ScanBeam width={width} soft={bare} />
          </Animated.View>
        </>
      ) : null}
      {children}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  stage: { borderRadius: tokens.radius.xl, backgroundColor: colors.lockedEnd },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  clip: { overflow: 'hidden' },
  dark: { backgroundColor: colors.lockedEnd },
  shade: { backgroundColor: colors.scanShade },
  lightShade: { backgroundColor: colors.scanShade, opacity: 0.5 },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  beam: { position: 'absolute', left: 0, top: 0 },
}));
