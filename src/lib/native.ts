import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

export function getNativePlatform(): 'ios' | 'android' | 'web' {
  const platform = Capacitor.getPlatform();
  if (platform === 'ios' || platform === 'android') return platform;
  return 'web';
}

export async function syncNativeSystemUI(darkMode: boolean): Promise<void> {
  const themeColor = darkMode ? '#0B151E' : '#F8FAFC';
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', themeColor);
  }
  const appleBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (appleBar) {
    appleBar.setAttribute('content', darkMode ? 'black-translucent' : 'default');
  }

  if (!Capacitor.isNativePlatform()) return;

  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({ style: darkMode ? Style.Dark : Style.Light });
    if (Capacitor.getPlatform() === 'android') {
      await StatusBar.setBackgroundColor({ color: themeColor });
    }
  } catch {
    // Ignore on unsupported runtimes
  }
}

export async function triggerHaptic(kind: 'light' | 'medium' | 'selection' = 'light'): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    if (kind === 'selection') {
      await Haptics.selectionChanged();
    } else {
      await Haptics.impact({
        style: kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light,
      });
    }
  } catch {
    // Ignore haptic errors on devices without haptic hardware
  }
}

export function initNativeBridge(options: {
  onHardwareBack: () => boolean;
}): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  void SplashScreen.hide().catch(() => {});

  if (Capacitor.getPlatform() === 'ios') {
    void Keyboard.setAccessoryBarVisible({ isVisible: true }).catch(() => {});
  }

  const backListenerPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = options.onHardwareBack();
    if (handled) return;
    if (canGoBack) {
      window.history.back();
    } else {
      void CapApp.minimizeApp().catch(() => {
        void CapApp.exitApp().catch(() => {});
      });
    }
  });

  return () => {
    void backListenerPromise.then((handle) => handle.remove()).catch(() => {});
  };
}
