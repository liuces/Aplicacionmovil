import { TestBed } from '@angular/core/testing';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { IonicModule } from '@ionic/angular/lazy';
import { MENU } from './datos-iniciales';
import { ServicioBD } from './servicio-bd';

describe('ServicioBD', () => {
  let service: ServicioBD;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [IonicModule.forRoot()], providers: [SQLite] });
    service = TestBed.inject(ServicioBD);
  });

  it('calcula el total y la cantidad del carrito', () => {
    service.carrito.set([
      { ...MENU[0], precio: 1000, cantidad: 2 },
      { ...MENU[1], precio: 500, cantidad: 1 },
    ]);
    expect(service.total()).toBe(2500);
    expect(service.cantidad()).toBe(3);
  });

  it('rechaza un usuario que no existe', async () => {
    expect(await service.iniciarSesion('nadie', '1234')).toBe(false);
    expect(service.usuario()).toBeNull();
  });

  it('no permite comprar sin dirección', async () => {
    service.usuario.set({ id: 1, nombre: 'ana', direccion: '' });
    service.carrito.set([{ ...MENU[0], cantidad: 1 }]);
    await expect(service.confirmarCompra()).rejects.toThrow();
  });
});
