import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { MENU } from '../../services/datos-iniciales';
import { ServicioBD } from '../../services/servicio-bd';
import { boton, configurar, crear, enlaces, texto } from '../../testing/pagina';
import { ListacomidasPageModule } from './listacomidas.module';
import { ListacomidasPage } from './listacomidas.page';

describe('ListacomidasPage', () => {
  let bd: ServicioBD;

  beforeEach(() => {
    configurar(ListacomidasPageModule);
    bd = TestBed.inject(ServicioBD);
    vi.spyOn(bd, 'obtenerComidas').mockResolvedValue(MENU);
  });

  it('muestra todas las comidas con su precio', async () => {
    const fixture = await crear(ListacomidasPage);

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('ion-item').length).toBe(MENU.length);
    expect(texto(fixture)).toContain(MENU[0].nombre);
    expect(texto(fixture)).toMatch(/\$\s?2[.,]500/);
  });

  it('enlaza cada comida con su detalle y el carrito', async () => {
    const rutas = enlaces(await crear(ListacomidasPage));

    expect(rutas).toContain('/carrito');
    MENU.forEach((comida) => expect(rutas).toContain(`/comida/${comida.id}`));
  });

  it('muestra en el carrito la cantidad de productos', async () => {
    const fixture = await crear(ListacomidasPage);
    expect(fixture.nativeElement.querySelector('ion-badge')).toBeNull();

    bd.carrito.set([{ ...MENU[0], cantidad: 3 }]);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('ion-badge').textContent).toBe('3');
  });

  it('permite reintentar si falla la carga', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(bd.obtenerComidas).mockRejectedValueOnce(new Error('fallo'));
    const fixture = await crear(ListacomidasPage);
    expect(texto(fixture)).toContain('No se pudo cargar el menú.');

    boton(fixture, 'Reintentar').click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('ion-item').length).toBe(MENU.length);
  });

  it('cierra la sesión y vuelve al login', async () => {
    const nav = vi.spyOn(TestBed.inject(NavController), 'navigateRoot').mockResolvedValue(true);
    bd.usuario.set({ id: 1, nombre: 'cliente1', direccion: '' });
    const fixture = await crear(ListacomidasPage);

    boton(fixture, 'Cerrar sesión').click();
    await fixture.whenStable();

    expect(nav).toHaveBeenCalledWith('/login');
    expect(bd.usuario()).toBeNull();
  });
});
