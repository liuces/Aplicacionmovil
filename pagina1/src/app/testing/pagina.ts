import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterLink, provideRouter } from '@angular/router';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { IonicModule } from '@ionic/angular/lazy';

// Utilidades que comparten las pruebas de las páginas.

/** Prepara el módulo de la página con un router vacío y el SQLite simulado de test-setup.ts. */
export function configurar(modulo: Type<unknown>) {
  TestBed.configureTestingModule({
    imports: [IonicModule.forRoot(), modulo],
    providers: [provideRouter([]), SQLite],
  });
}

/** Crea la página y espera a que termine de dibujarse. */
export async function crear<T>(pagina: Type<T>): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(pagina);
  await fixture.whenStable();
  return fixture;
}

/** Texto visible de la página, sin espacios repetidos. */
export function texto(fixture: ComponentFixture<unknown>): string {
  return (fixture.nativeElement.textContent as string).replace(/\s+/g, ' ').trim();
}

/** Busca un botón por su texto o por su aria-label. */
export function boton(fixture: ComponentFixture<unknown>, nombre: string): HTMLIonButtonElement {
  const botones = Array.from<HTMLIonButtonElement>(fixture.nativeElement.querySelectorAll('ion-button'));
  const encontrado = botones.find((b) => b.textContent?.trim() === nombre || b.getAttribute('aria-label') === nombre);
  if (!encontrado) {
    throw new Error(`No existe el botón "${nombre}"`);
  }
  return encontrado;
}

/** Rutas a las que llevan los enlaces de la página. */
export function enlaces(fixture: ComponentFixture<unknown>): (string | undefined)[] {
  return fixture.debugElement
    .queryAll(By.directive(RouterLink))
    .map((elemento) => elemento.injector.get(RouterLink).urlTree?.toString());
}
