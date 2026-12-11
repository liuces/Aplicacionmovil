import { Injectable, Service } from '@angular/core';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'

})
export class ServicioBD {

    public database!: SQLite;
}
