/**
 * Stack of open overlays (sheets, dialogs, celebrations).
 *
 * In the browser, Chrome closes a modal <dialog> on the Android back gesture by
 * itself. Inside the Capacitor app the native back button reaches JavaScript
 * instead, so overlays register here and the back handler closes the topmost
 * one before it navigates anywhere.
 */
type Close = () => void;

const stack: Close[] = [];

/** Registers an open overlay. Returns the function that unregisters it. */
export function pushLayer(close: Close): () => void {
  stack.push(close);
  return () => {
    const index = stack.lastIndexOf(close);
    if (index !== -1) stack.splice(index, 1);
  };
}

/** Closes the topmost overlay. Returns false when nothing was open. */
export function closeTopLayer(): boolean {
  const close = stack.at(-1);
  close?.();
  return close !== undefined;
}
