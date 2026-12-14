import { Component, inject, signal } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-carrito',
  templateUrl: './carrito.page.html',
  styleUrls: ['./carrito.page.scss'],
  standalone: false,
})
export class CarritoPage {
  bd = inject(ServicioBD);
  private toast = inject(ToastController);

  ocupado = signal(false);

  cambiar(comidaId: number, cambio: number) {
    return this.ejecutar(() => this.bd.cambiarCantidad(comidaId, cambio));
  }

  quitar(comidaId: number) {
    return this.ejecutar(() => this.bd.quitarDelCarrito(comidaId));
  }

  private async ejecutar(accion: () => Promise<void>) {
    if (this.ocupado()) {
      return;
    }
    this.ocupado.set(true);
    try {
      await accion();
    } catch (e) {
      console.error(e);
      const aviso = await this.toast.create({ message: 'No se pudo actualizar el carrito', duration: 1500 });
      await aviso.present();
    } finally {
      this.ocupado.set(false);
    }
  }
}
