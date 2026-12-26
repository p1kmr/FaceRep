import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';

import { RATING } from '@/constants/faceRating';
import { useCountUp } from '@/hooks/useCountUp';
import { useReveal } from '@/hooks/useReveal';
import type { ScanFace } from '@/hooks/useScanFace';
import { formatScore } from '@/services/faceRating/parse';
import type { FaceRating } from '@/services/faceRating/types';
import { heroHeight, heroRoom, isCompact } from '@/services/scanLook/hero';

import { FaceStage } from './FaceStage';
import { HeroScore } from './HeroScore';
import { StartTag } from './StartTag';
import { WhenPill } from './WhenPill';

/** A rating made this short a time ago is new: the light passes down the face once. */
const NEW_MS = 60_000;

/**
 * An AI rating's overall score on the face: the photo its face scan saved, else the guide's drawing (the rating's own
 * photo is never kept). No lines: the AI looked at a picture, it measured nothing.
 */
export function RatingHero({ face, rating, when }: { face: ScanFace | null; rating: FaceRating; when: string }) {
  const { t, i18n } = useTranslation('rating');
  const height = heroHeight(useWindowDimensions().height);
  const [width, setWidth] = useState(0);
  const [fresh] = useState(() => Date.now() - Date.parse(rating.takenAt) < NEW_MS);
  const { pass, done } = useReveal(fresh, !!face && width > 0);
  // In tenths, so "7.2" counts up smoothly.
  const shown = useCountUp(Math.round(rating.overall * 10), { play: fresh, start: done }) / 10;
  const { fade, share, centerY } = heroRoom(height);
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
      {width > 0 ? (
        <FaceStage face={face} size={{ width, height }} share={share} centerY={centerY} lines={false} fade={fade} pass={pass} done={done}>
          <WhenPill text={when} stacked={isCompact(height)} />
          {done ? (
            <HeroScore
              number={formatScore(shown, i18n.language)}
              share={(shown / RATING.maxScore) * 100}
              tag={<StartTag label={t('result.estimate')} />}
              name={t('result.outOf')}
              compact={isCompact(height)}
              enter={fresh}
              a11y={`${t('result.estimate')}: ${t('result.score', { score: formatScore(rating.overall, i18n.language) })}`}
            />
          ) : null}
        </FaceStage>
      ) : null}
    </View>
  );
}
