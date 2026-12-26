import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Gradient } from '@/components/ui/Gradient';
import type { ScanFace } from '@/hooks/useScanFace';
import { useTheme } from '@/hooks/useTheme';
import { mapMarks } from '@/services/scanLook/marks';
import { isWhole, tileBox, type TilePart } from '@/services/scanLook/parts';
import { onScreen, placeBox, type Size } from '@/services/scanLook/place';
import { makeStyles } from '@/theme/makeStyles';

import { FaceHalves } from './FaceHalves';
import { FaceMesh } from './FaceMesh';
import { FacePicture } from './FacePicture';
import { ScoreBar } from './ScoreBar';
import { StartTag } from './StartTag';

export interface TileScore {
  part: TilePart;
  name: string;
  /** 0–100. 'locked': no number is known here, only that there is one; null: not read this time. */
  score: number | 'locked' | null;
  /** The score as it's written, when that isn't the number itself (the AI rating's "7.2"). */
  written?: string;
  /** Under the score: both sides, or why there is none. */
  note?: string | null;
  start?: boolean;
  /** The words on the tag of a tile with `start` (else "Start here"). */
  tag?: string;
  a11y: string;
}

interface ScoreTileProps {
  tile: TileScore;
  face: ScanFace | null;
  size: Size;
  /** Across a whole card, which has the corners: bigger words. */
  large?: boolean;
}

/** How close the picture is: 1 fits the part into the tile; the whole face (Movement, Balance) is cropped a little. */
const MARGIN = { part: 1.05, whole: 0.62 };

/** One score on a close-up of its part of the face; locked, the close-up is blurred under a lock. */
export function ScoreTile({ tile, face, size, large = false }: ScoreTileProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { part, name, score, written, note, start, tag, a11y } = tile;
  const locked = score === 'locked';
  const { width, height } = size;
  const place = useMemo(() => {
    if (!face) return null;
    const margin = isWhole(part) ? MARGIN.whole : MARGIN.part;
    return placeBox(face, tileBox(part, face.marks), { width, height }, { margin, photo: face.photo });
  }, [face, part, width, height]);
  const marks = useMemo(() => (face && place && isWhole(part) ? mapMarks(face.marks, onScreen(place)) : null), [face, part, place]);

  return (
    <View style={[styles.tile, size, large ? styles.square : start && styles.lit]} accessible accessibilityLabel={a11y}>
      <Gradient colors={[colors.locked, colors.lockedEnd]} direction="vertical" />
      {face && place ? <FacePicture face={face} place={place} blurred={locked} /> : null}
      {locked ? <View style={[StyleSheet.absoluteFill, styles.shade]} /> : null}
      {marks ? part === 'movement' ? <FaceMesh marks={marks} size={size} /> : <FaceHalves marks={marks} size={size} /> : null}
      <View style={styles.fade}>
        <Gradient colors={[colors.scanDeepFade, colors.scanDeep]} direction="vertical" />
      </View>
      {locked ? (
        <View style={styles.lockRow}>
          <View style={styles.lock}>
            <SymbolView name="lock.fill" size={15} tintColor={colors.onImage} />
          </View>
        </View>
      ) : null}
      {start ? (
        <View style={styles.tag}>
          <StartTag label={tag} />
        </View>
      ) : null}
      <View style={styles.words}>
        <View style={styles.row}>
          <AppText variant={large ? 'headline' : 'footnote'} maxFontSizeMultiplier={1.25} numberOfLines={2} style={[styles.name, large && styles.nameLarge]}>
            {name}
          </AppText>
          {typeof score === 'number' ? (
            <AppText variant="brand" maxFontSizeMultiplier={1.1} style={[styles.score, large && styles.scoreLarge]}>
              {written ?? score}
            </AppText>
          ) : null}
        </View>
        {typeof score === 'number' ? <ScoreBar score={score} height={5} /> : null}
        {note ? (
          <AppText variant="caption" maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.note}>
            {note}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  tile: { borderRadius: tokens.radius.lg, overflow: 'hidden', backgroundColor: colors.lockedEnd },
  square: { borderRadius: 0 },
  lit: { borderWidth: 2, borderColor: colors.scanBeam },
  shade: { backgroundColor: colors.scanShade, opacity: 0.45 },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '72%' },
  lockRow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 28, alignItems: 'center', justifyContent: 'center' },
  lock: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.scanLine,
    backgroundColor: colors.scanPin,
  },
  tag: { position: 'absolute', top: tokens.space.sm, left: tokens.space.sm },
  words: { position: 'absolute', left: tokens.space.md, right: tokens.space.md, bottom: tokens.space.md, gap: tokens.space.xs + 2 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: tokens.space.sm },
  name: { flex: 1, color: colors.onImage, fontWeight: tokens.font.weight.semibold, lineHeight: 18 },
  nameLarge: { fontSize: 20, lineHeight: 30 },
  score: { fontSize: 32, lineHeight: 36, color: colors.onImage },
  scoreLarge: { fontSize: 46, lineHeight: 50 },
  note: { color: colors.onImage, opacity: 0.8 },
}));
