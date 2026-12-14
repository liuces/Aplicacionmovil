import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController, ToastController } from '@ionic/angular/lazy';
import { Comida } from '../../models/modelos';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-comida',
  templateUrl: './comida.page.html',
  styleUrls: ['./comida.page.scss'],
  standalone: false,
})
export class ComidaPage implements OnInit {
  bd = inject(ServicioBD);
  private ruta = inject(ActivatedRoute);
  private nav = inject(NavController);
  private toast = inject(ToastController);

  comida = signal<Comida | undefined>(undefined);
  noEncontrada = signal(false);
  ocupado = signal(false);

  async ngOnInit() {
    try {
      this.comida.set(await this.bd.obtenerComida(Number(this.ruta.snapshot.paramMap.get('id'))));
    } catch (e) {
      console.error(e);
    }
    this.noEncontrada.set(!this.comida());
  }

  async agregar() {
    if (await this.guardarEnCarrito()) {
      await this.avisar(`${this.comida()?.nombre} se agregó al carrito`);
    }
  }

  /** Agrega la comida y va directo a confirmar la compra. */
  async comprar() {
    if (await this.guardarEnCarrito()) {
      await this.nav.navigateForward('/compra');
    }
  }

  private async guardarEnCarrito(): Promise<boolean> {
    const comida = this.comida();
    if (!comida || this.ocupado()) {
      return false;
    }
    this.ocupado.set(true);
    try {
      await this.bd.cambiarCantidad(comida.id, 1);
      return true;
    } catch (e) {
      console.error(e);
      await this.avisar('No se pudo agregar al carrito');
      return false;
    } finally {
      this.ocupado.set(false);
    }
  }

  private async avisar(message: string) {
    const aviso = await this.toast.create({ message, duration: 1500, position: 'bottom' });
    await aviso.present();
  }
}
