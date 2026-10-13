/**
 * androidBackButton.js
 *
 * Sets up Android hardware back-button handling for Capacitor.
 * Must be called once inside App.jsx after BrowserRouter is mounted.
 *
 * Behaviour:
 *  - If there is history to go back to, go back (React Router navigate(-1))
 *  - If we are at the root/home (no history), exit the app
 */

import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

let backButtonListenerHandle = null;

/**
 * @param {function} navigateBack - e.g. () => window.history.back()
 */
export function setupAndroidBackButton(navigateBack) {
  if (!Capacitor.isNativePlatform()) return;

  // Remove any previous listener to avoid duplicate registrations
  if (backButtonListenerHandle) {
    backButtonListenerHandle.remove();
  }

  backButtonListenerHandle = App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      navigateBack();
    } else {
      // No history left — minimize / exit the app
      App.minimizeApp();
    }
  });
}

export function removeAndroidBackButton() {
  if (backButtonListenerHandle) {
    backButtonListenerHandle.remove();
    backButtonListenerHandle = null;
  }
}
