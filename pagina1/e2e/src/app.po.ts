import { Locator, Page, expect, test as base } from '@playwright/test';
import { scriptSqlite } from './sqlite-navegador';

/** Acciones que hace un cliente en la app (patrón Page Object). */
export class DuocEats {
  constructor(readonly page: Page) {}

  /** Una página de la app, por ejemplo pantalla('login'). */
  pantalla(nombre: string): Locator {
    return this.page.locator(`app-${nombre}`);
  }

  /** Busca un botón. Ionic convierte en enlaces los que tienen routerLink, así que acepta ambos. */
  boton(pantalla: string, nombre: string): Locator {
    const opciones = { name: nombre, exact: true };
    const pagina = this.pantalla(pantalla);
    return pagina.getByRole('button', opciones).or(pagina.getByRole('link', opciones));
  }

  /** Espera a que la página sea la actual y termine la animación de entrada. */
  async estaEn(pantalla: string) {
    await expect(this.page).toHaveURL(new RegExp(`/${pantalla}(/\\d+)?$`));
    await expect(this.pantalla(pantalla)).toBeVisible();
    await expect(this.page.locator('ion-router-outlet > .ion-page:not(.ion-page-hidden)')).toHaveCount(1);
  }

  async escribir(pantalla: string, campo: string, valor: string) {
    await this.pantalla(pantalla).locator(`ion-input[name=${campo}] input`).fill(valor);
  }

  async iniciarSesion(usuario: string, contrasena: string) {
    await this.escribir('login', 'usuario', usuario);
    await this.escribir('login', 'contrasena', contrasena);
    await this.boton('login', 'Iniciar sesión').click();
  }

  async registrarse(usuario: string, contrasena: string, confirmacion = contrasena) {
    await this.boton('login', 'Registrarse').click();
    await this.estaEn('registro');
    await this.escribir('registro', 'usuario', usuario);
    await this.escribir('registro', 'contrasena', contrasena);
    await this.escribir('registro', 'confirmacion', confirmacion);
    await this.boton('registro', 'Registrarse').click();
  }

  async abrirComida(nombre: string) {
    await this.pantalla('listacomidas').locator('ion-item', { hasText: nombre }).click();
    await this.estaEn('comida');
    await expect(this.pantalla('comida').getByRole('heading', { name: nombre })).toBeVisible();
  }

  /** Consulta la base de datos de la app para comprobar lo que quedó guardado. */
  consultar(sql: string): Promise<Record<string, unknown>[]> {
    return this.page.evaluate((q) => (window as any).e2eConsultar(q), sql);
  }
}

/** Los servicios de internet se simulan para que las pruebas no dependan de la conexión. */
export async function simularInternet(page: Page) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (ruta) => ruta.abort());
  await page.route('https://www.openstreetmap.org/**', (ruta) =>
    ruta.fulfill({ contentType: 'text/html', body: '<p>Mapa de prueba</p>' }),
  );
  await page.route('https://nominatim.openstreetmap.org/**', (ruta) =>
    ruta.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: { address: { road: 'Calle Falsa', house_number: '123', city: 'Santiago' } },
    }),
  );
}

/** Cada prueba empieza con la app recién instalada: base de datos vacía y en el login. */
export const test = base.extend<{ app: DuocEats }>({
  app: async ({ page }, use) => {
    await page.addInitScript({ content: scriptSqlite });
    await simularInternet(page);

    const app = new DuocEats(page);
    await page.goto('/');
    await app.estaEn('login');
    await use(app);
  },
});

export { expect };
