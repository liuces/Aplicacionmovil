import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { IonicModule } from '@ionic/angular/lazy';
import { ComidaPageModule } from './comida.module';
import { ComidaPage } from './comida.page';

describe('ComidaPage', () => {
  let component: ComidaPage;
  let fixture: ComponentFixture<ComidaPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), ComidaPageModule],
      providers: [provideRouter([]), SQLite],
    });
    fixture = TestBed.createComponent(ComidaPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
