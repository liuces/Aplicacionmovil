import { Injectable, computed, inject, signal } from '@angular/core';
import { SQLite, SQLiteObject } from '@awesome-cordova-plugins/sqlite/ngx';
import { Platform } from '@ionic/angular/lazy';
import { Comida, ItemCarrito, Usuario } from '../models/modelos';
import { MENU, TABLAS } from './datos-iniciales';

@Injectable({
  providedIn: 'root',
})
export class ServicioBD {
  private sqlite = inject(SQLite);
  private platform = inject(Platform);
  private conexion?: Promise<SQLiteObject>;

  // Estado compartido entre las páginas
  readonly usuario = signal<Usuario | null>(null);
  readonly carrito = signal<ItemCarrito[]>([]);
  readonly total = computed(() => this.carrito().reduce((suma, i) => suma + i.precio * i.cantidad, 0));
  readonly cantidad = computed(() => this.carrito().reduce((suma, i) => suma + i.cantidad, 0));

  // ---------- Conexión ----------

  /** SQLite es un plugin nativo: solo existe dentro de la app Android. */
  get disponible(): boolean {
    return this.platform.is('hybrid');
  }

  private abrir(): Promise<SQLiteObject> {
    this.conexion ??= this.crearBD().catch((error) => {
      this.conexion = undefined; // permite reintentar
      throw error;
    });
    return this.conexion;
  }

  private async crearBD(): Promise<SQLiteObject> {
    await this.platform.ready();
    const db = await this.sqlite.create({ name: 'duoceats.db', location: 'default' });
    await db.sqlBatch([
      ...TABLAS,
      ...MENU.map((c) => [
        'INSERT OR IGNORE INTO comida (id, nombre, descripcion, precio, imagen) VALUES (?, ?, ?, ?, ?)',
        [c.id, c.nombre, c.descripcion, c.precio, c.imagen],
      ]),
    ]);
    return db;
  }

  private async consultar<T>(sql: string, parametros: unknown[] = []): Promise<T[]> {
    const db = await this.abrir();
    const { rows } = await db.executeSql(sql, parametros);
    return Array.from({ length: rows.length }, (_, i) => rows.item(i) as T);
  }

  // ---------- Usuarios ----------

  /** Devuelve false si el nombre de usuario ya existe. */
  async registrar(nombre: string, contrasena: string): Promise<boolean> {
    const existentes = await this.consultar('SELECT id FROM usuario WHERE nombre = ?', [nombre]);
    if (existentes.length) {
      return false;
    }
    const sal = aHex(crypto.getRandomValues(new Uint8Array(16)));
    const clave = await cifrar(contrasena, sal);
    await this.consultar('INSERT INTO usuario (nombre, clave, sal) VALUES (?, ?, ?)', [nombre, clave, sal]);
    return this.iniciarSesion(nombre, contrasena);
  }

  /** Devuelve false si el usuario o la contraseña no coinciden. */
  async iniciarSesion(nombre: string, contrasena: string): Promise<boolean> {
    const [fila] = await this.consultar<Usuario & { clave: string; sal: string }>(
      'SELECT id, nombre, direccion, clave, sal FROM usuario WHERE nombre = ?',
      [nombre],
    );
    if (!fila || fila.clave !== (await cifrar(contrasena, fila.sal))) {
      return false;
    }
    this.usuario.set({ id: fila.id, nombre: fila.nombre, direccion: fila.direccion });
    await this.cargarCarrito();
    return true;
  }

  cerrarSesion(): void {
    this.usuario.set(null);
    this.carrito.set([]);
  }

  async guardarDireccion(direccion: string): Promise<void> {
    const usuario = this.usuarioActual();
    await this.consultar('UPDATE usuario SET direccion = ? WHERE id = ?', [direccion, usuario.id]);
    this.usuario.set({ ...usuario, direccion });
  }

  private usuarioActual(): Usuario {
    const usuario = this.usuario();
    if (!usuario) {
      throw new Error('No hay una sesión iniciada');
    }
    return usuario;
  }

  // ---------- Comidas ----------

  obtenerComidas(): Promise<Comida[]> {
    return this.consultar<Comida>('SELECT * FROM comida ORDER BY id');
  }

  async obtenerComida(id: number): Promise<Comida | undefined> {
    return (await this.consultar<Comida>('SELECT * FROM comida WHERE id = ?', [id]))[0];
  }

  // ---------- Carrito ----------

  private async cargarCarrito(): Promise<void> {
    this.carrito.set(
      await this.consultar<ItemCarrito>(
        `SELECT c.*, k.cantidad FROM carrito k JOIN comida c ON c.id = k.comida_id
         WHERE k.usuario_id = ? ORDER BY c.id`,
        [this.usuarioActual().id],
      ),
    );
  }

  /** Suma (o resta) unidades. Si la cantidad llega a 0, la comida sale del carrito. */
  async cambiarCantidad(comidaId: number, cambio: number): Promise<void> {
    const clave = [this.usuarioActual().id, comidaId];
    const db = await this.abrir();
    await db.sqlBatch([
      ['INSERT OR IGNORE INTO carrito (usuario_id, comida_id, cantidad) VALUES (?, ?, 0)', clave],
      ['UPDATE carrito SET cantidad = cantidad + ? WHERE usuario_id = ? AND comida_id = ?', [cambio, ...clave]],
      ['DELETE FROM carrito WHERE usuario_id = ? AND comida_id = ? AND cantidad <= 0', clave],
    ]);
    await this.cargarCarrito();
  }

  async quitarDelCarrito(comidaId: number): Promise<void> {
    await this.consultar('DELETE FROM carrito WHERE usuario_id = ? AND comida_id = ?', [
      this.usuarioActual().id,
      comidaId,
    ]);
    await this.cargarCarrito();
  }

  // ---------- Pedidos ----------

  /** Compra ficticia: guarda el pedido y vacía el carrito en una sola transacción. */
  async confirmarCompra(): Promise<void> {
    const { id, direccion } = this.usuarioActual();
    if (!this.carrito().length || !direccion) {
      throw new Error('Falta la dirección o el carrito está vacío');
    }
    const db = await this.abrir();
    await db.sqlBatch([
      [
        'INSERT INTO pedido (usuario_id, direccion, total, fecha) VALUES (?, ?, ?, ?)',
        [id, direccion, this.total(), new Date().toISOString()],
      ],
      [
        `INSERT INTO detalle_pedido (pedido_id, comida_id, cantidad, precio)
         SELECT (SELECT MAX(id) FROM pedido), c.id, k.cantidad, c.precio
         FROM carrito k JOIN comida c ON c.id = k.comida_id WHERE k.usuario_id = ?`,
        [id],
      ],
      ['DELETE FROM carrito WHERE usuario_id = ?', [id]],
    ]);
    this.carrito.set([]);
  }
}

// La contraseña nunca se guarda tal cual: se guarda su hash PBKDF2 con una sal distinta por usuario.
async function cifrar(contrasena: string, sal: string): Promise<string> {
  const texto = new TextEncoder();
  const clave = await crypto.subtle.importKey('raw', texto.encode(contrasena), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: texto.encode(sal), iterations: 100000 },
    clave,
    256,
  );
  return aHex(new Uint8Array(bits));
}

function aHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
