import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { IonicModule } from '@ionic/angular/lazy';
import { GraciasPageModule } from './gracias.module';
import { GraciasPage } from './gracias.page';

describe('GraciasPage', () => {
  let component: GraciasPage;
  let fixture: ComponentFixture<GraciasPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), GraciasPageModule],
      providers: [provideRouter([]), SQLite],
    });
    fixture = TestBed.createComponent(GraciasPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
