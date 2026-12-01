import { TestBed } from '@angular/core/testing';
import { Apiclient } from './apiclient';

describe('Apiclient', () => {
  let service: Apiclient;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Apiclient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
