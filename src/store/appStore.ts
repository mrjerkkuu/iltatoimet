import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { initialState } from '../domain/defaults';
import { eveningOf } from '../domain/evening';
import { routineProgress } from '../domain/routine';
import type {
  Child,
  ChildId,
  DayKey,
  PersistedState,
  Settings,
  Task,
  TaskId,
} from '../domain/types';
import { preferencesStorage } from './preferencesStorage';
import { STORE_KEY, STORE_VERSION } from './storeVersion';

export interface ToggleResult {
  /** The task is now checked. */
  checked: boolean;
  /** This toggle finished the whole routine and earned tonight's star. */
  earnedStar: boolean;
}

interface Actions {
  addChild(draft: Omit<Child, 'id'>): ChildId;
  updateChild(id: ChildId, patch: Partial<Omit<Child, 'id'>>): void;
  removeChild(id: ChildId): void;

  addTask(draft: Pick<Task, 'label' | 'emoji'>): TaskId;
  updateTask(id: TaskId, patch: Partial<Omit<Task, 'id'>>): void;
  removeTask(id: TaskId): void;
  /** Puts a removed task back where it was (undo). */
  restoreTask(task: Task, index: number): void;
  reorderTasks(order: readonly TaskId[]): void;
  /** Includes or excludes a child from a task. */
  toggleAssignee(taskId: TaskId, childId: ChildId): void;

  toggleDone(childId: ChildId, taskId: TaskId, today: DayKey): ToggleResult;
  resetEvening(today: DayKey): void;

  completeOnboarding(): void;
  setSetting<K extends keyof Settings>(key: K, value: Settings[K]): void;
}

export type AppState = PersistedState & Actions;

const newId = () => crypto.randomUUID().slice(0, 8);

/** Returns `record` without `key`. */
function omit<V>(record: Record<string, V>, key: string): Record<string, V> {
  const { [key]: _removed, ...rest } = record;
  return rest;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState(eveningOf()),

      addChild(draft) {
        const id = newId();
        set((s) => ({ children: [...s.children, { ...draft, name: draft.name.trim(), id }] }));
        return id;
      },

      updateChild(id, patch) {
        set((s) => ({
          children: s.children.map((c) =>
            c.id === id ? { ...c, ...patch, name: (patch.name ?? c.name).trim() } : c,
          ),
        }));
      },

      removeChild(id) {
        set((s) => ({
          children: s.children.filter((c) => c.id !== id),
          tasks: s.tasks.map((t) => ({ ...t, hiddenFor: t.hiddenFor.filter((h) => h !== id) })),
          evening: { ...s.evening, done: omit(s.evening.done, id) },
          stars: omit(s.stars, id),
        }));
      },

      addTask(draft) {
        const id = newId();
        set((s) => ({ tasks: [...s.tasks, { ...draft, id, hiddenFor: [] }] }));
        return id;
      },

      updateTask(id, patch) {
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
      },

      removeTask(id) {
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
      },

      restoreTask(task, index) {
        set((s) => {
          if (s.tasks.some((t) => t.id === task.id)) return s;
          const tasks = [...s.tasks];
          tasks.splice(Math.min(index, tasks.length), 0, task);
          return { tasks };
        });
      },

      reorderTasks(order) {
        set((s) => {
          const byId = new Map(s.tasks.map((t) => [t.id, t]));
          const ordered = order.map((id) => byId.get(id)).filter((t): t is Task => t !== undefined);
          // Keep any task missing from `order` rather than silently dropping it.
          const rest = s.tasks.filter((t) => !order.includes(t.id));
          return { tasks: [...ordered, ...rest] };
        });
      },

      toggleAssignee(taskId, childId) {
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const hidden = t.hiddenFor.includes(childId);
            return {
              ...t,
              hiddenFor: hidden ? t.hiddenFor.filter((h) => h !== childId) : [...t.hiddenFor, childId],
            };
          }),
        }));
      },

      toggleDone(childId, taskId, today) {
        const s = get();
        // A new evening wipes the previous evening's checkmarks.
        const evening = s.evening.day === today ? s.evening : { day: today, done: {} };
        const current = evening.done[childId] ?? [];
        const checked = !current.includes(taskId);
        const nextEvening = {
          day: today,
          done: {
            ...evening.done,
            [childId]: checked ? [...current, taskId] : current.filter((id) => id !== taskId),
          },
        };

        const { complete } = routineProgress(s.tasks, nextEvening, childId, today);
        const stars = s.stars[childId] ?? [];
        const hadStar = stars.includes(today);
        const nextStars = complete
          ? hadStar ? stars : [...stars, today]
          : stars.filter((d) => d !== today);

        set({ evening: nextEvening, stars: { ...s.stars, [childId]: nextStars } });
        return { checked, earnedStar: complete && !hadStar };
      },

      resetEvening(today) {
        set((s) => ({
          evening: { day: today, done: {} },
          stars: Object.fromEntries(
            Object.entries(s.stars).map(([id, days]) => [id, days.filter((d) => d !== today)]),
          ),
        }));
      },

      completeOnboarding() {
        set({ onboarded: true });
      },

      setSetting(key, value) {
        set((s) => ({ settings: { ...s.settings, [key]: value } }));
      },
    }),
    {
      name: STORE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => preferencesStorage),
      // Persist data only – never functions.
      partialize: ({ onboarded, children, tasks, evening, stars, settings }): PersistedState => ({
        onboarded,
        children,
        tasks,
        evening,
        stars,
        settings,
      }),
    },
  ),
);
