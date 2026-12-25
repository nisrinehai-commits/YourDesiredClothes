import { Routes } from '@angular/router';
import { adminGuard } from './auth/admin.guard';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: 'home', loadComponent: () => import('./home/home.page').then((module) => module.HomePage) },
  { path: 'catalogue', loadComponent: () => import('./catalog/catalog.page').then((module) => module.CatalogPage) },
  { path: 'products/:id', loadComponent: () => import('./catalog/product-detail.page').then((module) => module.ProductDetailPage) },
  { path: 'admin/products', pathMatch: 'full', loadComponent: () => import('./admin/admin-products.page').then((module) => module.AdminProductsPage), canActivate: [adminGuard] },
  { path: 'admin/drops', pathMatch: 'full', loadComponent: () => import('./admin/admin-drops.page').then((module) => module.AdminDropsPage), canActivate: [adminGuard] },
  { path: 'admin/drops/new', loadComponent: () => import('./admin/admin-drop-editor.page').then((module) => module.AdminDropEditorPage), canActivate: [adminGuard] },
  { path: 'admin/drops/:id', loadComponent: () => import('./admin/admin-drop-editor.page').then((module) => module.AdminDropEditorPage), canActivate: [adminGuard] },
  { path: 'admin/delivery-zones', loadComponent: () => import('./admin/admin-delivery-zones.page').then((module) => module.AdminDeliveryZonesPage), canActivate: [adminGuard] },
  { path: 'admin/orders', loadComponent: () => import('./admin/admin-placeholder.page').then((module) => module.AdminPlaceholderPage), data: { section: 'orders' }, canActivate: [adminGuard] },
  { path: 'admin/offers', loadComponent: () => import('./admin/admin-placeholder.page').then((module) => module.AdminPlaceholderPage), data: { section: 'offers' }, canActivate: [adminGuard] },
  { path: 'admin/more', loadComponent: () => import('./admin/admin-placeholder.page').then((module) => module.AdminPlaceholderPage), data: { section: 'more' }, canActivate: [adminGuard] },
  { path: 'admin/products/new', loadComponent: () => import('./admin/admin-product.page').then((module) => module.AdminProductPage), canActivate: [adminGuard] },
  { path: 'admin/products/:id', loadComponent: () => import('./admin/admin-product.page').then((module) => module.AdminProductPage), canActivate: [adminGuard] },
  { path: 'register', loadComponent: () => import('./auth/register.page').then((module) => module.RegisterPage) },
  { path: 'login', loadComponent: () => import('./auth/login.page').then((module) => module.LoginPage) },
  { path: 'favorites', loadComponent: () => import('./favorites/favorites.page').then((module) => module.FavoritesPage) },
  { path: 'profile', loadComponent: () => import('./profile/profile.page').then((module) => module.ProfilePage) },
  { path: 'saved-addresses', loadComponent: () => import('./profile/saved-addresses.page').then((module) => module.SavedAddressesPage), canActivate: [authGuard] },
  { path: 'my-orders', loadComponent: () => import('./orders/my-orders.page').then((module) => module.MyOrdersPage), canActivate: [authGuard] },
  { path: 'my-offers', loadComponent: () => import('./section/section.page').then((module) => module.SectionPage), data: { section: 'offers' }, canActivate: [authGuard] },
  { path: 'privacy', loadComponent: () => import('./section/section.page').then((module) => module.SectionPage), data: { section: 'privacy' } },
  { path: 'cart', loadComponent: () => import('./cart/cart.page').then((module) => module.CartPage) },
  { path: 'checkout', loadComponent: () => import('./orders/checkout.page').then((module) => module.CheckoutPage), canActivate: [authGuard] },
  { path: 'orders/confirmation/:orderNumber', loadComponent: () => import('./orders/order-confirmation.page').then((module) => module.OrderConfirmationPage), canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: '**', redirectTo: 'home' },
];

