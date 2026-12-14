import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { ServicioBD } from '../../services/servicio-bd';
import { configurar, crear, texto } from '../../testing/pagina';
import { RegistroPageModule } from './registro.module';
import { RegistroPage } from './registro.page';

describe('RegistroPage', () => {
  let component: RegistroPage;
  let fixture: ComponentFixture<RegistroPage>;
  let bd: ServicioBD;
  let nav: NavController;

  function llenar(usuario: string, contrasena: string, confirmacion: string) {
    component.usuario.set(usuario);
    component.contrasena.set(contrasena);
    component.confirmacion.set(confirmacion);
  }

  beforeEach(async () => {
    configurar(RegistroPageModule);
    bd = TestBed.inject(ServicioBD);
    nav = TestBed.inject(NavController);
    vi.spyOn(bd, 'disponible', 'get').mockReturnValue(true);
    vi.spyOn(bd, 'registrar').mockResolvedValue(true);
    vi.spyOn(nav, 'navigateRoot').mockResolvedValue(true);
    fixture = await crear(RegistroPage);
    component = fixture.componentInstance;
  });

  it('se crea y muestra los tres campos', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('ion-input').length).toBe(3);
  });

  it.each([
    ['un usuario muy corto', 'ab', '1234', '1234', 'al menos 3 caracteres'],
    ['una contraseña muy corta', 'cliente1', '123', '123', 'al menos 4 caracteres'],
    ['contraseñas distintas', 'cliente1', '1234', '4321', 'no coinciden'],
  ])('rechaza %s', async (_caso, usuario, contrasena, confirmacion, mensaje) => {
    llenar(usuario, contrasena, confirmacion);
    await component.registrar();
    await fixture.whenStable();

    expect(texto(fixture)).toContain(mensaje);
    expect(bd.registrar).not.toHaveBeenCalled();
  });

  it('crea la cuenta y entra al menú al enviar el formulario', async () => {
    llenar(' cliente1 ', '1234', '1234');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(bd.registrar).toHaveBeenCalledWith('cliente1', '1234');
    expect(nav.navigateRoot).toHaveBeenCalledWith('/listacomidas');
  });

  it('avisa si el usuario ya existe', async () => {
    vi.mocked(bd.registrar).mockResolvedValue(false);
    llenar('cliente1', '1234', '1234');
    await component.registrar();

    expect(component.error()).toContain('ya existe');
    expect(nav.navigateRoot).not.toHaveBeenCalled();
  });

  it('avisa si no se pudo guardar la cuenta', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(bd.registrar).mockRejectedValue(new Error('fallo'));
    llenar('cliente1', '1234', '1234');
    await component.registrar();

    expect(component.error()).toContain('No se pudo crear la cuenta');
    expect(component.cargando()).toBe(false);
  });
});
