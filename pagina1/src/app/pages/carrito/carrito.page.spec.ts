import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastController } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { MENU } from '../../services/datos-iniciales';
import { ServicioBD } from '../../services/servicio-bd';
import { boton, configurar, crear, enlaces, texto } from '../../testing/pagina';
import { CarritoPageModule } from './carrito.module';
import { CarritoPage } from './carrito.page';

describe('CarritoPage', () => {
  let fixture: ComponentFixture<CarritoPage>;
  let bd: ServicioBD;

  beforeEach(async () => {
    configurar(CarritoPageModule);
    bd = TestBed.inject(ServicioBD);
    vi.spyOn(bd, 'cambiarCantidad').mockResolvedValue();
    vi.spyOn(bd, 'quitarDelCarrito').mockResolvedValue();
    bd.carrito.set([{ ...MENU[0], precio: 2500, cantidad: 2 }]);
    fixture = await crear(CarritoPage);
  });

  it('muestra las comidas, el total y el paso a la compra', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(texto(fixture)).toContain(MENU[0].nombre);
    expect(texto(fixture)).toMatch(/Total: \$\s?5[.,]000/);
    expect(enlaces(fixture)).toContain('/compra');
  });

  it('avisa si el carrito está vacío y no deja continuar', async () => {
    bd.carrito.set([]);
    await fixture.whenStable();

    expect(texto(fixture)).toContain('Tu carrito está vacío.');
    expect(enlaces(fixture)).not.toContain('/compra');
  });

  it('suma una unidad con el botón +', () => {
    boton(fixture, 'Agregar un Hot dog').click();
    expect(bd.cambiarCantidad).toHaveBeenCalledExactlyOnceWith(MENU[0].id, 1);
  });

  it('resta una unidad con el botón -', () => {
    boton(fixture, 'Quitar un Hot dog').click();
    expect(bd.cambiarCantidad).toHaveBeenCalledExactlyOnceWith(MENU[0].id, -1);
  });

  it('elimina la comida completa', () => {
    fixture.nativeElement.querySelector('ion-item-option').click();
    expect(bd.quitarDelCarrito).toHaveBeenCalledExactlyOnceWith(MENU[0].id);
  });

  it('avisa si no se pudo actualizar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(bd.cambiarCantidad).mockRejectedValue(new Error('fallo'));
    const present = vi.fn();
    vi.spyOn(TestBed.inject(ToastController), 'create').mockResolvedValue({
      present,
    } as unknown as HTMLIonToastElement);
    await fixture.componentInstance.cambiar(MENU[0].id, 1);

    expect(present).toHaveBeenCalled();
    expect(fixture.componentInstance.ocupado()).toBe(false);
  });
});
