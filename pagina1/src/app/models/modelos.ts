export interface Usuario {
  id: number;
  nombre: string;
  direccion: string;
}

export interface Comida {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
}

export interface ItemCarrito extends Comida {
  cantidad: number;
}
