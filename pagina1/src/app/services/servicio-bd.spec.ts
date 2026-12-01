import { TestBed } from '@angular/core/testing';
import { ServicioBD } from './servicio-bd';

describe('ServicioBD', () => {
  let service: ServicioBD;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ServicioBD);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
