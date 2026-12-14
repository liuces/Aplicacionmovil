import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { Platform, isPlatform } from '@ionic/angular/lazy';
import type { IonicConfig } from '@ionic/core';
import { SqliteWeb } from './services/sqlite-web';

/*
 * Configuración del módulo principal según dónde se ejecuta la app:
 *   Android e iOS instalados ('hybrid') o navegador (web móvil y escritorio).
 */

/** La app instalada usa el SQLite nativo del teléfono; en el navegador se usa SQLite para web. */
export function elegirSqlite(platform: Platform): SQLite | SqliteWeb {
  return platform.is('hybrid') ? new SQLite() : new SqliteWeb();
}

/** Opciones de Ionic para cada plataforma. */
export function configurarIonic(es = isPlatform): IonicConfig {
  return {
    // Diseño de Apple en iPhone y iPad; Material Design en Android y en el resto
    mode: es('ios') ? 'ios' : 'md',
    // Volver deslizando el dedo solo en la app iOS: Safari ya trae su propio gesto
    swipeBackEnabled: es('ios') && es('hybrid'),
    // Android tiene botón Atrás físico; en la web lo maneja el navegador
    hardwareBackButton: es('android') && es('hybrid'),
  };
}
