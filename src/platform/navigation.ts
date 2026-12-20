/**
 * Navigation built on the browser history – the URL is the single source of
 * truth for which screen is showing.
 *
 * Why this fixes the old “back button closes the app” bug:
 * - Every screen is a real history entry, pushed synchronously inside a tap
 *   handler. Chrome skips history entries created without a user gesture
 *   (its “history manipulation intervention”); the old code pushed entries from
 *   effects and popstate handlers, so the back button jumped over them and the
 *   installed PWA closed.
 * - On-screen back buttons call `history.back()` instead of changing state, so
 *   the visible screen and the history stack can never drift apart.
 * - Each entry records its depth, so the app knows whether “back” stays inside
 *   the app and can collapse the stack (e.g. after onboarding) cleanly.
 */
import { useSyncExternalStore } from 'react';
import { navigate as setHash } from 'wouter/use-hash-location';

interface EntryState {
  depth: number;
}

/** How many in-app screens are below the current one in the history stack. */
export function historyDepth(): number {
  const state = history.state as Partial<EntryState> | null;
  return typeof state?.depth === 'number' ? state.depth : 0;
}

export function currentPath(): string {
  return '/' + location.hash.replace(/^#?\/?/, '');
}

/** Opens a screen on top of the current one. */
export function push(to: string): void {
  setHash(to, { state: { depth: historyDepth() + 1 } });
}

/** Swaps the current screen without adding a history entry. */
export function replace(to: string): void {
  setHash(to, { replace: true, state: { depth: historyDepth() } });
}

/** Same as the system back button; falls back to `fallback` when this is the first screen. */
export function back(fallback = '/'): void {
  if (historyDepth() > 0) history.back();
  else setHash(fallback, { replace: true, state: { depth: 0 } });
}

/** Returns to `to` as the bottom of the stack, discarding every screen above it. */
export function resetTo(to: string): void {
  const depth = historyDepth();
  if (depth === 0) {
    setHash(to, { replace: true, state: { depth: 0 } });
    return;
  }
  addEventListener('popstate', () => setHash(to, { replace: true, state: { depth: 0 } }), { once: true });
  history.go(-depth);
}

/** A cold start always begins at the home screen with a clean, depth-0 entry. */
export function initHistory(): void {
  history.replaceState({ depth: 0 } satisfies EntryState, '', `${location.pathname}${location.search}#/`);
  snapshot = { depth: 0, direction: 0 };
}

/* ---------- Direction of the latest navigation, for page transitions ---------- */

export type Direction = 1 | -1 | 0;

let snapshot = { depth: historyDepth(), direction: 0 as Direction };

function onLocationChange() {
  const depth = historyDepth();
  const direction: Direction = depth > snapshot.depth ? 1 : depth < snapshot.depth ? -1 : 0;
  snapshot = { depth, direction };
}
// wouter announces programmatic navigation with a synthetic `hashchange`; the
// browser fires one when the user goes back. Either way the snapshot updates
// before React renders the new screen.
addEventListener('hashchange', onLocationChange);

/** 1 = forward (push), -1 = back, 0 = replace. */
export function useNavDirection(): Direction {
  return useSyncExternalStore(
    (onChange) => {
      addEventListener('hashchange', onChange);
      return () => removeEventListener('hashchange', onChange);
    },
    () => snapshot.direction,
  );
}
