import type { MapStatus, SrsRating, SrsRecord } from '../data/types';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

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
    else intervalDays = Math.round(Math.max(3, prev.intervalDays) * ease);
    dueAt = now + intervalDays * DAY;
  } else {
    // easy
    reps = prev.reps + 1;
    if (reps === 1) intervalDays = 4;
    else if (reps === 2) intervalDays = 7;
    else intervalDays = Math.round(Math.max(6, prev.intervalDays) * ease * 1.3);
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
  if (!record) return true;
  return record.dueAt <= now;
}

export function isDifficult(record: SrsRecord | undefined): boolean {
  if (!record) return false;
  return record.errorCount > 0 || record.lapses > 0 || record.lastRating === 'forget' || record.lastRating === 'hard';
}
