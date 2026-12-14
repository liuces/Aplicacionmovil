import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { NavController, ToastController } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { MENU } from '../../services/datos-iniciales';
import { ServicioBD } from '../../services/servicio-bd';
import { boton, configurar, crear, texto } from '../../testing/pagina';
import { ComidaPageModule } from './comida.module';
import { ComidaPage } from './comida.page';

describe('ComidaPage', () => {
  const paella = MENU[2];
  const present = vi.fn();
  let bd: ServicioBD;
  let nav: NavController;
  let toast: ToastController;

  beforeEach(() => {
    configurar(ComidaPageModule);
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: { snapshot: { paramMap: convertToParamMap({ id: String(paella.id) }) } },
    });
    bd = TestBed.inject(ServicioBD);
    nav = TestBed.inject(NavController);
    toast = TestBed.inject(ToastController);
    present.mockClear();
    vi.spyOn(bd, 'obtenerComida').mockResolvedValue(paella);
    vi.spyOn(bd, 'cambiarCantidad').mockResolvedValue();
    vi.spyOn(nav, 'navigateForward').mockResolvedValue(true);
    vi.spyOn(toast, 'create').mockResolvedValue({ present } as unknown as HTMLIonToastElement);
  });

  it('muestra la comida indicada en la ruta', async () => {
    const fixture = await crear(ComidaPage);

    expect(fixture.componentInstance).toBeTruthy();
    expect(bd.obtenerComida).toHaveBeenCalledWith(paella.id);
    expect(texto(fixture)).toContain(paella.nombre);
    expect(texto(fixture)).toContain(paella.descripcion);
  });

  it('avisa si la comida no existe', async () => {
    vi.mocked(bd.obtenerComida).mockResolvedValue(undefined);
    expect(texto(await crear(ComidaPage))).toContain('No encontramos esta comida.');
  });

  it('agrega una unidad al carrito y muestra un aviso', async () => {
    const fixture = await crear(ComidaPage);
    boton(fixture, 'Agregar al carrito').click();
    await vi.waitFor(() => expect(present).toHaveBeenCalled());

    expect(bd.cambiarCantidad).toHaveBeenCalledExactlyOnceWith(paella.id, 1);
    expect(toast.create).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Paella se agregó al carrito' }),
    );
    expect(nav.navigateForward).not.toHaveBeenCalled();
  });

  it('con Comprar agrega la comida y va a confirmar la compra', async () => {
    const fixture = await crear(ComidaPage);
    boton(fixture, 'Comprar').click();
    await vi.waitFor(() => expect(nav.navigateForward).toHaveBeenCalledWith('/compra'));

    expect(bd.cambiarCantidad).toHaveBeenCalledExactlyOnceWith(paella.id, 1);
  });

  it('no avanza a la compra si no se pudo guardar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(bd.cambiarCantidad).mockRejectedValue(new Error('fallo'));
    const fixture = await crear(ComidaPage);
    await fixture.componentInstance.comprar();

    expect(nav.navigateForward).not.toHaveBeenCalled();
    expect(toast.create).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'No se pudo agregar al carrito' }),
    );
    expect(fixture.componentInstance.ocupado()).toBe(false);
  });
});
