import type { Transition } from 'motion/react';

/** Shared spring presets, so every bounce in the app feels related. */
export const springs = {
  snappy: { type: 'spring', stiffness: 520, damping: 30 },
  bouncy: { type: 'spring', stiffness: 380, damping: 18 },
  gentle: { type: 'spring', stiffness: 180, damping: 24 },
} satisfies Record<string, Transition>;
