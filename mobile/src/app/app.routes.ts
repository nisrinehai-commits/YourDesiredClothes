import { Routes } from '@angular/router';
import { HomePage } from './home/home.page';
import { SectionPage } from './section/section.page';
import { RegisterPage } from './auth/register.page';
import { LoginPage } from './auth/login.page';
import { CatalogPage } from './catalog/catalog.page';
import { ProductDetailPage } from './catalog/product-detail.page';

export const routes: Routes = [
  { path: 'home', component: HomePage },
  { path: 'catalogue', component: CatalogPage },
  { path: 'products/:id', component: ProductDetailPage },
  { path: 'favorites', component: SectionPage, data: { section: 'favorites' } },
  { path: 'profile', component: SectionPage, data: { section: 'profile' } },
  { path: 'register', component: RegisterPage },
  { path: 'login', component: LoginPage },
  { path: 'cart', component: SectionPage, data: { section: 'cart' } },
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: '**', redirectTo: 'home' },
];

