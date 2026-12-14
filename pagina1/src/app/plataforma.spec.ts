import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { Platform } from '@ionic/angular/lazy';
import { configurarIonic, elegirSqlite } from './plataforma';
import { SqliteWeb } from './services/sqlite-web';

describe('Configuración por plataforma', () => {
  const simular = (...actuales: string[]) => (plataforma: unknown) => actuales.includes(plataforma as string);

  it('usa el SQLite nativo en la app instalada y el de web en el navegador', () => {
    expect(elegirSqlite({ is: simular('android', 'hybrid') } as unknown as Platform)).toBeInstanceOf(SQLite);
    expect(elegirSqlite({ is: simular('android', 'mobileweb') } as unknown as Platform)).toBeInstanceOf(SqliteWeb);
  });

  it('configura la app Android', () => {
    expect(configurarIonic(simular('android', 'hybrid') as never)).toEqual({
      mode: 'md',
      swipeBackEnabled: false,
      hardwareBackButton: true,
    });
  });

  it('configura la app iOS', () => {
    expect(configurarIonic(simular('ios', 'hybrid') as never)).toEqual({
      mode: 'ios',
      swipeBackEnabled: true,
      hardwareBackButton: false,
    });
  });

  it('configura la web móvil', () => {
    expect(configurarIonic(simular('ios', 'mobileweb') as never)).toEqual({
      mode: 'ios',
      swipeBackEnabled: false,
      hardwareBackButton: false,
    });
  });
});
