import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { RATING } from '@/constants/faceRating';
import { formatScore } from '@/services/faceRating/parse';
import type { FaceRating } from '@/services/faceRating/types';
import { makeStyles } from '@/theme/makeStyles';

/** The rating's overall score in the brand ring ("7.2", out of 10), labelled an AI estimate, and the AI's summary. */
export function RatingScore({ rating }: { rating: FaceRating }) {
  const { t, i18n } = useTranslation('rating');
  const styles = useStyles();
  const score = formatScore(rating.overall, i18n.language);
  return (
    <View style={styles.root}>
      <View style={styles.ring} accessible accessibilityLabel={`${t('result.estimate')}: ${t('result.score', { score })}`}>
        <ProgressRing progress={rating.overall / RATING.maxScore} size={156} stroke={12} gradient>
          <AppText variant="brand" style={styles.number}>
            {score}
          </AppText>
          <AppText variant="caption" muted>
            {t('result.outOf')}
          </AppText>
        </ProgressRing>
        <AppText variant="footnote" muted center>
          {t('result.estimate')}
        </AppText>
      </View>
      {rating.summary ? <AppText center>{rating.summary}</AppText> : null}
    </View>
  );
}

const useStyles = makeStyles(({ tokens }) => ({
  root: { gap: tokens.space.lg, alignItems: 'stretch' },
  ring: { alignItems: 'center', gap: tokens.space.sm },
  number: { fontSize: 48, lineHeight: 56 },
}));
