import type { MapStatus, SrsRating, SrsRecord } from '../data/types';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Below this Ebbinghaus retention R(t) = e^(-t/S), a card becomes urgent to review. */
export const EBBINGHAUS_RETENTION_THRESHOLD = 0.72;

export type EbbinghausBucket = 'urgent' | 'new' | 'solid';

export function createEmptySrs(id: string): SrsRecord {
  return {
    id,
    reps: 0,
    intervalDays: 0,
    ease: 2.5,
    lapses: 0,
    dueAt: 0,
    lastRating: 'forget',
    lastReviewedAt: 0,
    errorCount: 0,
  };
}

export function computeNextSrs(current: SrsRecord | undefined, id: string, rating: SrsRating, now = Date.now()): SrsRecord {
  const prev = current ?? createEmptySrs(id);
  let reps = prev.reps;
  let intervalDays = prev.intervalDays;
  let ease = prev.ease;
  let lapses = prev.lapses;
  let errorCount = prev.errorCount;
  let lastErrorAt = prev.lastErrorAt;
  let dueAt = now;

  if (rating === 'forget') {
    reps = 0;
    intervalDays = 0;
    ease = Math.max(1.3, ease - 0.2);
    lapses += 1;
    errorCount += 1;
    lastErrorAt = now;
    dueAt = now + 10 * MINUTE;
  } else if (rating === 'hard') {
    reps = Math.max(1, reps);
    intervalDays = prev.reps === 0 ? 1 : Math.max(1, Math.round(prev.intervalDays * 1.2));
    ease = Math.max(1.3, ease - 0.12);
    dueAt = now + intervalDays * DAY;
  } else if (rating === 'recalled') {
    reps = prev.reps + 1;
    if (reps === 1) intervalDays = 1;
    else if (reps === 2) intervalDays = 3;
    else if (reps === 3) intervalDays = 7;
    else if (reps === 4) intervalDays = 14;
    else intervalDays = Math.round(Math.max(14, prev.intervalDays) * ease);
    dueAt = now + intervalDays * DAY;
  } else {
    // easy
    reps = prev.reps + 1;
    if (reps === 1) intervalDays = 3;
    else if (reps === 2) intervalDays = 7;
    else if (reps === 3) intervalDays = 14;
    else intervalDays = Math.round(Math.max(14, prev.intervalDays) * ease * 1.25);
    ease = Math.min(3.2, ease + 0.15);
    dueAt = now + intervalDays * DAY;
  }

  return {
    id,
    reps,
    intervalDays,
    ease,
    lapses,
    dueAt,
    lastRating: rating,
    lastReviewedAt: now,
    errorCount,
    lastErrorAt,
  };
}

/**
 * Memory stability S (in days) calibrated so that at t = intervalDays,
 * R(t) = e^(-t/S) equals EBBINGHAUS_RETENTION_THRESHOLD (72%).
 */
export function computeEbbinghausStabilityDays(record: SrsRecord): number {
  if (record.lastReviewedAt === 0) return 0;
  if (record.lastRating === 'forget' || record.intervalDays <= 0) return 0.02;
  const base = record.intervalDays / -Math.log(EBBINGHAUS_RETENTION_THRESHOLD);
  const lapsePenalty = Math.max(0.6, 1 - record.lapses * 0.07);
  return Math.max(0.25, base * lapsePenalty);
}

/** Estimated recall probability R(t) in [0, 1], or null if never reviewed. */
export function computeEbbinghausRetention(record: SrsRecord | undefined, now = Date.now()): number | null {
  if (!record || record.lastReviewedAt === 0) return null;
  const elapsedDays = Math.max(0, (now - record.lastReviewedAt) / DAY);
  const stability = computeEbbinghausStabilityDays(record);
  if (stability <= 0) return 0;
  return Math.max(0, Math.min(1, Math.exp(-elapsedDays / stability)));
}

export function classifyEbbinghaus(
  record: SrsRecord | undefined,
  now = Date.now(),
): { bucket: EbbinghausBucket; retention: number | null; nextDueInMs: number } {
  if (!record || record.lastReviewedAt === 0) {
    return { bucket: 'new', retention: null, nextDueInMs: 0 };
  }
  const retention = computeEbbinghausRetention(record, now);
  const nextDueInMs = Math.max(0, record.dueAt - now);
  if (
    record.lastRating === 'forget' ||
    record.dueAt <= now ||
    (retention !== null && retention < EBBINGHAUS_RETENTION_THRESHOLD)
  ) {
    return { bucket: 'urgent', retention, nextDueInMs: 0 };
  }
  return { bucket: 'solid', retention, nextDueInMs };
}

