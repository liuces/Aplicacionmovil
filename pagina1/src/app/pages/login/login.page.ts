import { Component, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular/lazy';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  private bd = inject(ServicioBD);
  private nav = inject(NavController);

  usuario = signal('');
  contrasena = signal('');
  error = signal('');
  cargando = signal(false);

  async iniciarSesion() {
    if (this.cargando()) {
      return;
    }
    if (!this.usuario().trim() || !this.contrasena()) {
      this.error.set('Escribe tu usuario y contraseña.');
      return;
    }
    if (!this.bd.disponible) {
      this.error.set('SQLite solo funciona en la app Android. Ábrela en el emulador o en tu teléfono.');
      return;
    }

    this.error.set('');
    this.cargando.set(true);
    try {
      if (await this.bd.iniciarSesion(this.usuario().trim(), this.contrasena())) {
        await this.nav.navigateRoot('/listacomidas');
      } else {
        this.error.set('Usuario o contraseña incorrectos.');
      }
    } catch (e) {
      console.error(e);
      this.error.set('No se pudo abrir la base de datos. Inténtalo de nuevo.');
    } finally {
      this.cargando.set(false);
    }
  }
}
