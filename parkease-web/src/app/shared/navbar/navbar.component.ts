import { Component, computed, signal, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification-analytics.service';
import { Notification } from '../../core/models/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, TitleCasePipe],
  template: `
    <nav class="navbar" [class.scrolled]="scrolled()">
      <div class="nav-container">
        <!-- Logo -->
        <a routerLink="/" class="nav-logo">
          <div class="logo-icon"><i class="fa-solid fa-square-parking"></i></div>
          <span class="logo-text">Park<span class="glow-text">Ease</span></span>
        </a>

        <!-- Desktop Nav -->
        <div class="nav-links" [class.open]="mobileOpen()">
          <a routerLink="/lots" routerLinkActive="active" class="nav-link">
            <i class="fa-solid fa-location-dot"></i> Find Parking
          </a>
        @if (auth.isLoggedIn()) {
            @if (!auth.isAdmin() && !auth.isManager()) {
              <a routerLink="/bookings" routerLinkActive="active" class="nav-link">
                <i class="fa-solid fa-calendar-check"></i> Bookings
              </a>
              <a routerLink="/vehicles" routerLinkActive="active" class="nav-link">
                <i class="fa-solid fa-car"></i> Vehicles
              </a>
              <a routerLink="/payments" routerLinkActive="active" class="nav-link">
                <i class="fa-solid fa-receipt"></i> Payments
              </a>
            }
            @if (auth.isAdmin()) {
              <a routerLink="/admin" routerLinkActive="active" class="nav-link admin-link">
                <i class="fa-solid fa-gauge-high"></i> Admin
              </a>
            }
            @if (auth.isManager()) {
              <a routerLink="/lots/manage" routerLinkActive="active" class="nav-link">
                <i class="fa-solid fa-building"></i> Manage Lots
              </a>
            }
          }
        </div>

        <!-- Right Side -->
        <div class="nav-actions">
          @if (!auth.isLoggedIn()) {
            <a routerLink="/auth/login" class="btn btn-ghost btn-sm">Login</a>
            <a routerLink="/auth/register" class="btn btn-primary btn-sm">Get Started</a>
          } @else {
            <div class="notif-wrapper" style="position: relative;">
              <button class="btn btn-ghost btn-sm notif-btn" (click)="toggleNotifications()" style="position: relative; padding: 8px 12px !important;">
                <i class="fa-solid fa-bell"></i>
                @if (pendingCount() > 0) {
                  <span class="notif-badge">{{ pendingCount() }}</span>
                }
              </button>
              
              @if (notificationsOpen()) {
                <div class="notif-dropdown">
                  <div class="notif-header">
                    <h4>Notifications</h4>
                    <!-- <button class="btn-link" (click)="markAllRead()">Mark all read</button> -->
                  </div>
                  <div class="notif-list">
                    @if (notifications().length === 0) {
                      <div class="notif-empty">No notifications</div>
                    } @else {
                      @for (n of notifications(); track n.notificationId) {
                        <div class="notif-item" [class.unread]="!n.isRead">
                          <i class="fa-solid fa-bell" style="color:var(--primary);margin-top:4px"></i>
                          <div>
                            <p class="notif-msg">{{ n.message }}</p>
                            <p class="notif-time">{{ n.createdAt | date:'MMM d, h:mm a' }}</p>
                          </div>
                        </div>
                      }
                    }
                  </div>
                </div>
              }
            </div>

            <a routerLink="/dashboard" class="user-pill">
              <div class="user-avatar">{{ initials() }}</div>
              <span class="user-name">{{ firstName() }}</span>
              <span class="user-role-badge">{{ auth.user()?.role | titlecase }}</span>
            </a>
            <button class="btn btn-ghost btn-sm logout-btn" (click)="auth.logout()">
              <i class="fa-solid fa-right-from-bracket"></i>
            </button>
          }
          <button class="hamburger" (click)="toggleMobile()">
            <i class="fa-solid" [class.fa-bars]="!mobileOpen()" [class.fa-xmark]="mobileOpen()"></i>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 500;
      height: 68px;
      background: rgba(10,11,15,0.6);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid transparent;
      transition: all 0.3s ease;
    }
    .navbar.scrolled {
      background: rgba(10,11,15,0.95);
      border-bottom-color: rgba(108,99,255,0.15);
      box-shadow: 0 4px 24px rgba(0,0,0,0.4);
    }
    .nav-container {
      max-width: 1280px; margin: 0 auto; padding: 0 24px;
      height: 100%; display: flex; align-items: center; gap: 32px;
    }
    .nav-logo {
      display: flex; align-items: center; gap: 10px;
      font-family: 'Space Grotesk', sans-serif; font-size: 22px; font-weight: 800;
      text-decoration: none; color: #f0f0ff;
    }
    .logo-icon {
      width: 36px; height: 36px; border-radius: 10px;
      background: linear-gradient(135deg, #6c63ff, #00d4aa);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; color: #fff;
    }
    .nav-links {
      display: flex; align-items: center; gap: 4px; flex: 1;
    }
    .nav-link {
      padding: 7px 14px; border-radius: 10px;
      font-size: 14px; font-weight: 500; color: #9898b5;
      display: flex; align-items: center; gap: 7px;
      transition: all 0.2s; text-decoration: none;
    }
    .nav-link:hover { color: #f0f0ff; background: rgba(255,255,255,0.05); }
    .nav-link.active { color: #8b85ff; background: rgba(108,99,255,0.1); }
    .admin-link.active { color: #00d4aa; background: rgba(0,212,170,0.1); }
    .nav-actions { display: flex; align-items: center; gap: 10px; margin-left: auto; }
    .user-pill {
      display: flex; align-items: center; gap: 8px;
      padding: 5px 12px 5px 5px;
      background: rgba(108,99,255,0.1);
      border: 1px solid rgba(108,99,255,0.2);
      border-radius: 50px; text-decoration: none; transition: all 0.2s;
    }
    .user-pill:hover { background: rgba(108,99,255,0.18); }
    .user-avatar {
      width: 30px; height: 30px; border-radius: 50%;
      background: linear-gradient(135deg, #6c63ff, #00d4aa);
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; color: #fff;
    }
    .user-name { font-size: 13px; font-weight: 600; color: #f0f0ff; }
    .user-role-badge {
      font-size: 10px; padding: 2px 8px; border-radius: 20px;
      background: rgba(0,212,170,0.15); color: #00d4aa; font-weight: 600;
    }
    .logout-btn { padding: 8px 12px !important; }
    .hamburger {
      display: none; background: none; border: none; color: #f0f0ff;
      font-size: 20px; cursor: pointer; padding: 8px;
    }
    @media (max-width: 900px) {
      .nav-links { display: none; }
      .nav-links.open {
        display: flex; flex-direction: column; align-items: flex-start;
        position: fixed; top: 68px; left: 0; right: 0;
        background: rgba(10,11,15,0.98); backdrop-filter: blur(20px);
        padding: 20px; border-bottom: 1px solid rgba(108,99,255,0.15);
      }
      .nav-link { width: 100%; }
      .hamburger { display: flex; }
      .user-name, .user-role-badge { display: none; }
    }
    .notif-badge { position: absolute; top: 2px; right: 4px; background: var(--danger); color: white; font-size: 10px; font-weight: 800; padding: 2px 5px; border-radius: 10px; line-height: 1; }
    .notif-dropdown { position: absolute; top: 50px; right: 0; width: 320px; background: rgba(20,21,28,0.98); border: 1px solid var(--border-light); border-radius: var(--radius-lg); box-shadow: 0 10px 40px rgba(0,0,0,0.5); backdrop-filter: blur(20px); z-index: 1000; overflow: hidden; animation: fadeUp 0.2s ease-out; }
    .notif-header { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-bottom: 1px solid var(--border-light); background: rgba(255,255,255,0.02); }
    .notif-header h4 { font-size: 14px; font-weight: 700; color: #fff; margin: 0; }
    .notif-list { max-height: 380px; overflow-y: auto; }
    .notif-item { display: flex; gap: 12px; padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.2s; }
    .notif-item:hover { background: rgba(255,255,255,0.03); }
    .notif-item.unread { background: rgba(108,99,255,0.05); }
    .notif-msg { font-size: 13px; color: var(--text-primary); line-height: 1.4; margin-bottom: 4px; }
    .notif-time { font-size: 11px; color: var(--text-secondary); }
    .notif-empty { padding: 30px; text-align: center; color: var(--text-muted); font-size: 13px; }
    .btn-link { background: none; border: none; color: var(--primary-light); font-size: 12px; cursor: pointer; }
    .btn-link:hover { text-decoration: underline; }
  `]
})
export class NavbarComponent {
  scrolled = signal(false);
  mobileOpen = signal(false);
  
