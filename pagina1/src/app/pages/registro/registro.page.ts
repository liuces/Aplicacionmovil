import { Component, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular/lazy';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: false,
})
export class RegistroPage {
  private bd = inject(ServicioBD);
  private nav = inject(NavController);

  usuario = signal('');
  contrasena = signal('');
  confirmacion = signal('');
  error = signal('');
  cargando = signal(false);

  async registrar() {
    if (this.cargando()) {
      return;
    }
    this.error.set(this.validar());
    if (this.error()) {
      return;
    }

    this.cargando.set(true);
    try {
      if (await this.bd.registrar(this.usuario().trim(), this.contrasena())) {
        await this.nav.navigateRoot('/listacomidas');
      } else {
        this.error.set('Ese usuario ya existe. Elige otro.');
      }
    } catch (e) {
      console.error(e);
      this.error.set('No se pudo crear la cuenta. Inténtalo de nuevo.');
    } finally {
      this.cargando.set(false);
    }
  }

  private validar(): string {
    if (this.usuario().trim().length < 3) {
      return 'El usuario debe tener al menos 3 caracteres.';
    }
    if (this.contrasena().length < 4) {
      return 'La contraseña debe tener al menos 4 caracteres.';
    }
    if (this.contrasena() !== this.confirmacion()) {
      return 'Las contraseñas no coinciden.';
    }
    if (!this.bd.disponible) {
      return 'SQLite solo funciona en la app Android. Ábrela en el emulador o en tu teléfono.';
    }
    return '';
  }
}
