import { Component, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular/lazy';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-compra',
  templateUrl: './compra.page.html',
  styleUrls: ['./compra.page.scss'],
  standalone: false,
})
export class CompraPage {
  bd = inject(ServicioBD);
  private nav = inject(NavController);

  ocupado = signal(false);
  error = signal('');

  /** No hay pago real: se guarda el pedido y se muestra el agradecimiento. */
  async confirmar() {
    if (this.ocupado()) {
      return;
    }
    this.ocupado.set(true);
    this.error.set('');
    try {
      await this.bd.confirmarCompra();
      await this.nav.navigateRoot('/gracias');
    } catch (e) {
      console.error(e);
      this.error.set('No se pudo guardar el pedido. Inténtalo de nuevo.');
    } finally {
      this.ocupado.set(false);
    }
  }
}
