import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { IonicModule } from '@ionic/angular/lazy';
import { ListacomidasPageModule } from './listacomidas.module';
import { ListacomidasPage } from './listacomidas.page';

describe('ListacomidasPage', () => {
  let component: ListacomidasPage;
  let fixture: ComponentFixture<ListacomidasPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), ListacomidasPageModule],
      providers: [provideRouter([]), SQLite],
    });
    fixture = TestBed.createComponent(ListacomidasPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
