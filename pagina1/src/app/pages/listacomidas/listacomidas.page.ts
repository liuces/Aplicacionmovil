import { Component, OnInit, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular/lazy';
import { Comida } from '../../models/modelos';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-listacomidas',
  templateUrl: './listacomidas.page.html',
  styleUrls: ['./listacomidas.page.scss'],
  standalone: false,
})
export class ListacomidasPage implements OnInit {
  bd = inject(ServicioBD);
  private nav = inject(NavController);

  comidas = signal<Comida[]>([]);
  cargando = signal(true);
  error = signal(false);

  ngOnInit() {
    this.cargar();
  }

  async cargar() {
    this.error.set(false);
    this.cargando.set(true);
    try {
      this.comidas.set(await this.bd.obtenerComidas());
    } catch (e) {
      console.error(e);
      this.error.set(true);
    } finally {
      this.cargando.set(false);
    }
  }

  async cerrarSesion() {
    await this.nav.navigateRoot('/login');
    this.bd.cerrarSesion();
  }
}
