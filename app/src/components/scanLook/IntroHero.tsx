import { useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { makeStyles } from '@/theme/makeStyles';

import { FaceShow } from './FaceShow';

/** The top of the scan's first page: the light passes down the guide's face once, with what the scan does under it. */
export function IntroHero({ text }: { text: string }) {
  const styles = useStyles();
  const screen = useWindowDimensions().height;
  return (
    <FaceShow height={Math.round(Math.min(360, Math.max(250, screen * 0.38)))} foot={122} focus="movement" light="play">
      <View style={styles.words}>
        <AppText variant="headline" center maxFontSizeMultiplier={1.25} style={styles.text}>
          {text}
        </AppText>
      </View>
    </FaceShow>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  words: { position: 'absolute', left: tokens.space.lg, right: tokens.space.lg, bottom: tokens.space.lg },
  text: { color: colors.onImage },
}));
