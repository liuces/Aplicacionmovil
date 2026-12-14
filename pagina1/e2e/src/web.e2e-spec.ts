import { test } from '@playwright/test';
import { DuocEats, expect, simularInternet } from './app.po';

/*
 * Versión web móvil: aquí no se simula el plugin de Android. La app usa su propio SQLite
 * para navegador (sqlite-web.ts), igual que cuando un cliente la abre en Chrome o Safari.
 */
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

test.describe('Web móvil', () => {
  test('compra completa y conserva los datos al recargar', async ({ page }) => {
    await simularInternet(page);
    const app = new DuocEats(page);
    await page.goto('/');
    await app.registrarse('cliente1', 'clave1234');
    await app.estaEn('listacomidas');
    await app.abrirComida('Pizza');
    await app.boton('comida', 'Agregar al carrito').click();
    await expect(app.pantalla('comida').locator('ion-badge')).toHaveText('1');

    // Los datos siguen ahí después de recargar la página
    await page.goto('/');
    await app.iniciarSesion('cliente1', 'clave1234');
    await app.estaEn('listacomidas');
    await page.locator('app-listacomidas ion-badge').click();
    await app.estaEn('carrito');
    await expect(app.pantalla('carrito')).toContainText('Total: $6.500');

    await app.boton('carrito', 'Continuar').click();
    await app.estaEn('compra');
    await app.boton('compra', 'Dirección').click();
    await app.estaEn('gps');
    await app.pantalla('gps').locator('ion-input input').fill('Av. Ejemplo 123');
    await app.boton('gps', 'Guardar dirección').click();
    await app.estaEn('compra');
    await app.boton('compra', 'Confirmar su compra').click();
    await app.estaEn('gracias');
    await expect(app.pantalla('gracias')).toContainText('Av. Ejemplo 123');
  });

  test('usa el diseño de Android en Android y el de Apple en iPhone', async ({ page, browser, baseURL }) => {
    await simularInternet(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('mode', 'md');

    const iphone = await browser.newPage({ baseURL, userAgent: IPHONE, isMobile: true, hasTouch: true });
    await simularInternet(iphone);
    await iphone.goto('/');
    await expect(iphone.locator('html')).toHaveAttribute('mode', 'ios');
    await iphone.close();
  });

  test('se puede instalar desde el navegador', async ({ page, request }) => {
    await simularInternet(page);
    await page.goto('/');
    const ruta = await page.locator('link[rel=manifest]').getAttribute('href');
    const manifiesto = await (await request.get(`/${ruta}`)).json();
    expect(manifiesto).toMatchObject({ name: 'Duoc Eats', display: 'standalone' });
    for (const icono of manifiesto.icons) {
      expect((await request.get(`/${icono.src}`)).headers()['content-type']).toBe('image/png');
    }
  });
});
