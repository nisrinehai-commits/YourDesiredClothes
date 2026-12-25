import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { AuthService } from './auth/auth.service';
import { addIcons } from 'ionicons';
import {
  bagHandleOutline,
  arrowForwardOutline,
  heartOutline,
  homeOutline,
  personOutline,
  searchOutline,
} from 'ionicons/icons';

addIcons({ bagHandleOutline, arrowForwardOutline, heartOutline, homeOutline, personOutline, searchOutline });

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly auth = inject(AuthService);
  constructor() { this.auth.restoreSession().subscribe(); }
}

