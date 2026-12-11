import { SCAN, SCAN_MOVE_IDS, SCAN_MOVES, SCAN_STEPS, type ScanMoveId, type ScanStepId } from '@/constants/faceScan';
import type { BlendShape } from '@/constants/moves';
import { normalizeShapes } from '@/services/workout/moveCheck';

/**
 * The face scan as a pure state machine (docs/face-scan.md). Camera samples (~15 a second) go in; the stage, the
 * step and its progress come out; at the end readings.ts turns the samples into how far each move rose.
 * Time is the camera's own (the samples' `t`), so a stalled camera stops the scan instead of rushing it. Only good
 * samples are measured: a face in view, pointing at the screen, at a normal distance.
 */

export interface ScanSample {
  tracked: boolean;
  /** Seconds, increasing (the camera frame's time). */
  t: number;
  shapes: Partial<Record<BlendShape, number>>;
  /** Degrees between where the face points and the camera; null when not known. */
  turn: number | null;
  /** Metres from the camera; null when not known. */
  distance: number | null;
}

/** What the scan waits for when a sample can't be measured. */
export type ScanIssue = 'noFace' | 'turned' | 'tooFar' | 'tooClose';

/**
 * find: waiting for a face. prepare: the move is shown. hold: it's measured. release: relax before the next one.
 * choice: after the relaxed face, with the AI rating on, the scan waits: the AI rating now, or the moves first.
 */
export type ScanStage = 'find' | 'countdown' | 'prepare' | 'hold' | 'release' | 'choice' | 'done';

export interface ScanRunState {
  stage: ScanStage;
  /** Index in SCAN_STEPS (0 = the relaxed face). */
  step: number;
  /** Time of the sample that began this stage (null until one arrives). */
  since: number | null;
  lastT: number | null;
  /** Seconds of good samples: in a row while finding the face, in all during a hold. */
  good: number;
  issue: ScanIssue | null;
  /** Each step's good samples during its hold, for the blend shapes that step reads. */
  readings: Partial<Record<BlendShape, number[]>>[];
  /** Steps not read: their hold ran out of time (SCAN.stepTimeoutSec), or the person skipped them. */
  missed: number[];
  /** Wait in 'choice' after the relaxed face until continueScan (the AI rating's "now, or after the moves"). */
  askAfterRest: boolean;
}

export interface ScanRunView {
  stage: ScanStage;
  step: number;
  stepId: ScanStepId;
  /** 0–1: how much of this step's hold is measured. */
  progress: number;
  /** 3, 2, 1 during the countdown. */
  countdown: number | null;
  issue: ScanIssue | null;
  /** The move on screen can be skipped: skipping it still leaves enough moves to save the scan. */
  canSkip: boolean;
}

const finite = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** What the camera sends (modules/face-tracking), checked: a broken sample reads as "no face". */
export function scanSample(raw: { tracked?: unknown; t?: unknown; shapes?: unknown; turn?: unknown; distance?: unknown }): ScanSample {
  const t = finite(raw.t) ?? 0;
  if (raw.tracked !== true) return { tracked: false, t, shapes: {}, turn: null, distance: null };
  const shapes = raw.shapes && typeof raw.shapes === 'object' ? (raw.shapes as Record<string, unknown>) : {};
  return { tracked: true, t, shapes: normalizeShapes(shapes), turn: finite(raw.turn), distance: finite(raw.distance) };
}

export function issueOf(s: ScanSample): ScanIssue | null {
  if (!s.tracked) return 'noFace';
  if (s.distance !== null && s.distance > SCAN.maxDistance) return 'tooFar';
  if (s.distance !== null && s.distance < SCAN.minDistance) return 'tooClose';
  if (s.turn !== null && s.turn > SCAN.maxTurnDeg) return 'turned';
  return null;
}

/** The blend shapes a move reads (both sides and the middle). */
export function shapesOfMove(id: ScanMoveId): BlendShape[] {
  const m = SCAN_MOVES[id];
  return [...(m.left ?? []), ...(m.right ?? []), ...(m.center ?? [])];
}

const REST_SHAPES = [...new Set(SCAN_MOVE_IDS.flatMap(shapesOfMove))];

/** The relaxed face reads every shape the moves use (their baseline); a move reads its own. */
export const shapesOfStep = (step: number): BlendShape[] => (step === 0 ? REST_SHAPES : shapesOfMove(SCAN_STEPS[step] as ScanMoveId));

