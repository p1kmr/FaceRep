import { useState } from 'react';
import { View } from 'react-native';

import type { ScanFace } from '@/hooks/useScanFace';
import { useTheme } from '@/hooks/useTheme';
import { tileRows } from '@/services/scanLook/rows';
import { makeStyles } from '@/theme/makeStyles';

import { ScoreTile, type TileScore } from './ScoreTile';

const TILE_HEIGHT = 132;

/** Scores as tiles with close-ups of the face, two or three in a row. */
export function ScoreTiles({ tiles, face }: { tiles: TileScore[]; face: ScanFace | null }) {
  const styles = useStyles();
  const { tokens } = useTheme();
  const [width, setWidth] = useState(0);
  return (
    <View style={styles.grid} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0
        ? tileRows(tiles).map((row) => (
            <View key={row[0].part} style={styles.row}>
              {row.map((tile) => (
                <ScoreTile key={tile.part} tile={tile} face={face} size={{ width: (width - tokens.space.sm * (row.length - 1)) / row.length, height: TILE_HEIGHT }} />
              ))}
            </View>
          ))
        : null}
    </View>
  );
}

const useStyles = makeStyles(({ tokens }) => ({
  grid: { gap: tokens.space.sm },
  row: { flexDirection: 'row', gap: tokens.space.sm },
}));
