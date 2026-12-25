import { Routes } from '@angular/router';
import { HomePage } from './home/home.page';
import { SectionPage } from './section/section.page';
import { RegisterPage } from './auth/register.page';

export const routes: Routes = [
  { path: 'home', component: HomePage },
  { path: 'catalogue', component: SectionPage, data: { section: 'catalogue' } },
  { path: 'favorites', component: SectionPage, data: { section: 'favorites' } },
  { path: 'profile', component: SectionPage, data: { section: 'profile' } },
  { path: 'register', component: RegisterPage },
  { path: 'cart', component: SectionPage, data: { section: 'cart' } },
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: '**', redirectTo: 'home' },
];

