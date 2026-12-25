import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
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
export class App {}