export function createScanRun({ askAfterRest = false }: { askAfterRest?: boolean } = {}): ScanRunState {
  return {
    stage: 'find',
    step: 0,
    since: null,
    lastT: null,
    good: 0,
    issue: null,
    readings: SCAN_STEPS.map(() => ({})),
    missed: [],
    askAfterRest,
  };
}

const enter = (s: ScanRunState, stage: ScanStage, step: number, t: number): ScanRunState => ({ ...s, stage, step, since: t, good: 0 });

function addReading(readings: ScanRunState['readings'], step: number, sample: ScanSample): ScanRunState['readings'] {
  const current = readings[step];
  const next: Partial<Record<BlendShape, number[]>> = {};
  for (const shape of shapesOfStep(step)) next[shape] = [...(current[shape] ?? []), sample.shapes[shape] ?? 0];
  return readings.map((r, i) => (i === step ? next : r));
}

/**
 * After the relaxed face the first move follows straight away (or the scan waits in 'choice'); after a move, a short
 * release; after the last, done.
 */
function finishStep(s: ScanRunState, t: number): ScanRunState {
  if (s.step >= SCAN_STEPS.length - 1) return enter(s, 'done', s.step, t);
  if (s.step === 0) return s.askAfterRest ? enter(s, 'choice', 0, t) : enter(s, 'prepare', 1, t);
  return enter(s, 'release', s.step, t);
}

/** Moves that may go unread (skipped or out of time) with the scan still saved. */
const MAX_UNREAD = SCAN_MOVE_IDS.length - SCAN.minMoves;

const skippable = (s: ScanRunState) => (s.stage === 'prepare' || s.stage === 'hold') && s.step > 0 && s.missed.length < MAX_UNREAD;

/** The person chose the moves in 'choice': on to the first one. */
export function continueScan(s: ScanRunState): ScanRunState {
  return s.stage === 'choice' ? enter(s, 'prepare', 1, s.lastT ?? 0) : s;
}

/** The person skips the move on screen: it isn't read, like a move that ran out of time. */
export function skipMove(s: ScanRunState): ScanRunState {
  return skippable(s) ? finishStep({ ...s, missed: [...s.missed, s.step] }, s.lastT ?? 0) : s;
}

export function scanRunReducer(state: ScanRunState, sample: ScanSample): ScanRunState {
  if (state.stage === 'done') return state;
  const t = sample.t;
  if (state.lastT !== null && t <= state.lastT) return state; // repeated or out-of-order sample
  const dt = state.lastT === null ? 0 : Math.min(t - state.lastT, SCAN.maxGapSec);
  const issue = issueOf(sample);
  const s: ScanRunState = { ...state, lastT: t, issue, since: state.since ?? t };
  const elapsed = t - (s.since as number);
  switch (s.stage) {
    case 'find': {
      const good = issue ? 0 : s.good + dt;
      return good >= SCAN.findSec ? enter(s, 'countdown', 0, t) : { ...s, good };
    }
    case 'countdown':
      if (issue === 'noFace') return enter(s, 'find', 0, t);
      return elapsed >= SCAN.countdownSec ? enter(s, 'prepare', 0, t) : s;
    case 'prepare':
      return elapsed >= SCAN.prepareSec ? enter(s, 'hold', s.step, t) : s;
    case 'hold': {
      const next = issue ? s : { ...s, good: s.good + dt, readings: addReading(s.readings, s.step, sample) };
      if (next.good >= SCAN.holdSec) return finishStep(next, t);
      if (elapsed >= SCAN.stepTimeoutSec) return finishStep({ ...next, missed: [...next.missed, s.step] }, t);
      return next;
    }
    case 'release':
      return elapsed >= SCAN.releaseSec ? enter(s, 'prepare', s.step + 1, t) : s;
    default:
      return s;
  }
}

export function scanRunView(s: ScanRunState): ScanRunView {
  const countdown =
    s.stage === 'countdown' && s.since !== null && s.lastT !== null ? Math.max(1, Math.ceil(SCAN.countdownSec - (s.lastT - s.since))) : null;
  return {
    stage: s.stage,
    step: s.step,
    stepId: SCAN_STEPS[s.step],
    progress: s.stage === 'hold' ? Math.min(1, s.good / SCAN.holdSec) : ['release', 'choice', 'done'].includes(s.stage) ? 1 : 0,
    countdown,
    issue: s.issue,
    canSkip: skippable(s),
  };
}
