import { Routes } from '@angular/router';
import { authGuard, adminGuard, guestGuard, managerGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent) },

  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      { path: 'login', loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./pages/auth/register/register.component').then(m => m.RegisterComponent) },
      // NOTE: oauth2/callback is NOT here — it must NOT be behind guestGuard because
      // the user has no token yet when Google redirects back, but the guard
      // could redirect away if any stale token exists in localStorage.
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // OAuth2 callback — MUST be top-level (outside guestGuard) so Google's redirect always lands here
  {
    path: 'auth/oauth2/callback',
    loadComponent: () => import('./pages/auth/oauth2-callback/oauth2-callback.component').then(m => m.Oauth2CallbackComponent)
  },

  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },

  {
    path: 'lots',
    children: [
      { path: '', loadComponent: () => import('./pages/lots/lot-list/lot-list.component').then(m => m.LotListComponent) },
      {
        path: 'manage',
        canActivate: [authGuard, managerGuard],
        loadComponent: () => import('./pages/lots/manage-lots/manage-lots.component').then(m => m.ManageLotsComponent)
      },
      { path: ':lotId', loadComponent: () => import('./pages/lots/lot-detail/lot-detail.component').then(m => m.LotDetailComponent) }
    ]
  },

  {
    path: 'bookings',
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/bookings/booking-list/booking-list.component').then(m => m.BookingListComponent) },
      { path: ':id', loadComponent: () => import('./pages/bookings/booking-detail/booking-detail.component').then(m => m.BookingDetailComponent) }
    ]
  },

  {
    path: 'vehicles',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/vehicles/vehicles.component').then(m => m.VehiclesComponent)
  },

  {
    path: 'payments',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/payments/payments.component').then(m => m.PaymentsComponent)
  },

  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent)
  },

  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/admin/admin.component').then(m => m.AdminComponent) },
      { path: 'users', loadComponent: () => import('./pages/admin/admin-users/admin-users.component').then(m => m.AdminUsersComponent) },
      { path: 'broadcast', loadComponent: () => import('./pages/admin/admin-broadcast/admin-broadcast.component').then(m => m.AdminBroadcastComponent) },
      { path: 'audit', loadComponent: () => import('./pages/admin/admin-audit/admin-audit.component').then(m => m.AdminAuditComponent) }
    ]
  },

  { path: '**', redirectTo: '' }
];
