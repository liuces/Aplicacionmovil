import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { MENU } from '../../services/datos-iniciales';
import { ServicioBD } from '../../services/servicio-bd';
import { boton, configurar, crear, enlaces, texto } from '../../testing/pagina';
import { CompraPageModule } from './compra.module';
import { CompraPage } from './compra.page';

describe('CompraPage', () => {
  let fixture: ComponentFixture<CompraPage>;
  let bd: ServicioBD;
  let nav: NavController;

  beforeEach(async () => {
    configurar(CompraPageModule);
    bd = TestBed.inject(ServicioBD);
    nav = TestBed.inject(NavController);
    vi.spyOn(bd, 'confirmarCompra').mockResolvedValue();
    vi.spyOn(nav, 'navigateRoot').mockResolvedValue(true);
    bd.usuario.set({ id: 1, nombre: 'cliente1', direccion: 'Av. Ejemplo 123' });
    bd.carrito.set([{ ...MENU[0], precio: 2500, cantidad: 2 }]);
    fixture = await crear(CompraPage);
  });

  it('muestra el resumen, el total y la dirección', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(texto(fixture)).toContain('2 × Hot dog');
    expect(texto(fixture)).toMatch(/Total\s?\$\s?5[.,]000/);
    expect(texto(fixture)).toContain('Av. Ejemplo 123');
    expect(enlaces(fixture)).toContain('/gps');
  });

  it('no deja confirmar sin dirección', async () => {
    bd.usuario.set({ id: 1, nombre: 'cliente1', direccion: '' });
    await fixture.whenStable();

    expect(boton(fixture, 'Confirmar su compra').disabled).toBe(true);
    expect(texto(fixture)).toContain('Indica tu dirección para continuar');
  });

  it('no deja confirmar con el carrito vacío', async () => {
    bd.carrito.set([]);
    await fixture.whenStable();
    expect(boton(fixture, 'Confirmar su compra').disabled).toBe(true);
  });

  it('guarda el pedido y va al agradecimiento', async () => {
    expect(boton(fixture, 'Confirmar su compra').disabled).toBe(false);
    boton(fixture, 'Confirmar su compra').click();
    await fixture.whenStable();

    expect(bd.confirmarCompra).toHaveBeenCalledOnce();
    expect(nav.navigateRoot).toHaveBeenCalledWith('/gracias');
  });

  it('no guarda dos pedidos si se confirma dos veces seguidas', async () => {
    await Promise.all([fixture.componentInstance.confirmar(), fixture.componentInstance.confirmar()]);
    expect(bd.confirmarCompra).toHaveBeenCalledOnce();
  });

  it('muestra un error y no navega si falla el pedido', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(bd.confirmarCompra).mockRejectedValue(new Error('fallo'));
    await fixture.componentInstance.confirmar();
    await fixture.whenStable();

    expect(texto(fixture)).toContain('No se pudo guardar el pedido.');
    expect(nav.navigateRoot).not.toHaveBeenCalled();
  });
});
