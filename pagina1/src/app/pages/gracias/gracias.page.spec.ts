import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ServicioBD } from '../../services/servicio-bd';
import { configurar, crear, enlaces, texto } from '../../testing/pagina';
import { GraciasPageModule } from './gracias.module';
import { GraciasPage } from './gracias.page';

describe('GraciasPage', () => {
  let fixture: ComponentFixture<GraciasPage>;

  beforeEach(async () => {
    configurar(GraciasPageModule);
    TestBed.inject(ServicioBD).usuario.set({ id: 1, nombre: 'cliente1', direccion: 'Av. Ejemplo 123' });
    fixture = await crear(GraciasPage);
  });

  it('agradece la compra', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(texto(fixture)).toContain('¡Gracias por su compra!');
  });

  it('indica la dirección de entrega', () => {
    expect(texto(fixture)).toContain('Enviaremos su pedido a Av. Ejemplo 123');
  });

  it('tiene un botón para volver al menú', () => {
    expect(enlaces(fixture)).toEqual(['/listacomidas']);
  });
});
