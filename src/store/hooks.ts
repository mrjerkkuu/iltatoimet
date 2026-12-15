import { useSyncExternalStore } from 'react';
import { eveningOf } from '../domain/evening';
import { routineProgress, type RoutineProgress } from '../domain/routine';
import type { Child, ChildId } from '../domain/types';
import { useAppStore } from './appStore';

/** True once saved data has been loaded from device storage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useAppStore.persist.onFinishHydration(onChange),
    () => useAppStore.persist.hasHydrated(),
  );
}

/**
 * The current evening's key. Re-evaluated every minute and whenever the app
 * returns to the foreground, so an app left open overnight resets by itself.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribeToClock, () => eveningOf());
}

/** Current time, rounded to the minute – enough for greetings and dates. */
export function useNow(): Date {
  const minute = useSyncExternalStore(subscribeToClock, () => Math.floor(Date.now() / 60_000));
  return new Date(minute * 60_000);
}

function subscribeToClock(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

export function useChild(id: ChildId | undefined): Child | undefined {
  return useAppStore((s) => s.children.find((c) => c.id === id));
}

/** Tonight's progress for a child. Selects stable slices and derives the rest. */
export function useRoutine(childId: ChildId): RoutineProgress {
  const tasks = useAppStore((s) => s.tasks);
  const evening = useAppStore((s) => s.evening);
  const today = useToday();
  return routineProgress(tasks, evening, childId, today);
}

export function useStars(childId: ChildId): readonly string[] {
  return useAppStore((s) => s.stars[childId] ?? EMPTY);
}
const EMPTY: readonly string[] = [];
