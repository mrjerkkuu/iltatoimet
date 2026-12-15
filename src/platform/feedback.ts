/**
 * Sound + vibration feedback, honouring the parent's settings. Feature code
 * calls these instead of talking to audio or haptics directly.
 */
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { useAppStore } from '../store/appStore';
import { playCheck, playLullaby, playTap, playUncheck } from './sounds';

const settings = () => useAppStore.getState().settings;

/** Haptics.* uses the Vibration API on the web; devices without it simply do nothing. */
function vibrate(run: () => Promise<void>): void {
  if (settings().haptics) run().catch(() => {});
}

export const feedback = {
  check(step: number) {
    if (settings().sound) playCheck(step);
    vibrate(() => Haptics.impact({ style: ImpactStyle.Medium }));
  },
  uncheck() {
    if (settings().sound) playUncheck();
    vibrate(() => Haptics.impact({ style: ImpactStyle.Light }));
  },
  complete() {
    if (settings().sound) playLullaby();
    vibrate(() => Haptics.notification({ type: NotificationType.Success }));
  },
  tap() {
    if (settings().sound) playTap();
    vibrate(() => Haptics.selectionChanged());
  },
};
