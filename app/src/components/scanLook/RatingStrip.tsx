import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Gradient } from '@/components/ui/Gradient';
import { RATING_PARTS, type RatingPartId } from '@/constants/faceRating';
import type { ScanFace } from '@/hooks/useScanFace';
import { useTheme } from '@/hooks/useTheme';
import { formatScore } from '@/services/faceRating/parse';
import type { RatingPart } from '@/services/faceRating/types';
import { mapMarks } from '@/services/scanLook/marks';
import { isWhole, tileBox } from '@/services/scanLook/parts';
import { onScreen, placeBox } from '@/services/scanLook/place';
import { makeStyles } from '@/theme/makeStyles';

import { FaceHalves } from './FaceHalves';
import { FacePicture } from './FacePicture';

const HEIGHT = 84;

/** The AI rating's parts as a row of small close-ups with their scores, on the scan's result (the details are a tap away). */
export function RatingStrip({ face, parts }: { face: ScanFace; parts: Record<RatingPartId, RatingPart> }) {
  const { i18n } = useTranslation('rating');
  const styles = useStyles();
  const { colors, tokens } = useTheme();
  const [width, setWidth] = useState(0);
  const size = { width: (width - tokens.space.xs * (RATING_PARTS.length - 1)) / RATING_PARTS.length, height: HEIGHT };
  return (
    // The card around it reads out the overall score; every part has its words on the rating's own page.
    <View style={styles.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityElementsHidden>
      {width > 0
        ? RATING_PARTS.map((id) => {
            const place = placeBox(face, tileBox(id, face.marks), size, { margin: isWhole(id) ? 0.8 : 1, photo: face.photo });
            return (
              <View key={id} style={[styles.tile, size]}>
                <FacePicture face={face} place={place} />
                {isWhole(id) ? <FaceHalves marks={mapMarks(face.marks, onScreen(place))} size={size} /> : null}
                <View style={styles.fade}>
                  <Gradient colors={[colors.scanDeepFade, colors.scanDeep]} direction="vertical" />
                </View>
                <AppText variant="brand" maxFontSizeMultiplier={1.1} style={styles.score}>
                  {formatScore(parts[id].score, i18n.language)}
                </AppText>
              </View>
            );
          })
        : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  row: { flexDirection: 'row', gap: tokens.space.xs, height: HEIGHT },
  tile: { borderRadius: tokens.radius.md, overflow: 'hidden', backgroundColor: colors.lockedEnd, justifyContent: 'flex-end', alignItems: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '70%' },
  score: { fontSize: 20, lineHeight: 28, color: colors.onImage },
}));