  notificationsOpen = signal(false);
  notifications = signal<Notification[]>([]);
  pendingCount = signal(0);

  initials = computed(() => {
    const name = this.auth.user()?.name || '';
    return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  });

  firstName = computed(() => this.auth.user()?.name?.split(' ')[0] ?? '');

  constructor(public auth: AuthService, private notifService: NotificationService) {
    if (this.auth.isLoggedIn()) {
      this.loadPendingCount();
      setInterval(() => this.loadPendingCount(), 30000); // Check every 30s
    }
  }

  loadPendingCount() {
    this.notifService.getPendingCount().subscribe({
      next: res => this.pendingCount.set(res.pendingCount),
      error: () => {}
    });
  }

  toggleNotifications() {
    const nextState = !this.notificationsOpen();
    this.notificationsOpen.set(nextState);
    if (nextState) {
      this.notifService.getMyNotifications().subscribe({
        next: (n) => {
          this.notifications.set(n);
          // Sync with the backend to mark all pending broadcast notifications as read
          this.notifService.markBroadcastsRead().subscribe({
            next: () => this.pendingCount.set(0),
            error: () => this.pendingCount.set(0)
          });
        }
      });
    }
  }

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 20); }

  toggleMobile() { this.mobileOpen.update(v => !v); }
}
