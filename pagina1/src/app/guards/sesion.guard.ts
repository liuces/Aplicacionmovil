import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ServicioBD } from '../services/servicio-bd';

/** Solo deja pasar si hay una sesión iniciada; si no, manda al login. */
export const sesionGuard: CanActivateFn = () =>
  inject(ServicioBD).usuario() ? true : inject(Router).createUrlTree(['/login']);
