import type { ScanArea } from '@/constants/faceScan';

/** One option of the tip next to the Coach button. `label` and `question` are i18n keys with their namespace. */
export interface AskHintOption {
  id: 'technique' | 'remind' | 'plan' | 'train' | 'ask';
  label: string;
  /** Filled in for the user, who still sends it; null only opens the Coach. */
  question: string | null;
}

const ASK: AskHintOption = { id: 'ask', label: 'coach:hint.ask', question: null };

/**
 * What the tip offers (components/coach/AskHint). After a face scan the first two are about the area of its lowest score,
 * the one thing the user just learned about their own face; without a scan they're general. A question names the area
 * only, never a score: the scan's numbers stay on the iPhone (docs/face-scan.md).
 */
export function askHintOptions(area: ScanArea | null): AskHintOption[] {
  if (!area) {
    return [
      { id: 'technique', label: 'coach:hint.technique', question: 'coach:hint.techniquePrompt' },
      { id: 'remind', label: 'coach:hint.remind', question: 'coach:hint.remindPrompt' },
      ASK,
    ];
  }
  const plan = `scan:plan.question.${area}`;
  const train = `scan:plan.train.${area}`;
  return [{ id: 'plan', label: plan, question: plan }, { id: 'train', label: train, question: train }, ASK];
}
