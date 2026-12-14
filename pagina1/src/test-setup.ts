import { vi } from 'vitest';
// Polyfills for running unit tests under jsdom (the default Vitest environment).
// Ionic components such as ion-menu and ion-split-pane query `window.matchMedia`,
// which jsdom does not implement.
if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// El plugin nativo de SQLite no existe en Node: en las pruebas se reemplaza por uno simulado.
vi.mock('@awesome-cordova-plugins/sqlite/ngx', () => ({
  SQLite: class {
    create() {
      return Promise.resolve({
        sqlBatch: () => Promise.resolve(),
        executeSql: () => Promise.resolve({ rows: { length: 0, item: () => undefined } }),
      });
    }
  },
}));
