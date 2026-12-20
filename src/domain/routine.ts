import type { ChildId, DayKey, EveningProgress, Task, TaskId } from './types';

/** Tasks a given child does, in the parent's chosen order. */
export function tasksFor(tasks: readonly Task[], childId: ChildId): Task[] {
  return tasks.filter((t) => !t.hiddenFor.includes(childId));
}

/** Task ids finished tonight. Progress saved on an earlier evening counts as nothing. */
export function doneTonight(evening: EveningProgress, childId: ChildId, today: DayKey): TaskId[] {
  return evening.day === today ? (evening.done[childId] ?? []) : [];
}

export interface RoutineProgress {
  tasks: Task[];
  done: ReadonlySet<TaskId>;
  doneCount: number;
  total: number;
  /** 0…1 */
  ratio: number;
  complete: boolean;
}

export function routineProgress(
  tasks: readonly Task[],
  evening: EveningProgress,
  childId: ChildId,
  today: DayKey,
): RoutineProgress {
  const visible = tasksFor(tasks, childId);
  const doneIds = new Set(doneTonight(evening, childId, today));
  // Ignore ids of tasks that were deleted or hidden after being checked.
  const doneCount = visible.filter((t) => doneIds.has(t.id)).length;
  const total = visible.length;
  return {
    tasks: visible,
    done: doneIds,
    doneCount,
    total,
    ratio: total === 0 ? 0 : doneCount / total,
    complete: total > 0 && doneCount === total,
  };
}
