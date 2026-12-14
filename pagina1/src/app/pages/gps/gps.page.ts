import { Component, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NavController } from '@ionic/angular/lazy';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-gps',
  templateUrl: './gps.page.html',
  styleUrls: ['./gps.page.scss'],
  standalone: false,
})
export class GpsPage {
  private bd = inject(ServicioBD);
  private nav = inject(NavController);
  private sanitizer = inject(DomSanitizer);

  direccion = signal(this.bd.usuario()?.direccion ?? '');
  mensaje = signal('');
  buscando = signal(false);
  // Mientras no haya GPS se muestra el centro de Santiago, sin marcador
  mapa = signal(this.crearMapa(-33.4489, -70.6693, false));

  async usarMiUbicacion() {
    this.buscando.set(true);
    this.mensaje.set('');
    try {
      const { coords } = await new Promise<GeolocationPosition>((ok, error) =>
        navigator.geolocation.getCurrentPosition(ok, error, { enableHighAccuracy: true, timeout: 15000 }),
      );
      this.mapa.set(this.crearMapa(coords.latitude, coords.longitude, true));
      await this.buscarDireccion(coords.latitude, coords.longitude);
    } catch (e) {
      console.error(e);
      this.mensaje.set('No se pudo obtener tu ubicación. Revisa el permiso y el GPS, o escribe tu dirección.');
    } finally {
      this.buscando.set(false);
    }
  }

  async guardar() {
    try {
      await this.bd.guardarDireccion(this.direccion().trim());
      await this.nav.navigateBack('/compra');
    } catch (e) {
      console.error(e);
      this.mensaje.set('No se pudo guardar la dirección. Inténtalo de nuevo.');
    }
  }

  /** Convierte las coordenadas en una dirección con el servicio gratuito de OpenStreetMap. */
  private async buscarDireccion(lat: number, lon: number) {
    try {
      const respuesta = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=es&lat=${lat}&lon=${lon}`,
        { signal: AbortSignal.timeout(10000) },
      );
      if (!respuesta.ok) {
        throw new Error(`Nominatim respondió ${respuesta.status}`);
      }
      const { address = {}, display_name } = await respuesta.json();
      const calle = [address.road, address.house_number].filter(Boolean).join(' ');
      const comuna = address.city ?? address.town ?? address.suburb ?? address.village;
      const direccion = calle ? [calle, comuna].filter(Boolean).join(', ') : display_name;
      if (!direccion) {
        throw new Error('Nominatim no encontró una dirección');
      }
      this.direccion.set(direccion);
      this.mensaje.set('Revisa que la dirección sea correcta.');
    } catch (e) {
      console.error(e);
      this.mensaje.set('Encontramos tu ubicación, pero no el nombre de la calle. Escríbela arriba.');
    }
  }

  // La URL es segura: solo se insertan números en una dirección fija de OpenStreetMap
  private crearMapa(lat: number, lon: number, marcador: boolean): SafeResourceUrl {
    const d = 0.003;
    const url =
      `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d},${lat - d},${lon + d},${lat + d}&layer=mapnik` +
      (marcador ? `&marker=${lat},${lon}` : '');
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
