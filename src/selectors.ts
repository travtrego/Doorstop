import type { HistoryEntry } from './types';

function formatDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Consecutive days (ending today or yesterday) with at least one completed session. */
export function computeStreak(history: HistoryEntry[], today: string): number {
  const dateSet = new Set(history.map((h) => h.date));
  const cursor = new Date(`${today}T00:00:00`);
  if (!dateSet.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (dateSet.has(formatDateLocal(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function checkedToday(history: HistoryEntry[], today: string): boolean {
  return history.some((h) => h.date === today);
}
