import { useState } from "react";
import Card from "~/components/ui/Card";
import {
  earlierBest,
  formatLift,
  formatLiftDate,
  historyForExercise,
  type LiftHistoryMap,
} from "~/lib/liftLogs";
import {
  isRestCompletion,
  isWorkoutCompletion,
  type WorkoutCompletionRecord,
} from "~/lib/workoutCompletions";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

type PlanExercise = {
  name?: string;
  notes?: string;
};

type PlanGroup = {
  type?: string;
  notes?: string;
  exercises?: PlanExercise[];
};

type PlanDay = {
  day: string;
  id?: string | null;
  isRest: boolean;
  workout: {
    title?: string;
    exercises?: PlanGroup[];
  } | null;
};

function weekdayName(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return "";
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

function completionForDay(
  day: PlanDay,
  completions: WorkoutCompletionRecord[]
): WorkoutCompletionRecord | undefined {
  if (day.isRest) {
    return completions.find(
      (completion) =>
        isRestCompletion(completion) && weekdayName(completion.completed_at) === day.day
    );
  }

  return completions.find((completion) => {
    if (!isWorkoutCompletion(completion)) return false;
    if (completion.workout_day_id && day.id) {
      return completion.workout_day_id === day.id;
    }
    return !completion.workout_day_id && weekdayName(completion.completed_at) === day.day;
  });
}

function exerciseNames(day: PlanDay): string[] {
  const names: string[] = [];
  for (const group of day.workout?.exercises || []) {
    for (const exercise of group.exercises || []) {
      const name = exercise.name?.trim();
      if (name && !names.includes(name)) names.push(name);
    }
  }
  return names;
}

function SessionDetails({
  day,
  performedOn,
  liftHistory,
}: {
  day: PlanDay;
  performedOn: string;
  liftHistory: LiftHistoryMap;
}) {
  const names = exerciseNames(day);
  if (names.length === 0) {
    return <p className="text-sm text-gray-500">No exercises on this day.</p>;
  }

  return (
    <div className="mt-3 space-y-3 border-t border-gray-200 pt-3 dark:border-gray-700">
      {names.map((name) => {
        const history = historyForExercise(liftHistory, name);
        const sets = history?.sessions[performedOn] ?? [];
        const previous = earlierBest(history, performedOn);
        return (
          <div key={name}>
            <p className="text-sm font-medium text-secondary dark:text-alabaster">{name}</p>
            {sets.length === 0 ? (
              <p className="text-xs text-gray-500">No weight logged</p>
            ) : (
              <ul className="mt-1 space-y-0.5">
                {sets.map((set) => (
                  <li key={`${name}-${set.setNumber}`} className="text-sm text-gray-700 dark:text-gray-300">
                    Set {set.setNumber} · {formatLift(set.weight, set.reps)}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {previous
                ? `Previous best · ${formatLiftDate(previous.date)} · ${formatLift(previous.weight, previous.reps)}`
                : "No earlier best"}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function CoachWeekSchedule({
  days,
  builderMode,
  workoutDaysPerWeek,
  completions,
  liftHistory,
}: {
  days: PlanDay[];
  builderMode?: "week" | "day";
  workoutDaysPerWeek?: number;
  completions: WorkoutCompletionRecord[];
  liftHistory: LiftHistoryMap;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);

  if (builderMode === "day") {
    const restDaysUsed = completions.filter((completion) => isRestCompletion(completion)).length;
    const restDaysAllowed = workoutDaysPerWeek ? 7 - workoutDaysPerWeek : 3;
    const templates: {
      key: string;
      name: string;
      dayLabel?: string;
      days: PlanDay[];
    }[] = [];
    for (const day of days) {
      if (day.isRest || !day.workout) continue;
      const name = day.workout.title || day.day;
      const existing = templates.find((template) => template.name === name);
      if (existing) {
        existing.days.push(day);
        continue;
      }
      const dayLabel = name.includes(" - ") ? name.split(" - ")[1] : undefined;
      templates.push({ key: day.id || name, name, dayLabel, days: [day] });
    }

    return (
      <Card title="Workout Completions">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50">
            <div>
              <h3 className="font-medium text-secondary dark:text-alabaster">Rest days</h3>
              <p className="text-sm text-gray-dark dark:text-gray-light">Chosen by the client this week</p>
            </div>
            <p className="text-sm font-medium text-secondary dark:text-alabaster">
              {restDaysUsed} of {restDaysAllowed} used
            </p>
          </div>
          {templates.length === 0 ? (
            <p className="py-8 text-center text-gray-dark dark:text-gray-light">
              No workout templates found in the active plan.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((template) => {
                const completion = completions.find(
                  (item) =>
                    isWorkoutCompletion(item) &&
                    template.days.some((day) => day.id && item.workout_day_id === day.id)
                );
                const matchedDay =
                  template.days.find((day) => day.id && day.id === completion?.workout_day_id) ||
                  template.days[0];
                const completed = !!completion;
                const performedOn = completion?.completed_at?.slice(0, 10) || "";
                const isOpen = openKey === template.key;
                return (
                  <div
                    key={template.key}
                    className={`rounded-xl border-2 p-4 ${
                      completed
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-gray-200 bg-white dark:border-gray-700 dark:bg-secondary-light/5"
                    }`}
                  >
                    <button
                      type="button"
                      className="w-full text-left"
                      disabled={!completed}
                      onClick={() => setOpenKey(isOpen ? null : template.key)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-secondary dark:text-alabaster">{template.name}</h4>
                          {template.dayLabel && (
                            <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                              {template.dayLabel}
                            </span>
                          )}
                        </div>
                        <span className={`text-xs font-medium ${completed ? "text-green-600" : "text-gray-500"}`}>
                          {completed ? "Completed" : "Not completed"}
                        </span>
                      </div>
                    </button>
                    {completed && isOpen && (
                      <SessionDetails day={matchedDay} performedOn={performedOn} liftHistory={liftHistory} />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card title="This week">
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {days.map((day) => {
          const completion = completionForDay(day, completions);
          const completed = !!completion;
          const performedOn = completion?.completed_at?.slice(0, 10) || "";
          const canOpen = completed && !day.isRest;
          const rowKey = day.id || day.day;
          const isOpen = openKey === rowKey;
          const title = day.isRest ? "Rest" : day.workout?.title || "Workout";
          const status = completed ? "Completed" : "Not completed";

          return (
            <div key={rowKey} className="py-3">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 text-left"
                disabled={!canOpen}
                onClick={() => setOpenKey(isOpen ? null : rowKey)}
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    {day.day}
                  </p>
                  <p className="truncate font-medium text-secondary dark:text-alabaster">{title}</p>
                </div>
                <span className={`shrink-0 text-xs font-medium ${completed ? "text-green-600" : "text-gray-500"}`}>
                  {status}
                  {canOpen ? (isOpen ? " · Hide" : " · View") : ""}
                </span>
              </button>
              {canOpen && isOpen && (
                <SessionDetails day={day} performedOn={performedOn} liftHistory={liftHistory} />
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
