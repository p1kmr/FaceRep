import { useTranslation } from 'react-i18next';

import type { FaceArea } from '@/constants/faceMap';
import { PART_AREA, type RatingPartId } from '@/constants/faceRating';
import { focusParts } from '@/services/faceRating/parse';
import type { RatingPart } from '@/services/faceRating/types';

export interface RatingPartsProps {
  /** Null when the Worker sent no parts (without Premium). */
  parts: Record<RatingPartId, RatingPart> | null;
  onPractice: (area: FaceArea) => void;
  /** Symmetry's link to the face scan's Balance; none for a rating without a scan. */
  onScan?: () => void;
}

/**
 * The parts tagged "Focus" (the lowest ones) and where each one's link goes: the exercises for its area, for symmetry the
 * face scan (how evenly both sides move), for skin nothing.
 */
export function usePartLinks({ parts, onPractice, onScan }: RatingPartsProps) {
  const { t } = useTranslation('rating');
  const focus = focusParts(parts);
  const linkFor = (id: RatingPartId): { text: string; go: () => void } | null => {
    if (!focus.includes(id)) return null;
    const area = PART_AREA[id];
    if (area) return { text: t('result.practice'), go: () => onPractice(area) };
    return id === 'symmetry' && onScan ? { text: t('result.scan'), go: onScan } : null;
  };
  return { focus, linkFor };
}
