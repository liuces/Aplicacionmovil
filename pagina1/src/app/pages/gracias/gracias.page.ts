import { Component, inject } from '@angular/core';
import { ServicioBD } from '../../services/servicio-bd';

@Component({
  selector: 'app-gracias',
  templateUrl: './gracias.page.html',
  styleUrls: ['./gracias.page.scss'],
  standalone: false,
})
export class GraciasPage {
  bd = inject(ServicioBD);
}
