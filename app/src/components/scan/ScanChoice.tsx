import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { SCAN_MOVE_IDS } from '@/constants/faceScan';
import { makeStyles } from '@/theme/makeStyles';

interface ScanChoiceProps {
  /** The AI rating's photo is taken (until then "AI rating now" waits). */
  ready: boolean;
  onNow: () => void;
  onMoves: () => void;
}

/**
 * After the relaxed face, with the AI rating on (docs/face-rating.md): the rating now from the photo alone (no scan is
 * saved), or the moves first, so the scan's numbers go with the photo and the AI comments on them too.
 */
export function ScanChoice({ ready, onNow, onMoves }: ScanChoiceProps) {
  const { t } = useTranslation('scan');
  const styles = useStyles();
  return (
    <View style={styles.buttons}>
      <Button title={t('choice.now')} icon="star.fill" fullWidth disabled={!ready} onPress={onNow} />
      <Button title={t('choice.moves', { n: SCAN_MOVE_IDS.length })} variant="secondary" fullWidth onPress={onMoves} />
    </View>
  );
}

const useStyles = makeStyles(({ tokens }) => ({
  buttons: { gap: tokens.space.sm, marginTop: tokens.space.md },
}));
