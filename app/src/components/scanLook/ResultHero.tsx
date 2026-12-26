import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';

import { SCAN_MOVE_IDS } from '@/constants/faceScan';
import { useCountUp } from '@/hooks/useCountUp';
import { useReveal } from '@/hooks/useReveal';
import type { ScanFace } from '@/hooks/useScanFace';
import type { MoveScore, ScanPart } from '@/services/faceScan/score';
import { heroHeight, heroRoom, isCompact } from '@/services/scanLook/hero';

import { FaceStage, type StagePin } from './FaceStage';
import { HeroScore } from './HeroScore';
import { StartTag } from './StartTag';
import { WhenPill } from './WhenPill';

interface ResultHeroProps {
  face: ScanFace | null;
  /** The one score a free scan shows. */
  lowest: MoveScore;
  /** The scores there are to unlock: a lock on each one's part of the face. */
  hidden: ScanPart[];
  /** When the scan was made. */
  when: string;
  /** Right after the scan: the light passes down the face and the score counts up. */
  fresh?: boolean;
  /** Its height; without one, a share of the screen (heroHeight). */
  height?: number;
}

/**
 * A free scan's result (docs/face-scan.md "The look"): the user's face blurred with fine lines over it, the part with
 * the lowest score sharp in brackets, a lock on each of the others, and the score in big numbers under it.
 */
export function ResultHero({ face, lowest, hidden, when, fresh = false, height: asked }: ResultHeroProps) {
  const { t } = useTranslation('scan');
  const screen = useWindowDimensions().height;
  const height = asked ?? heroHeight(screen);
  const [width, setWidth] = useState(0);
  const { pass, done } = useReveal(fresh, !!face && width > 0);
  const shown = useCountUp(lowest.score, { play: fresh, start: done });
  const { fade, share, centerY } = heroRoom(height);
  const name = t(`moves.${lowest.id}`);
  const pins: StagePin[] = SCAN_MOVE_IDS.filter((id) => hidden.includes(id)).map((part) => ({ part, score: null }));

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
      {width > 0 ? (
        <FaceStage face={face} size={{ width, height }} share={share} centerY={centerY} blurred focus={lowest.id} pins={pins} fade={fade} pass={pass} done={done}>
          <WhenPill text={when} stacked={isCompact(height)} />
          {done ? (
            <HeroScore
              number={String(shown)}
              share={shown}
              tag={<StartTag />}
              name={name}
              compact={isCompact(height)}
              enter={fresh}
              a11y={`${t('result.start')}. ${name}: ${lowest.score} / 100. ${t('locked.start')}`}
            />
          ) : null}
        </FaceStage>
      ) : null}
    </View>
  );
}
