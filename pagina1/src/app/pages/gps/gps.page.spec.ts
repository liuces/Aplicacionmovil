import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { ServicioBD } from '../../services/servicio-bd';
import { boton, configurar, crear, texto } from '../../testing/pagina';
import { GpsPageModule } from './gps.module';
import { GpsPage } from './gps.page';

describe('GpsPage', () => {
  let component: GpsPage;
  let fixture: ComponentFixture<GpsPage>;
  let bd: ServicioBD;
  let nav: NavController;
  const getCurrentPosition = vi.fn();
  const fetchSimulado = vi.fn();

  beforeEach(async () => {
    // Ni el GPS ni internet se usan de verdad en las pruebas
    getCurrentPosition.mockReset().mockImplementation((ok) => ok({ coords: { latitude: -33.4378, longitude: -70.6506 } }));
    fetchSimulado.mockReset().mockResolvedValue({
      ok: true,
      json: async () => ({ address: { road: 'Calle Falsa', house_number: '123', city: 'Santiago' } }),
    });
    vi.stubGlobal('fetch', fetchSimulado);
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    configurar(GpsPageModule);
    bd = TestBed.inject(ServicioBD);
    nav = TestBed.inject(NavController);
    bd.usuario.set({ id: 1, nombre: 'cliente1', direccion: 'Av. Ejemplo 123' });
    vi.spyOn(bd, 'guardarDireccion').mockResolvedValue();
    vi.spyOn(nav, 'navigateBack').mockResolvedValue(true);
    fixture = await crear(GpsPage);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'geolocation');
  });

  const mapa = () => fixture.nativeElement.querySelector('iframe').src as string;

  it('muestra el mapa y la dirección que ya tenía el cliente', () => {
    expect(component).toBeTruthy();
    expect(mapa()).toContain('https://www.openstreetmap.org/');
    expect(mapa()).not.toContain('marker');
    expect(component.direccion()).toBe('Av. Ejemplo 123');
  });

  it('marca la ubicación del GPS y completa la dirección', async () => {
    boton(fixture, 'Usar mi ubicación').click();
    await vi.waitFor(() => expect(component.buscando()).toBe(false));
    await fixture.whenStable();

    expect(mapa()).toContain('marker=-33.4378,-70.6506');
    expect(component.direccion()).toBe('Calle Falsa 123, Santiago');
  });

  it('avisa si no hay permiso de ubicación y conserva la dirección', async () => {
    getCurrentPosition.mockImplementation((_ok, error) => error(new Error('denegado')));
    await component.usarMiUbicacion();
    await fixture.whenStable();

    expect(texto(fixture)).toContain('No se pudo obtener tu ubicación.');
    expect(component.direccion()).toBe('Av. Ejemplo 123');
    expect(component.buscando()).toBe(false);
  });

  it('pide escribir la calle si no se puede buscar por internet', async () => {
    fetchSimulado.mockRejectedValue(new Error('sin internet'));
    await component.usarMiUbicacion();
    await fixture.whenStable();

    expect(mapa()).toContain('marker=');
    expect(component.mensaje()).toContain('Escríbela arriba');
  });

  it('guarda la dirección sin espacios sobrantes y vuelve a la compra', async () => {
    component.direccion.set('  Los Olmos 45  ');
    await fixture.whenStable();
    boton(fixture, 'Guardar dirección').click();
    await fixture.whenStable();

    expect(bd.guardarDireccion).toHaveBeenCalledWith('Los Olmos 45');
    expect(nav.navigateBack).toHaveBeenCalledWith('/compra');
  });

  it('no deja guardar una dirección vacía', async () => {
    component.direccion.set('   ');
    await fixture.whenStable();
    expect(boton(fixture, 'Guardar dirección').disabled).toBe(true);
  });

  it('avisa si no se pudo guardar la dirección', async () => {
    vi.mocked(bd.guardarDireccion).mockRejectedValue(new Error('fallo'));
    await component.guardar();

    expect(component.mensaje()).toContain('No se pudo guardar la dirección');
    expect(nav.navigateBack).not.toHaveBeenCalled();
  });
});
