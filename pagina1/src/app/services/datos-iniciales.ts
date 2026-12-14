import { Comida } from '../models/modelos';

// Sentencias que crean las tablas la primera vez que se abre la app.
export const TABLAS = [
  `CREATE TABLE IF NOT EXISTS usuario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE COLLATE NOCASE,
    clave TEXT NOT NULL,
    sal TEXT NOT NULL,
    direccion TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS comida (
    id INTEGER PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    precio INTEGER NOT NULL,
    imagen TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS carrito (
    usuario_id INTEGER NOT NULL,
    comida_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    PRIMARY KEY (usuario_id, comida_id)
  )`,
  `CREATE TABLE IF NOT EXISTS pedido (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    direccion TEXT NOT NULL,
    total INTEGER NOT NULL,
    fecha TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS detalle_pedido (
    pedido_id INTEGER NOT NULL,
    comida_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio INTEGER NOT NULL,
    PRIMARY KEY (pedido_id, comida_id)
  )`,
];

// Menú ficticio. Para usar fotos, guárdalas en src/assets/comidas y cambia "imagen".
export const MENU: Comida[] = [
  { id: 1, nombre: 'Hot dog', descripcion: 'Completo italiano con palta, tomate y mayonesa.', precio: 2500, imagen: 'assets/comidas/hotdog.svg' },
  { id: 2, nombre: 'Sopa', descripcion: 'Sopa casera de pollo con verduras y fideos.', precio: 3500, imagen: 'assets/comidas/sopa.svg' },
  { id: 3, nombre: 'Paella', descripcion: 'Arroz con mariscos, pollo y azafrán.', precio: 7900, imagen: 'assets/comidas/paella.svg' },
  { id: 4, nombre: 'Hamburguesa', descripcion: 'Hamburguesa de vacuno con queso, lechuga y tomate.', precio: 5500, imagen: 'assets/comidas/hamburguesa.svg' },
  { id: 5, nombre: 'Pizza', descripcion: 'Pizza individual de pepperoni y queso mozzarella.', precio: 6500, imagen: 'assets/comidas/pizza.svg' },
  { id: 6, nombre: 'Ensalada', descripcion: 'Mezcla de hojas verdes, tomate y pepino.', precio: 3900, imagen: 'assets/comidas/ensalada.svg' },
  { id: 7, nombre: 'Papas fritas', descripcion: 'Porción grande de papas fritas crujientes.', precio: 2000, imagen: 'assets/comidas/papas.svg' },
];
