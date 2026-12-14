import { readFileSync } from 'node:fs';

/*
 * El plugin de SQLite solo existe en Android. Para las pruebas E2E se reemplaza por sql.js,
 * que es el mismo motor SQLite compilado para el navegador: las consultas de la app se
 * ejecutan de verdad. La base se guarda en localStorage para poder probar el reinicio.
 */
function instalarSqlite() {
  const w = window as any;
  if (w !== w.top) {
    return; // no hace falta dentro del mapa
  }
  const CLAVE = 'e2e-sqlite';

  // Ionic y el plugin creen que están dentro de la app nativa
  w.cordova = {};
  document.addEventListener('DOMContentLoaded', () => {
    setInterval(() => document.dispatchEvent(new Event('deviceready')), 100);
  });

  w.sqlitePlugin = {
    openDatabase(_config: unknown, listo: (db: unknown) => void, fallo: (e: unknown) => void) {
      w.initSqlJs().then((SQL: any) => {
        const guardada = localStorage.getItem(CLAVE);
        const db = new SQL.Database(guardada ? Uint8Array.from(JSON.parse(guardada)) : undefined);
        const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(Array.from(db.export())));

        const ejecutar = (sql: string, parametros: unknown[] = []) => {
          const consulta = db.prepare(sql);
          const filas: unknown[] = [];
          consulta.bind(parametros);
          while (consulta.step()) {
            filas.push(consulta.getAsObject());
          }
          consulta.free();
          return filas;
        };

        // Igual que el plugin, responde siempre de forma asíncrona
        const responder = (accion: () => unknown, ok: (r: unknown) => void, error: (e: unknown) => void) => {
          try {
            const resultado = accion();
            guardar();
            setTimeout(() => ok(resultado));
          } catch (e) {
            setTimeout(() => error(e));
          }
        };

        w.e2eConsultar = ejecutar;
        listo({
          executeSql: (sql: string, parametros: unknown[], ok: any, error: any) =>
            responder(() => {
              const filas = ejecutar(sql, parametros);
              return { rows: { length: filas.length, item: (i: number) => filas[i] } };
            }, ok, error),
          sqlBatch: (sentencias: (string | [string, unknown[]])[], ok: any, error: any) =>
            responder(() => {
              db.run('BEGIN');
              try {
                sentencias.forEach((s) => (typeof s === 'string' ? ejecutar(s) : ejecutar(s[0], s[1])));
                db.run('COMMIT');
              } catch (e) {
                db.run('ROLLBACK');
                throw e;
              }
            }, ok, error),
        });
      }, fallo);
    },
  };
}

const sqlJs = readFileSync(require.resolve('sql.js/dist/sql-wasm-inline.js'), 'utf8');

/** Código que se inyecta en la página antes de que cargue la app. */
export const scriptSqlite = `${sqlJs}\n;window.initSqlJs = initSqlJs;\n(${instalarSqlite.toString()})();`;
