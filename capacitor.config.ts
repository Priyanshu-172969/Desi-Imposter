import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.desiimposter.partygame',
  appName: 'Desi Imposter',
  webDir: 'dist',
  backgroundColor: '#0B0D17',
  android: {
    backgroundColor: '#0B0D17',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 900,
      launchAutoHide: true,
      backgroundColor: '#0B0D17',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0B0D17',
      overlaysWebView: false
    }
  }
};

export default config;
