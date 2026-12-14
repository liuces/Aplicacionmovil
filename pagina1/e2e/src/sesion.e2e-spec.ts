import { expect, test } from './app.po';

test.describe('Registro e inicio de sesión', () => {
  test('un cliente nuevo se registra, cierra sesión y vuelve a entrar', async ({ app }) => {
    await app.registrarse('cliente1', 'prueba123');
    await app.estaEn('listacomidas');

    await app.boton('listacomidas', 'Cerrar sesión').click();
    await app.estaEn('login');

    await app.iniciarSesion('cliente1', 'prueba123');
    await app.estaEn('listacomidas');
  });

  test('no deja entrar con una contraseña incorrecta', async ({ app }) => {
    await app.registrarse('cliente1', 'prueba123');
    await app.estaEn('listacomidas');
    await app.boton('listacomidas', 'Cerrar sesión').click();
    await app.estaEn('login');

    await app.iniciarSesion('cliente1', 'equivocada');
    await expect(app.pantalla('login').getByRole('alert')).toHaveText('Usuario o contraseña incorrectos.');
    await app.estaEn('login');
  });

  test('no permite repetir un nombre de usuario', async ({ app }) => {
    await app.registrarse('cliente1', 'prueba123');
    await app.estaEn('listacomidas');
    await app.boton('listacomidas', 'Cerrar sesión').click();
    await app.estaEn('login');

    await app.registrarse('CLIENTE1', 'otra1234');
    await expect(app.pantalla('registro').getByRole('alert')).toHaveText('Ese usuario ya existe. Elige otro.');
    expect(await app.consultar('SELECT id FROM usuario')).toHaveLength(1);
  });

  test('no crea la cuenta si las contraseñas no coinciden', async ({ app }) => {
    await app.registrarse('cliente1', 'prueba123', 'distinta');
    await expect(app.pantalla('registro').getByRole('alert')).toHaveText('Las contraseñas no coinciden.');
    await app.estaEn('registro');
  });

  test('no guarda la contraseña como texto legible', async ({ app }) => {
    await app.registrarse('cliente1', 'prueba123');
    await app.estaEn('listacomidas');
    const [usuario] = await app.consultar('SELECT * FROM usuario');
    expect(JSON.stringify(usuario)).not.toContain('prueba123');
  });

  for (const ruta of ['listacomidas', 'comida/1', 'carrito', 'compra', 'gps', 'gracias']) {
    test(`sin iniciar sesión, /${ruta} lleva al login`, async ({ app }) => {
      await app.page.goto(`/${ruta}`);
      await app.estaEn('login');
    });
  }
});
