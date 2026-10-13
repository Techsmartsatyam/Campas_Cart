import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import './index.css';
import './theme.css';
import './coupon.css';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

// Global capture for beforeinstallprompt (must run before React mounts)
// Only applicable on web — skip on Capacitor native platform
window.__nearCartDeferredInstallPrompt = null;
if (!Capacitor.isNativePlatform()) {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    window.__nearCartDeferredInstallPrompt = event;
  });
}

// Android-specific: configure StatusBar and hide SplashScreen
if (Capacitor.isNativePlatform()) {
  // Set status bar to dark content (light icons) over dark background
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: '#0f172a' }).catch(() => {});
  StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});

  // Hide the native splash screen after React has mounted
  SplashScreen.hide({ fadeOutDuration: 300 }).catch(() => {});
}

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

if (!googleClientId) {
  console.warn('[NearCart] VITE_GOOGLE_CLIENT_ID is not set. Google Sign-In will not work.');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthProvider>
          <NotificationProvider>
            <App />
          </NotificationProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        console.log('NearCart Service Worker registered:', registration.scope);
      })
      .catch((error) => {
        console.error('NearCart Service Worker registration failed:', error);
      });
  });
}
