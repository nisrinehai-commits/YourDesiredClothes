import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { AuthService } from './auth/auth.service';
import { addIcons } from 'ionicons';
import {
  bagHandleOutline,
  arrowForwardOutline,
  heartOutline,
  heart,
  homeOutline,
  personOutline,
  searchOutline,
  chevronForwardOutline,
  pricetagOutline,
  locationOutline,
  documentTextOutline,
  shieldOutline,
  chatbubbleEllipsesOutline,
  receiptOutline,
  shirtOutline,
  albumsOutline,
  ellipsisHorizontalCircleOutline,
  notificationsOutline,
} from 'ionicons/icons';

addIcons({ bagHandleOutline, arrowForwardOutline, heartOutline, heart, homeOutline, personOutline, searchOutline, chevronForwardOutline, pricetagOutline, locationOutline, documentTextOutline, shieldOutline, chatbubbleEllipsesOutline, receiptOutline, shirtOutline, albumsOutline, ellipsisHorizontalCircleOutline, notificationsOutline });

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

