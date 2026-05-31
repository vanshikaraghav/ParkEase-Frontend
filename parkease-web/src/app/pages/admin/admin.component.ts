import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/services/notification-analytics.service';
import { ParkingLotService } from '../../core/services/parking-lot.service';
import { BookingService } from '../../core/services/booking.service';
import { PaymentService } from '../../core/services/payment.service';
import { DashboardStats, ParkingLot, Booking, Payment } from '../../core/models/models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <!-- Header -->
        <div class="page-header animate-fade-up">
          <div>
            <p class="overline" style="margin-bottom:8px"><i class="fa-solid fa-gauge-high"></i> Admin Panel</p>
            <h1>Platform Overview</h1>
            <p style="color:var(--text-secondary);margin-top:6px">Real-time analytics and system management</p>
          </div>
        </div>

        <!-- Stats Grid -->
        @if (statsLoading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else {
          <div class="grid-3 animate-fade-up" style="margin-bottom:24px;animation-delay:.1s">
            <div class="admin-stat-card">
              <div class="admin-stat-icon" style="background:linear-gradient(135deg,#6c63ff,#8b85ff)">
                <i class="fa-solid fa-calendar-check"></i>
              </div>
              <div class="admin-stat-body">
                <p class="admin-stat-val">{{ totalBookings() | number }}</p>
                <p class="admin-stat-lbl">Total Bookings</p>
                <p class="admin-stat-sub"><i class="fa-solid fa-arrow-trend-up" style="color:#2ed573"></i> {{ bookingsToday() }} today &nbsp;·&nbsp; {{ activeBookings() }} active</p>
              </div>
            </div>
            <div class="admin-stat-card">
              <div class="admin-stat-icon" style="background:linear-gradient(135deg,#00d4aa,#00f5c4)">
                <i class="fa-solid fa-indian-rupee-sign"></i>
              </div>
              <div class="admin-stat-body">
                <p class="admin-stat-val">₹{{ totalRevenue() | number:'1.0-0' }}</p>
                <p class="admin-stat-lbl">Total Revenue Collected</p>
                <p class="admin-stat-sub">{{ livePayments().length }} payment records</p>
              </div>
            </div>
            <div class="admin-stat-card">
              <div class="admin-stat-icon" style="background:linear-gradient(135deg,#ff4757,#ff6b7a)">
                <i class="fa-solid fa-xmark"></i>
              </div>
              <div class="admin-stat-body">
                <p class="admin-stat-val">{{ totalCancelled() | number }}</p>
                <p class="admin-stat-lbl">Cancellations</p>
                <p class="admin-stat-sub">{{ activeBookings() }} currently active/reserved</p>
              </div>
            </div>
          </div>
        }

        <div class="grid-2 animate-fade-up" style="animation-delay:.2s">
          <!-- Pending Approvals -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">
                <i class="fa-solid fa-clock" style="color:var(--warning)"></i> Pending Approvals
                @if (pendingLots().length > 0) { <span class="badge badge-warning">{{ pendingLots().length }}</span> }
              </h3>
            </div>

            @if (lotsLoading()) {
              <div class="loading-overlay" style="min-height:120px"><div class="spinner"></div></div>
            } @else if (pendingLots().length === 0) {
              <div class="empty-state" style="padding:28px">
                <i class="fa-solid fa-circle-check" style="color:var(--success)"></i>
                <p style="font-size:13px">All lots approved!</p>
              </div>
            } @else {
              <div style="display:flex;flex-direction:column;gap:12px">
                @for (lot of pendingLots(); track lot.lotId) {
                  <div class="pending-lot-row">
                    <div>
                      <p style="font-weight:600;font-size:14px;color:var(--text-primary)">{{ lot.name }}</p>
                      <p style="font-size:12px;color:var(--text-secondary)">
                        <i class="fa-solid fa-location-dot"></i> {{ lot.city }} &nbsp;·&nbsp; {{ lot.totalSpots }} spots &nbsp;·&nbsp; ₹{{ lot.pricePerHour }}/hr
                      </p>
                    </div>
                    <div style="display:flex;gap:8px">
                      <button class="btn btn-success btn-sm" (click)="approve(lot.lotId)">
                        <i class="fa-solid fa-check"></i> Approve
                      </button>
                      <button class="btn btn-danger btn-sm" (click)="reject(lot.lotId)">
                        <i class="fa-solid fa-xmark"></i>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Top Lots -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title"><i class="fa-solid fa-trophy" style="color:var(--warning)"></i> Top Parking Lots</h3>
            </div>

            @if (topLots().length === 0) {
              <div class="empty-state" style="padding:28px">
                <i class="fa-solid fa-chart-bar"></i>
                <p style="font-size:13px">No analytics data yet</p>
              </div>
            } @else {
              <div class="top-lots-list">
                @for (lot of topLots(); track $index) {
                  <div class="top-lot-row">
                    <div class="top-lot-rank">{{ $index + 1 }}</div>
                    <div style="flex:1">
                      <p style="font-size:14px;font-weight:600;color:var(--text-primary)">Lot #{{ lot['lotId'] }}</p>
                    </div>
                    <div class="top-lot-count">
                      <span>{{ lot['bookingCount'] }}</span>
                      <small>bookings</small>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Quick Admin Actions -->
          <div class="card" style="grid-column:1/-1">
            <h3 class="card-title" style="margin-bottom:20px">Admin Quick Actions</h3>
            <div class="admin-actions-grid">
              @for (a of adminActions; track a.label) {
                <a [routerLink]="a.link" class="admin-action-card">
                  <div class="admin-action-icon" [style.background]="a.bg">
                    <i [class]="a.icon"></i>
                  </div>
                  <div>
                    <p class="admin-action-label">{{ a.label }}</p>
                    <p class="admin-action-desc">{{ a.desc }}</p>
                  </div>
                  <i class="fa-solid fa-arrow-right admin-action-arrow"></i>
                </a>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 28px; flex-wrap: wrap; }
    .page-header h1 { font-size: 32px; }
    .admin-stat-card { background: var(--gradient-card); border: 1px solid var(--border-light); border-radius: var(--radius-lg); padding: 24px; display: flex; gap: 18px; align-items: flex-start; transition: var(--transition); }
    .admin-stat-card:hover { border-color: var(--border); transform: translateY(-2px); }
    .admin-stat-icon { width: 54px; height: 54px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 20px; color: #fff; flex-shrink: 0; }
    .admin-stat-val { font-size: 28px; font-weight: 800; font-family: 'Space Grotesk', sans-serif; color: var(--text-primary); }
    .admin-stat-lbl { font-size: 13px; color: var(--text-secondary); margin-top: 2px; }
    .admin-stat-sub { font-size: 12px; color: var(--text-muted); margin-top: 6px; display: flex; align-items: center; gap: 5px; }
    .pending-lot-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px; background: rgba(245,166,35,0.05); border: 1px solid rgba(245,166,35,0.15); border-radius: var(--radius-md); flex-wrap: wrap; }
    .top-lots-list { display: flex; flex-direction: column; gap: 10px; }
    .top-lot-row { display: flex; align-items: center; gap: 14px; padding: 10px 12px; border-radius: var(--radius-md); background: rgba(255,255,255,0.03); }
    .top-lot-rank { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg,#6c63ff,#00d4aa); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: #fff; flex-shrink: 0; }
    .top-lot-count { text-align: right; }
    .top-lot-count span { display: block; font-size: 16px; font-weight: 700; color: var(--text-primary); }
    .top-lot-count small { font-size: 11px; color: var(--text-muted); }
    .admin-actions-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(240px,1fr)); gap: 14px; }
    .admin-action-card { display: flex; align-items: center; gap: 14px; padding: 16px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-light); border-radius: var(--radius-md); text-decoration: none; transition: all 0.2s; cursor: pointer; }
    .admin-action-card:hover { background: rgba(255,255,255,0.06); border-color: var(--border); transform: translateX(4px); }
    .admin-action-icon { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 16px; color: #fff; flex-shrink: 0; }
    .admin-action-label { font-size: 14px; font-weight: 700; color: var(--text-primary); }
    .admin-action-desc { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .admin-action-arrow { margin-left: auto; color: var(--text-muted); font-size: 12px; }
  `]
})
export class AdminComponent implements OnInit {
  stats = signal<DashboardStats | null>(null);
  pendingLots = signal<ParkingLot[]>([]);
  topLots = signal<any[]>([]);
  statsLoading = signal(true);
  lotsLoading = signal(true);

  // Live counts computed from actual service data
  liveBookings    = signal<Booking[]>([]);
  livePayments    = signal<Payment[]>([]);

  totalBookings   = signal(0);
  activeBookings  = signal(0);
  bookingsToday   = signal(0);
  totalRevenue    = signal(0);
  totalCancelled  = signal(0);

  adminActions = [
    { label: 'All Parking Lots', desc: 'Browse and manage every lot', link: '/lots', icon: 'fa-solid fa-location-dot', bg: 'linear-gradient(135deg,#6c63ff,#8b85ff)' },
    { label: 'All Bookings', desc: 'View platform-wide bookings', link: '/bookings', icon: 'fa-solid fa-calendar-check', bg: 'linear-gradient(135deg,#2ed573,#5eea8d)' },
    { label: 'Payment Records', desc: 'View all platform payments', link: '/payments', icon: 'fa-solid fa-wallet', bg: 'linear-gradient(135deg,#f5a623,#f7bc5a)' },
    { label: 'Manage Users', desc: 'Suspend or reactivate users', link: '/admin/users', icon: 'fa-solid fa-users', bg: 'linear-gradient(135deg,#ff4757,#ff6b7a)' },
    { label: 'Broadcast Notifications', desc: 'Send alerts to all users', link: '/admin/broadcast', icon: 'fa-solid fa-bullhorn', bg: 'linear-gradient(135deg,#1e90ff,#00bfff)' },
    { label: 'Audit Trail', desc: 'View system logs and actions', link: '/admin/audit', icon: 'fa-solid fa-list-check', bg: 'linear-gradient(135deg,#8e44ad,#9b59b6)' }
  ];

  constructor(private analyticsService: AnalyticsService, private lotService: ParkingLotService,
              private bookingService: BookingService, private paymentService: PaymentService) {}

  ngOnInit() {
    // Load live booking stats directly from booking-service
    this.bookingService.getAllBookings().subscribe({
      next: (bookings) => {
        this.liveBookings.set(bookings);
        const today = new Date(); today.setHours(0,0,0,0);
        this.totalBookings.set(bookings.length);
        this.activeBookings.set(bookings.filter(b => b.status === 'ACTIVE' || b.status === 'RESERVED').length);
        this.bookingsToday.set(bookings.filter(b => b.createdAt && new Date(b.createdAt) >= today).length);
        this.totalCancelled.set(bookings.filter(b => b.status === 'CANCELLED').length);
        this.statsLoading.set(false);
      },
      error: () => this.statsLoading.set(false)
    });

    // Load live payment stats
    this.paymentService.getAllPayments().subscribe({
      next: (payments) => {
        this.livePayments.set(payments);
        const rev = payments.filter(p => p.status === 'SUCCESS').reduce((s, p) => s + p.amount, 0);
        this.totalRevenue.set(rev);
      },
      error: () => {}
    });

    // Analytics top-lots (event-driven, may be 0 until new bookings after fix)
    this.analyticsService.getTopLots().subscribe({ next: t => this.topLots.set(t), error: () => {} });

    // Pending lot approvals
    this.lotService.getPendingLots().subscribe({
      next: l => { this.pendingLots.set(l); this.lotsLoading.set(false); },
      error: () => this.lotsLoading.set(false)
    });
  }

  approve(id: number) { this.lotService.approveLot(id).subscribe({ next: () => this.ngOnInit() }); }
  reject(id: number)  { this.lotService.rejectLot(id, 'Rejected by admin').subscribe({ next: () => this.ngOnInit() }); }
}
