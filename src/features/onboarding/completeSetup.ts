import { resetTo } from '../../platform/navigation';
import { useAppStore } from '../../store/appStore';

/** Finishes onboarding and makes Home the bottom of the history stack, so “back” won't return to setup. */
export function completeSetup(): void {
  useAppStore.getState().completeOnboarding();
  resetTo('/');
}
