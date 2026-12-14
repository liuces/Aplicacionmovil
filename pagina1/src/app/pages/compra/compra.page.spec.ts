import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { IonicModule } from '@ionic/angular/lazy';
import { CompraPageModule } from './compra.module';
import { CompraPage } from './compra.page';

describe('CompraPage', () => {
  let component: CompraPage;
  let fixture: ComponentFixture<CompraPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), CompraPageModule],
      providers: [provideRouter([]), SQLite],
    });
    fixture = TestBed.createComponent(CompraPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
