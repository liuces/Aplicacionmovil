import { configurar, crear, texto } from '../../testing/pagina';
import { NotfoundPageModule } from './notfound.module';
import { NotfoundPage } from './notfound.page';

describe('NotfoundPage', () => {
  it('se crea y muestra el error 404', async () => {
    configurar(NotfoundPageModule);
    const fixture = await crear(NotfoundPage);

    expect(fixture.componentInstance).toBeTruthy();
    expect(texto(fixture)).toContain('Error 404');
  });
});