export function isMasteredInMemory(record: SrsRecord | undefined, now = Date.now()): boolean {
  return classifyEbbinghaus(record, now).bucket === 'solid';
}

export interface EbbinghausQueueResult {
  queueIds: string[];
  urgentCount: number;
  newCount: number;
  solidCount: number;
  nextDueAt: number | null;
}

export function buildEbbinghausQueue<T extends { id: string }>(
  items: T[],
  srs: Record<string, SrsRecord>,
  options: { skipMastered: boolean; now?: number },
): EbbinghausQueueResult {
  const now = options.now ?? Date.now();
  const urgent: { id: string; score: number }[] = [];
  const fresh: string[] = [];
  const solid: { id: string; retention: number; dueAt: number }[] = [];

  for (const item of items) {
    const rec = srs[item.id];
    const info = classifyEbbinghaus(rec, now);
    if (info.bucket === 'new') {
      fresh.push(item.id);
    } else if (info.bucket === 'urgent') {
      const baseR = info.retention ?? 0;
      const score = rec?.lastRating === 'forget' ? Math.min(baseR, 0.35) : baseR;
      urgent.push({ id: item.id, score });
    } else {
      solid.push({ id: item.id, retention: info.retention ?? 1, dueAt: rec.dueAt });
    }
  }

  urgent.sort((a, b) => a.score - b.score);
  solid.sort((a, b) => a.retention - b.retention);

  const urgentIds = urgent.map((u) => u.id);
  const solidIds = solid.map((s) => s.id);
  const nextDueAt = solid.length > 0 ? Math.min(...solid.map((s) => s.dueAt)) : null;

  return {
    queueIds: options.skipMastered ? [...urgentIds, ...fresh] : [...urgentIds, ...fresh, ...solidIds],
    urgentCount: urgent.length,
    newCount: fresh.length,
    solidCount: solid.length,
    nextDueAt,
  };
}

export function formatNextReviewEta(dueAt: number, now: number, lang: 'it' | 'en'): string {
  const diffMs = Math.max(0, dueAt - now);
  if (diffMs < MINUTE) return lang === 'it' ? 'tra poco' : 'shortly';
  if (diffMs < HOUR) {
    const m = Math.max(1, Math.round(diffMs / MINUTE));
    return lang === 'it' ? `tra ${m} min` : `in ${m} min`;
  }
  if (diffMs < DAY) {
    const h = Math.max(1, Math.round(diffMs / HOUR));
    return lang === 'it' ? `tra ${h} ${h === 1 ? 'ora' : 'ore'}` : `in ${h}h`;
  }
  const d = Math.max(1, Math.round(diffMs / DAY));
  return lang === 'it' ? `tra ${d} ${d === 1 ? 'g' : 'gg'}` : `in ${d}d`;
}

export function previewIntervalLabel(current: SrsRecord | undefined, rating: SrsRating, lang: 'it' | 'en'): string {
  const next = computeNextSrs(current, current?.id ?? '_', rating, 0);
  if (next.intervalDays === 0) return '10 min';
  const d = next.intervalDays;
  return lang === 'it' ? `${d} ${d === 1 ? 'g' : 'gg'}` : `${d}d`;
}

export function deriveMapStatus(record: SrsRecord | undefined): MapStatus {
  if (!record || record.lastReviewedAt === 0) return 'unmarked';
  if (record.lastRating === 'forget' || record.lastRating === 'hard') return 'learning';
  if (record.reps >= 1 && (record.lastRating === 'recalled' || record.lastRating === 'easy')) return 'known';
  return 'learning';
}

export function isDue(record: SrsRecord | undefined, now = Date.now()): boolean {
  return classifyEbbinghaus(record, now).bucket !== 'solid';
}

export function isDifficult(record: SrsRecord | undefined): boolean {
  if (!record) return false;
  return record.errorCount > 0 || record.lapses > 0 || record.lastRating === 'forget' || record.lastRating === 'hard';
}
