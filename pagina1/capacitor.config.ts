import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.lucasramirez.duoceats',
  appName: 'Duoc Eats',
  webDir: 'www',
  ios: {
    // Solo los plugins que usa la app: @capacitor-community/sqlite no se usa y trae otro
    // SQLite que puede chocar con el de cordova-sqlite-storage al compilar en Xcode.
    includePlugins: [
      '@capacitor/app',
      '@capacitor/haptics',
      '@capacitor/keyboard',
      '@capacitor/status-bar',
      'cordova-sqlite-storage',
    ],
  },
};

export default config;
