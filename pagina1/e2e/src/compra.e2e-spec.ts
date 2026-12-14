import { expect, test } from './app.po';

test.describe('Carrito y compra', () => {
  test.beforeEach(async ({ app }) => {
    await app.registrarse('cliente1', 'prueba123');
    await app.estaEn('listacomidas');
  });

  test('compra completa: menú, carrito, dirección por GPS y agradecimiento', async ({ app, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -33.4378, longitude: -70.6506 });

    // Agrega dos paellas al carrito
    await expect(app.pantalla('listacomidas').locator('ion-item')).toHaveCount(7);
    await app.abrirComida('Paella');
    await app.boton('comida', 'Agregar al carrito').click();
    await expect(app.pantalla('comida').locator('ion-badge')).toHaveText('1');
    await app.boton('comida', 'Agregar al carrito').click();
    await expect(app.pantalla('comida').locator('ion-badge')).toHaveText('2');

    await app.boton('comida', 'Ver carrito').click();
    await app.estaEn('carrito');
    await expect(app.pantalla('carrito').locator('ion-footer')).toContainText('$15.800');
    await app.boton('carrito', 'Continuar').click();

    // Sin dirección no se puede confirmar
    await app.estaEn('compra');
    await expect(app.boton('compra', 'Confirmar su compra')).toBeDisabled();
    await app.boton('compra', 'Dirección').click();

    // La dirección se obtiene con el GPS
    await app.estaEn('gps');
    await app.boton('gps', 'Usar mi ubicación').click();
    await expect(app.pantalla('gps').locator('ion-input input')).toHaveValue('Calle Falsa 123, Santiago');
    await expect(app.pantalla('gps').locator('iframe')).toHaveAttribute('src', /marker=-33\.4378,-70\.6506/);
    await app.boton('gps', 'Guardar dirección').click();

    await app.estaEn('compra');
    await expect(app.pantalla('compra')).toContainText('Calle Falsa 123, Santiago');
    await app.boton('compra', 'Confirmar su compra').click();

    await app.estaEn('gracias');
    await expect(app.pantalla('gracias')).toContainText('¡Gracias por su compra!');

    // El pedido quedó guardado y el carrito vacío
    expect(await app.consultar('SELECT direccion, total FROM pedido')).toEqual([
      { direccion: 'Calle Falsa 123, Santiago', total: 15800 },
    ]);
    expect(await app.consultar('SELECT comida_id, cantidad, precio FROM detalle_pedido')).toEqual([
      { comida_id: 3, cantidad: 2, precio: 7900 },
    ]);
    expect(await app.consultar('SELECT * FROM carrito')).toEqual([]);
    // La dirección queda en el perfil para la próxima compra
    expect(await app.consultar('SELECT direccion FROM usuario')).toEqual([{ direccion: 'Calle Falsa 123, Santiago' }]);

    await app.boton('gracias', 'Volver').click();
    await app.estaEn('listacomidas');
    await expect(app.pantalla('listacomidas').locator('ion-badge')).toHaveCount(0);
  });

  test('Comprar va directo a confirmar y acepta una dirección escrita a mano', async ({ app }) => {
    await app.abrirComida('Pizza');
    await app.boton('comida', 'Comprar').click();
    await app.estaEn('compra');
    await expect(app.pantalla('compra')).toContainText('1 × Pizza');

    await app.boton('compra', 'Dirección').click();
    await app.estaEn('gps');
    await expect(app.boton('gps', 'Guardar dirección')).toBeDisabled();
    await app.pantalla('gps').locator('ion-input input').fill('Los Olmos 45');
    await app.boton('gps', 'Guardar dirección').click();

    await app.estaEn('compra');
    await app.boton('compra', 'Confirmar su compra').click();
    await app.estaEn('gracias');
    await expect(app.pantalla('gracias')).toContainText('Los Olmos 45');
  });

  test('cambia las cantidades del carrito hasta dejarlo vacío', async ({ app }) => {
    await app.abrirComida('Sopa');
    await app.boton('comida', 'Agregar al carrito').click();
    await expect(app.pantalla('comida').locator('ion-badge')).toHaveText('1');
    await app.boton('comida', 'Ver carrito').click();
    await app.estaEn('carrito');

    await app.boton('carrito', 'Agregar un Sopa').click();
    await expect(app.pantalla('carrito').locator('ion-footer')).toContainText('$7.000');
    await app.boton('carrito', 'Quitar un Sopa').click();
    await expect(app.pantalla('carrito').locator('ion-footer')).toContainText('$3.500');
    await app.boton('carrito', 'Quitar un Sopa').click();

    await expect(app.pantalla('carrito')).toContainText('Tu carrito está vacío.');
    await expect(app.boton('carrito', 'Continuar')).toHaveCount(0);
  });

  test('conserva el carrito al cerrar y volver a abrir la app', async ({ app }) => {
    await app.abrirComida('Hamburguesa');
    await app.boton('comida', 'Agregar al carrito').click();
    await expect(app.pantalla('comida').locator('ion-badge')).toHaveText('1');

    await app.page.goto('/');
    await app.estaEn('login');
    await app.iniciarSesion('cliente1', 'prueba123');
    await app.estaEn('listacomidas');
    await expect(app.pantalla('listacomidas').locator('ion-badge')).toHaveText('1');
  });

  test('avisa si el cliente no da permiso de ubicación', async ({ app, context }) => {
    await context.clearPermissions();
    await app.abrirComida('Ensalada');
    await app.boton('comida', 'Comprar').click();
    await app.estaEn('compra');
    await app.boton('compra', 'Dirección').click();
    await app.estaEn('gps');

    await app.boton('gps', 'Usar mi ubicación').click();
    await expect(app.pantalla('gps').getByRole('status')).toContainText('No se pudo obtener tu ubicación.', {
      timeout: 20_000,
    });
  });
});
