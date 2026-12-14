import { configurar, crear, texto } from '../testing/pagina';
import { HomePageModule } from './home.module';
import { HomePage } from './home.page';

describe('HomePage', () => {
  it('se crea y muestra su contenido', async () => {
    configurar(HomePageModule);
    const fixture = await crear(HomePage);

    expect(fixture.componentInstance).toBeTruthy();
    expect(texto(fixture)).toContain('Ready to create an app?');
  });
});
