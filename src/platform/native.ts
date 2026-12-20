import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { closeTopLayer } from './layers';
import { currentPath, historyDepth, replace } from './navigation';

export const isNative = Capacitor.isNativePlatform();

/**
 * Android hardware back button inside the Capacitor app. Mirrors what a user
 * expects from a native app: close an open sheet, else go back one screen,
 * else return home, and only then leave the app (moved to the background, as
 * Android itself does for launcher activities).
 */
export function setupBackButton(): void {
  if (!isNative) return;
  void App.addListener('backButton', () => {
    if (closeTopLayer()) return;
    if (historyDepth() > 0) history.back();
    else if (currentPath() !== '/') replace('/');
    else void App.minimizeApp();
  });
}
