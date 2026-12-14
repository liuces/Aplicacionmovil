import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { IonicModule } from '@ionic/angular/lazy';
import { CarritoPageModule } from './carrito.module';
import { CarritoPage } from './carrito.page';

describe('CarritoPage', () => {
  let component: CarritoPage;
  let fixture: ComponentFixture<CarritoPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), CarritoPageModule],
      providers: [provideRouter([]), SQLite],
    });
    fixture = TestBed.createComponent(CarritoPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
