import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Gradient } from '@/components/ui/Gradient';
import type { ScanFace } from '@/hooks/useScanFace';
import { useTheme } from '@/hooks/useTheme';
import type { Placement } from '@/services/scanLook/place';

interface FacePictureProps {
  face: ScanFace;
  place: Placement;
  /** Blurs the picture (as strong at every size). */
  blurred?: boolean;
}

/** The blur, in pixels of the picture: strong enough to hide the details, light enough to still see a face. */
const BLUR = 16;
/** How far into a soft picture its sides fade out: the face is further in. */
const SIDE = '20%';

/** The face's picture where `place` puts it, turned upright. Its parent clips it. */
export function FacePicture({ face, place, blurred = false }: FacePictureProps) {
  const { colors } = useTheme();
  const height = place.width * face.ratio;
  return (
    <View
      style={{
        position: 'absolute',
        left: place.x - place.width / 2,
        top: place.y - height / 2,
        width: place.width,
        height,
        transform: [{ rotate: `${face.turn}rad` }],
      }}
    >
      <Image
        source={face.source}
        blurRadius={blurred ? BLUR : 0}
        contentFit="fill"
        // The user's photo stays in memory only, as in ScanPhoto.
        cachePolicy={face.photo ? 'memory' : 'disk'}
        transition={0}
        accessibilityIgnoresInvertColors
        style={StyleSheet.absoluteFill}
      />
      {place.soft ? (
        <>
          <View style={[styles.side, styles.left]}>
            <Gradient colors={[colors.lockedEnd, colors.scanDeepFade]} direction="horizontal" />
          </View>
          <View style={[styles.side, styles.right]}>
            <Gradient colors={[colors.scanDeepFade, colors.lockedEnd]} direction="horizontal" />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // A little over the edge, so no line of the photo is left there.
  side: { position: 'absolute', top: 0, bottom: 0, width: SIDE },
  left: { left: -1 },
  right: { right: -1 },
});
