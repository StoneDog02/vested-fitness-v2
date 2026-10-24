import type { Exercise } from "~/types/workout";
import { useState, useRef } from "react";
import {
  formatLift,
  formatLiftDate,
  historyForExercise,
  liftSummary,
  type LiftHistoryMap,
  type PerformedSetDraft,
} from "~/lib/liftLogs";

interface WorkoutCardProps {
  exercises: Exercise[];
  type: "Single" | "Super" | "Giant";
  viewDate: string;
  liftHistory: LiftHistoryMap;
  performedSets: Record<string, PerformedSetDraft>;
  onPerformedSetChange: (
    exerciseId: string,
    setNumber: number,
    patch: { weight?: string; reps?: string }
  ) => void;
  readOnly?: boolean;
}

export default function WorkoutCard({
  exercises,
  type,
  viewDate,
  liftHistory,
  performedSets,
  onPerformedSetChange,
  readOnly = false,
}: WorkoutCardProps) {
  const getSetLabel = (
    groupType: "Super" | "Giant" | "Single",
    setNumber: number
  ) => {
    switch (groupType) {
      case "Super":
        return `Super Set ${setNumber}`;
      case "Giant":
        return `Giant Set ${setNumber}`;
      default:
        return `Set ${setNumber}`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="relative">
          <div className="max-h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
            <div className="space-y-4">
              {exercises.map((exercise) => {
                const summary = liftSummary(
                  historyForExercise(liftHistory, exercise.name),
                  viewDate
                );
                return (
                  <div
                    key={exercise.id}
                    className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <h4 className="font-semibold text-secondary dark:text-alabaster">
                        {exercise.name}
                      </h4>
                      <div className="text-right shrink-0">
                        <div className="text-xs text-green-600 dark:text-green-400 font-semibold bg-green-50 dark:bg-green-900/30 px-3 py-1.5 rounded-md">
                          Best {summary.best ? formatLift(summary.best.weight, summary.best.reps) : "—"}
                        </div>
                        {summary.last && (
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Last {formatLiftDate(summary.last.date)} · {formatLift(summary.last.weight, summary.last.reps)}
                          </p>
                        )}
                      </div>
                    </div>

                    {summary.recent.length > 0 && (
                      <ul className="mb-4 space-y-0.5">
                        {summary.recent.map((session) => (
                          <li
                            key={session.date}
                            className="text-xs text-gray-500 dark:text-gray-400"
                          >
                            {formatLiftDate(session.date)} · {formatLift(session.weight, session.reps)}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="space-y-3">
                      {exercise.sets.map((set) => {
                        const fieldKey = `${exercise.id}-${set.setNumber}`;
                        const draft = performedSets[fieldKey] ?? {
                          weight: "",
                          reps: set.reps != null ? String(set.reps) : "",
                          weightTouched: false,
                          repsTouched: false,
                        };
                        const lastSet = summary.lastSets.find(
                          (logged) => logged.setNumber === set.setNumber
                        );
                        const weightPlaceholder =
                          lastSet?.weight != null && lastSet.weight > 0
                            ? String(lastSet.weight)
                            : "";

                        return (
                          <div key={set.setNumber} className="bg-white dark:bg-gray-700 rounded-md p-4 border border-gray-200 dark:border-gray-600">
                            <div className="flex items-center justify-between mb-3">
                              <h5 className="font-medium text-secondary dark:text-alabaster">
                                {getSetLabel(type, set.setNumber)}
                              </h5>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label htmlFor={`weight-${fieldKey}`} className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                  Weight (lbs)
                                </label>
                                <input
                                  id={`weight-${fieldKey}`}
                                  type="number"
                                  min="0"
                                  step="0.5"
                                  inputMode="decimal"
                                  value={draft.weight}
                                  onChange={(event) =>
                                    onPerformedSetChange(exercise.id, set.setNumber, {
                                      weight: event.target.value,
                                    })
                                  }
                                  disabled={readOnly}
                                  className={`w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-600 dark:border-gray-500 text-secondary dark:text-alabaster focus:ring-2 focus:ring-primary focus:border-primary dark:focus:border-primary dark:focus:ring-primary-light text-sm ${
                                    readOnly ? "cursor-not-allowed opacity-50" : ""
                                  }`}
                                  placeholder={weightPlaceholder}
                                />
                              </div>

                              <div className="space-y-2">
                                <label htmlFor={`reps-${fieldKey}`} className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                  Reps
                                  {set.reps != null && (
                                    <span className="ml-2 font-normal text-gray-500 dark:text-gray-400">
                                      Target {set.reps}
                                    </span>
                                  )}
                                </label>
                                <input
                                  id={`reps-${fieldKey}`}
                                  type="number"
                                  min="0"
                                  step="1"
                                  inputMode="numeric"
                                  value={draft.reps}
                                  onChange={(event) =>
                                    onPerformedSetChange(exercise.id, set.setNumber, {
                                      reps: event.target.value,
                                    })
                                  }
                                  disabled={readOnly}
                                  className={`w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-600 dark:border-gray-500 text-secondary dark:text-alabaster focus:ring-2 focus:ring-primary focus:border-primary dark:focus:border-primary dark:focus:ring-primary-light text-sm ${
                                    readOnly ? "cursor-not-allowed opacity-50" : ""
                                  }`}
                                  placeholder="0"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="absolute top-0 left-0 right-2 h-4 bg-gradient-to-b from-white dark:from-gray-900 to-transparent pointer-events-none rounded-t-lg"></div>
          <div className="absolute bottom-0 left-0 right-2 h-4 bg-gradient-to-t from-white dark:from-gray-900 to-transparent pointer-events-none rounded-b-lg"></div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {exercises.map((exercise) =>
            exercise.videoUrl ? (
              <div
                key={exercise.id}
                className="relative bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center h-[160px] sm:h-[220px] overflow-hidden"
              >
                <div className="absolute top-2 left-2 z-10">
                  <span className="text-xs sm:text-sm font-medium text-secondary dark:text-alabaster">
                    {exercise.name}
                  </span>
                </div>
                <VideoPlayer url={exercise.videoUrl} label={exercise.name} />
              </div>
            ) : (
              <div
                key={exercise.id}
                className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center h-[120px] sm:h-[180px]"
              >
                <div className="absolute top-2 left-2">
                  <span className="text-xs sm:text-sm font-medium text-secondary dark:text-alabaster">
                    {exercise.name}
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg
                    className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function VideoPlayer({ url, label }: { url: string; label: string }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center bg-black rounded-lg`}
    >
      <video
        src={url}
        controls
        className="w-full h-full max-h-[160px] sm:max-h-[220px] rounded-lg object-contain bg-black"
        style={{ background: "#000" }}
      >
        <track kind="captions" label="English captions" src="" default />
      </video>
      <button
        type="button"
        onClick={handleFullscreen}
        className="absolute bottom-2 right-2 bg-black/60 text-white rounded-full p-2 hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-primary z-20"
        aria-label={
          isFullscreen
            ? `Exit fullscreen for ${label}`
            : `Go fullscreen for ${label}`
        }
      >
        {isFullscreen ? (
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 9L5 5m0 0v4m0-4h4m6 6l4 4m0 0h-4m4 0v-4"
            />
          </svg>
        ) : (
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 3h6v6m0-6L10 14m-1 1H3v-6m0 6l11-11"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
