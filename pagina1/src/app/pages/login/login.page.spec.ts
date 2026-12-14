import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { ServicioBD } from '../../services/servicio-bd';
import { configurar, crear, enlaces, texto } from '../../testing/pagina';
import { LoginPageModule } from './login.module';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let bd: ServicioBD;
  let nav: NavController;

  beforeEach(async () => {
    configurar(LoginPageModule);
    bd = TestBed.inject(ServicioBD);
    nav = TestBed.inject(NavController);
    vi.spyOn(bd, 'disponible', 'get').mockReturnValue(true);
    vi.spyOn(bd, 'iniciarSesion').mockResolvedValue(true);
    vi.spyOn(nav, 'navigateRoot').mockResolvedValue(true);
    fixture = await crear(LoginPage);
    component = fixture.componentInstance;
  });

  it('se crea y muestra el formulario', () => {
    expect(component).toBeTruthy();
    expect(texto(fixture)).toContain('Inicio de sesión');
    expect(fixture.nativeElement.querySelector('ion-input[name=contrasena]').type).toBe('password');
  });

  it('tiene un enlace al registro', () => {
    expect(enlaces(fixture)).toContain('/registro');
  });

  it('pide los datos si los campos están vacíos', async () => {
    component.usuario.set('   ');
    await component.iniciarSesion();
    await fixture.whenStable();

    expect(texto(fixture)).toContain('Escribe tu usuario y contraseña.');
    expect(bd.iniciarSesion).not.toHaveBeenCalled();
  });

  it('entra al menú con datos correctos al enviar el formulario', async () => {
    component.usuario.set(' cliente1 ');
    component.contrasena.set('prueba123');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(bd.iniciarSesion).toHaveBeenCalledWith('cliente1', 'prueba123');
    expect(nav.navigateRoot).toHaveBeenCalledWith('/listacomidas');
  });

  it('muestra un error y no navega con datos incorrectos', async () => {
    vi.mocked(bd.iniciarSesion).mockResolvedValue(false);
    component.usuario.set('cliente1');
    component.contrasena.set('mala');
    await component.iniciarSesion();
    await fixture.whenStable();

    expect(texto(fixture)).toContain('Usuario o contraseña incorrectos.');
    expect(nav.navigateRoot).not.toHaveBeenCalled();
  });

  it('avisa y permite reintentar si falla la base de datos', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(bd.iniciarSesion).mockRejectedValue(new Error('fallo'));
    component.usuario.set('cliente1');
    component.contrasena.set('prueba123');
    await component.iniciarSesion();

    expect(component.error()).toContain('No se pudo abrir la base de datos');
    expect(component.cargando()).toBe(false);
  });

  it('avisa que SQLite no está disponible en el navegador', async () => {
    vi.spyOn(bd, 'disponible', 'get').mockReturnValue(false);
    component.usuario.set('cliente1');
    component.contrasena.set('prueba123');
    await component.iniciarSesion();

    expect(component.error()).toContain('solo funciona en la app Android');
    expect(bd.iniciarSesion).not.toHaveBeenCalled();
  });
});
