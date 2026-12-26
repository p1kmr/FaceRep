import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Gradient } from '@/components/ui/Gradient';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';
import { inBrandFont } from '@/utils/brandText';

import { FaceShow } from './FaceShow';

interface ScanBannerProps {
  title: string;
  subtitle: string;
  /** The button's words. The whole banner is the button (its parent). */
  action: string;
}

const HEIGHT = 148;
const PICTURE = 150;

/** The scan on Today: the guide's face in the middle of a scan beside the words. */
export function ScanBanner({ title, subtitle, action }: ScanBannerProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const brand = inBrandFont(title);
  return (
    <View style={styles.banner}>
      <Gradient colors={[colors.locked, colors.lockedEnd]} direction="vertical" />
      <View style={styles.words}>
        <AppText variant={brand ? 'brand' : 'title'} maxFontSizeMultiplier={1.2} style={[styles.title, !brand && styles.heavy]}>
          {title.toUpperCase()}
        </AppText>
        <AppText variant="footnote" maxFontSizeMultiplier={1.3} style={styles.subtitle}>
          {subtitle}
        </AppText>
        <View style={styles.pill}>
          <Gradient colors={[colors.primaryEnd, colors.primary]} direction="horizontal" />
          <AppText variant="footnote" maxFontSizeMultiplier={1.3} style={styles.pillText}>
            {action}
          </AppText>
        </View>
      </View>
      <View style={styles.picture} pointerEvents="none">
        <FaceShow height={HEIGHT} light="held" bare />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  banner: { minHeight: HEIGHT, flexDirection: 'row', alignItems: 'center', borderRadius: tokens.radius.xl, overflow: 'hidden', backgroundColor: colors.lockedEnd },
  words: { flex: 1, gap: tokens.space.xs, paddingVertical: tokens.space.lg, paddingLeft: tokens.space.lg },
  title: { fontSize: 26, lineHeight: 32, color: colors.onImage },
  heavy: { fontSize: 22, fontWeight: tokens.font.weight.heavy },
  subtitle: { color: colors.onImage, opacity: 0.85 },
  pill: {
    alignSelf: 'flex-start',
    marginTop: tokens.space.sm,
    paddingHorizontal: tokens.space.lg,
    paddingVertical: tokens.space.sm,
    borderRadius: tokens.radius.pill,
    overflow: 'hidden',
  },
  pillText: { color: colors.onPrimary, fontWeight: tokens.font.weight.bold },
  // At the card's foot, also when longer words make the card higher.
  picture: { width: PICTURE, alignSelf: 'flex-end' },
}));
