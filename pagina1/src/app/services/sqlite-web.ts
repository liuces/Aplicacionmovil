import type { Database, SqlValue } from 'sql.js';

type Sentencia = string | [string, SqlValue[]?];

const ALMACEN = 'archivos';

/**
 * SQLite para la versión web. En Android e iOS la app usa el plugin nativo; en el navegador
 * ese plugin no existe, así que se usa sql.js: el mismo motor SQLite compilado para la web.
 * Ofrece las mismas funciones que usa ServicioBD, y guarda la base en IndexedDB.
 */
export class SqliteWeb {
  async create({ name }: { name: string }) {
    const { default: initSqlJs } = await import('sql.js');
    const SQL = await initSqlJs({ locateFile: (archivo) => `assets/sqljs/${archivo}` });
    const almacen = await abrirAlmacen();
    const db = new SQL.Database(await leer(almacen, name));
    const guardar = () => escribir(almacen, name, db.export());

    return {
      executeSql: async (sql: string, parametros: SqlValue[] = []) => {
        const filas = ejecutar(db, sql, parametros);
        if (!/^\s*SELECT/i.test(sql)) {
          await guardar();
        }
        return { rows: { length: filas.length, item: (i: number) => filas[i] } };
      },

      // Todo o nada: si una sentencia falla, se deshacen las anteriores
      sqlBatch: async (sentencias: Sentencia[]) => {
        db.run('BEGIN');
        try {
          for (const s of sentencias) {
            const [sql, parametros] = typeof s === 'string' ? [s] : s;
            ejecutar(db, sql, parametros);
          }
          db.run('COMMIT');
        } catch (error) {
          db.run('ROLLBACK');
          throw error;
        }
        await guardar();
      },
    };
  }
}

function ejecutar(db: Database, sql: string, parametros: SqlValue[] = []) {
  const consulta = db.prepare(sql);
  try {
    consulta.bind(parametros);
    const filas = [];
    while (consulta.step()) {
      filas.push(consulta.getAsObject());
    }
    return filas;
  } finally {
    consulta.free();
  }
}

// ---------- IndexedDB ----------

function abrirAlmacen(): Promise<IDBDatabase> {
  const peticion = indexedDB.open('duoceats', 1);
  peticion.onupgradeneeded = () => peticion.result.createObjectStore(ALMACEN);
  return esperar(peticion);
}

function leer(almacen: IDBDatabase, nombre: string): Promise<Uint8Array | undefined> {
  return esperar(almacen.transaction(ALMACEN).objectStore(ALMACEN).get(nombre));
}

function escribir(almacen: IDBDatabase, nombre: string, datos: Uint8Array): Promise<void> {
  return new Promise((ok, error) => {
    const transaccion = almacen.transaction(ALMACEN, 'readwrite');
    transaccion.objectStore(ALMACEN).put(datos, nombre);
    transaccion.oncomplete = () => ok();
    transaccion.onerror = transaccion.onabort = () => error(transaccion.error);
  });
}

function esperar<T>(peticion: IDBRequest<T>): Promise<T> {
  return new Promise((ok, error) => {
    peticion.onsuccess = () => ok(peticion.result);
    peticion.onerror = () => error(peticion.error);
  });
}
