export type LiftSetLog = {
  setNumber: number;
  weight: number | null;
  reps: number | null;
};

export type SessionBest = {
  date: string;
  weight: number | null;
  reps: number | null;
};

export type ExerciseLiftHistory = {
  best: SessionBest | null;
  recent: SessionBest[];
  sessionBests: SessionBest[];
  sessions: Record<string, LiftSetLog[]>;
};

export type LiftHistoryMap = Record<string, ExerciseLiftHistory>;

export type SetLogRow = {
  exercise_key: string;
  set_number: number;
  weight: number | string | null;
  reps: number | string | null;
  performed_on: string;
};

export type PerformedSetDraft = {
  weight: string;
  reps: string;
  weightTouched: boolean;
  repsTouched: boolean;
};

const RECENT_SESSION_LIMIT = 8;

export function exerciseKey(name: string): string {
  return name.trim().toLowerCase();
}

export function toNumber(value: number | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isBetterSet(
  candidate: { weight: number | null; reps: number | null },
  current: { weight: number | null; reps: number | null }
): boolean {
  const candidateWeight = candidate.weight ?? 0;
  const currentWeight = current.weight ?? 0;
  if (candidateWeight !== currentWeight) return candidateWeight > currentWeight;
  return (candidate.reps ?? 0) > (current.reps ?? 0);
}

function trimNumber(value: number): string {
  return Number(value.toFixed(2)).toString();
}

export function formatLift(weight: number | null, reps: number | null): string {
  const hasWeight = weight != null && weight > 0;
  const hasReps = reps != null && reps > 0;
  if (hasWeight && hasReps) return `${trimNumber(weight)} lb × ${reps}`;
  if (hasWeight) return `${trimNumber(weight)} lb`;
  if (hasReps) return `${reps} reps`;
  return "—";
}

export function formatLiftDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function bestSetOf(
  sets: LiftSetLog[]
): { weight: number | null; reps: number | null } | null {
  let best: { weight: number | null; reps: number | null } | null = null;
  for (const set of sets) {
    const candidate = { weight: set.weight, reps: set.reps };
    if (!best || isBetterSet(candidate, best)) best = candidate;
  }
  return best;
}

export function buildLiftHistory(
  rows: SetLogRow[],
  weekStart: string,
  weekEnd: string
): LiftHistoryMap {
  const byExercise = new Map<string, Map<string, LiftSetLog[]>>();

  for (const row of rows) {
    const date = row.performed_on.slice(0, 10);
    let dates = byExercise.get(row.exercise_key);
    if (!dates) {
      dates = new Map();
      byExercise.set(row.exercise_key, dates);
    }
    const sets = dates.get(date) ?? [];
    const reps = toNumber(row.reps);
    sets.push({
      setNumber: row.set_number,
      weight: toNumber(row.weight),
      reps: reps == null ? null : Math.round(reps),
    });
    dates.set(date, sets);
  }

  const history: LiftHistoryMap = {};
  for (const [key, dates] of byExercise) {
    const sortedDates = Array.from(dates.keys()).sort();
    let best: SessionBest | null = null;
    const sessionBests: SessionBest[] = [];

    for (const date of sortedDates) {
      const sets = dates.get(date) ?? [];
      sets.sort((a, b) => a.setNumber - b.setNumber);
      const top = bestSetOf(sets);
      if (!top) continue;
      const session = { date, weight: top.weight, reps: top.reps };
      sessionBests.push(session);
      if (!best || isBetterSet(session, best)) best = session;
    }

    const sessions: Record<string, LiftSetLog[]> = {};
    for (const date of sortedDates) {
      if (date >= weekStart && date < weekEnd) {
        sessions[date] = dates.get(date) ?? [];
      }
    }
    const previous = sortedDates.filter((date) => date < weekStart).at(-1);
    if (previous) sessions[previous] = dates.get(previous) ?? [];

    history[key] = {
      best,
      recent: sessionBests.slice(-RECENT_SESSION_LIMIT),
      sessionBests,
      sessions,
    };
  }

  return history;
}

export function historyForExercise(
  history: LiftHistoryMap,
  exerciseName: string
): ExerciseLiftHistory | null {
  return history[exerciseKey(exerciseName)] ?? null;
}

export function earlierBest(
  history: ExerciseLiftHistory | null,
  beforeDate: string
): SessionBest | null {
  if (!history) return null;
  let best: SessionBest | null = null;
  for (const session of history.sessionBests || []) {
    if (session.date >= beforeDate) continue;
    if (!best || isBetterSet(session, best)) best = session;
  }
  return best;
}

export function liftSummary(history: ExerciseLiftHistory | null, viewDate: string) {
  if (!history) {
    return {
      best: null as SessionBest | null,
      last: null as SessionBest | null,
      lastSets: [] as LiftSetLog[],
      recent: [] as SessionBest[],
      todaySets: [] as LiftSetLog[],
    };
  }

  let best: SessionBest | null = null;
  if (history.best && history.best.date <= viewDate) {
    best = history.best;
  } else {
    const source = history.sessionBests?.length ? history.sessionBests : history.recent;
    for (const session of source) {
      if (session.date <= viewDate && (!best || isBetterSet(session, best))) {
        best = session;
      }
    }
  }

  const previousDate = Object.keys(history.sessions)
    .filter((date) => date < viewDate)
    .sort()
    .at(-1);
  const lastSets = previousDate ? history.sessions[previousDate] ?? [] : [];
  const lastTop = bestSetOf(lastSets);
  const last = previousDate && lastTop
    ? { date: previousDate, weight: lastTop.weight, reps: lastTop.reps }
    : history.recent.filter((session) => session.date < viewDate).at(-1) ?? null;

  return {
    best,
    last,
    lastSets,
    recent: history.recent.filter((session) => session.date < viewDate),
    todaySets: history.sessions[viewDate] ?? [],
  };
}
