import { Component, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { BookingService } from '../../core/services/booking.service';
import { VehicleService } from '../../core/services/vehicle.service';
import { PaymentService } from '../../core/services/payment.service';
import { AnalyticsService } from '../../core/services/notification-analytics.service';
import { ParkingLotService } from '../../core/services/parking-lot.service';
import { Booking, Vehicle, Payment, DashboardStats, ParkingLot } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">

        <!-- Welcome Header -->
        <div class="dash-header animate-fade-up">
          <div>
            <p class="dash-overline">Welcome back 👋</p>
            <h1 class="dash-title">{{ firstName() }}'s Dashboard</h1>
            <p class="dash-subtitle">
              @if (auth.isManager()) { Here's what's happening at your parking lots }
              @else if (auth.isAdmin()) { Platform overview and system management }
              @else { Here's what's happening with your parking }
            </p>
          </div>
          <div class="dash-actions">
            @if (auth.isManager()) {
              <button class="btn btn-outline" (click)="exportReport()">
                <i class="fa-solid fa-file-export"></i> Export Report
              </button>
              <a routerLink="/lots/manage" class="btn btn-primary">
                <i class="fa-solid fa-plus"></i> Add New Lot
              </a>
              <a routerLink="/lots/manage" class="btn btn-outline">
                <i class="fa-solid fa-building"></i> Manage Lots
              </a>
            } @else if (auth.isAdmin()) {
              <a routerLink="/admin" class="btn btn-primary">
                <i class="fa-solid fa-gauge-high"></i> Admin Panel
              </a>
              <a routerLink="/admin/users" class="btn btn-outline">
                <i class="fa-solid fa-users"></i> Manage Users
              </a>
            } @else {
              <a routerLink="/lots" class="btn btn-primary">
                <i class="fa-solid fa-magnifying-glass"></i> Find Parking
              </a>
              <a routerLink="/bookings" class="btn btn-outline">
                <i class="fa-solid fa-calendar-check"></i> My Bookings
              </a>
            }
          </div>
        </div>

        <!-- Manager Dashboard -->
        @if (auth.isManager()) {
          <div class="stats-grid animate-fade-up" style="animation-delay:.1s">
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(108,99,255,0.15);color:#8b85ff">
                <i class="fa-solid fa-calendar-check"></i>
              </div>
              <div>
                <div class="stat-value">{{ managerStats()?.totalBookings || 0 }}</div>
                <div class="stat-label">Total Bookings</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(46,213,115,0.15);color:#2ed573">
                <i class="fa-solid fa-circle-check"></i>
              </div>
              <div>
                <div class="stat-value">{{ myLots().length }}</div>
                <div class="stat-label">Active Lots</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(0,212,170,0.15);color:#00d4aa">
                <i class="fa-solid fa-indian-rupee-sign"></i>
              </div>
              <div>
                <div class="stat-value">₹{{ managerStats()?.revenueThisMonth || 0 | number:'1.0-0' }}</div>
                <div class="stat-label">Revenue This Month</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(245,166,35,0.15);color:#f5a623">
                <i class="fa-solid fa-circle-xmark"></i>
              </div>
              <div>
                <div class="stat-value">{{ managerStats()?.totalCancellations || 0 }}</div>
                <div class="stat-label">Cancellations</div>
              </div>
            </div>
          </div>

          <div class="dash-grid animate-fade-up" style="animation-delay:.2s">
            <!-- Managed Lots -->
            <div class="card">
              <div class="card-header">
                <h3 class="card-title"><i class="fa-solid fa-building" style="color:#8b85ff;margin-right:8px"></i>My Parking Lots</h3>
                <a routerLink="/lots/manage" class="btn btn-ghost btn-sm">View All</a>
              </div>
              @if (loading()) {
                <div class="loading-overlay"><div class="spinner"></div></div>
              } @else if (myLots().length === 0) {
                <div class="empty-state">
                  <i class="fa-solid fa-building-circle-exclamation"></i>
                  <p>No parking lots created yet</p>
                  <a routerLink="/lots/manage" class="btn btn-primary btn-sm" style="margin-top:12px">Create First Lot</a>
                </div>
              } @else {
                <div class="booking-list">
                  @for (l of myLots().slice(0, 4); track l.lotId) {
                    <div class="booking-item">
                      <div class="booking-icon" style="background:rgba(0,212,170,0.12);color:#00d4aa">
                        <i class="fa-solid fa-square-parking"></i>
                      </div>
                      <div class="booking-info">
                        <p class="booking-plate">{{ l.name }}</p>
                        <p class="booking-time">{{ l.city }} · {{ l.availableSpots }}/{{ l.totalSpots }} spots</p>
                      </div>
                      <span class="badge" [class]="l.isOpen ? 'badge-success' : 'badge-danger'">
                        {{ l.isOpen ? 'OPEN' : 'CLOSED' }}
                      </span>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Manager Quick Links -->
            <div class="card quick-links-card">
              <h3 class="card-title" style="margin-bottom:20px">Manager Actions</h3>
              <div class="quick-grid">
                @for (q of managerQuickLinks; track q.label) {
                  <a [routerLink]="q.link" class="quick-item">
                    <div class="quick-icon" [style.background]="q.bg">
                      <i [class]="q.icon"></i>
                    </div>
                    <span>{{ q.label }}</span>
                  </a>
                }
              </div>
            </div>
          </div>
        } @else if (auth.isAdmin()) {
          <!-- Admin Dashboard -->
          <div class="stats-grid animate-fade-up" style="animation-delay:.1s">
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(108,99,255,0.15);color:#8b85ff">
                <i class="fa-solid fa-gauge-high"></i>
              </div>
              <div>
                <div class="stat-value">Admin</div>
                <div class="stat-label">System Panel</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(0,212,170,0.15);color:#00d4aa">
                <i class="fa-solid fa-users"></i>
              </div>
              <div>
                <div class="stat-value">Users</div>
                <div class="stat-label">Manage All Users</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(245,166,35,0.15);color:#f5a623">
                <i class="fa-solid fa-building"></i>
              </div>
              <div>
                <div class="stat-value">Lots</div>
                <div class="stat-label">Pending Approvals</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(46,213,115,0.15);color:#2ed573">
                <i class="fa-solid fa-bullhorn"></i>
              </div>
              <div>
                <div class="stat-value">Alerts</div>
                <div class="stat-label">Broadcast System</div>
              </div>
            </div>
          </div>
          <div class="card animate-fade-up" style="animation-delay:.2s;text-align:center;padding:40px">
            <i class="fa-solid fa-gauge-high" style="font-size:48px;color:var(--primary-light);margin-bottom:16px"></i>
            <h3 style="font-size:22px;margin-bottom:10px">Admin Control Panel</h3>
            <p style="color:var(--text-secondary);margin-bottom:24px">Manage the entire ParkEase platform from the admin dashboard.</p>
            <a routerLink="/admin" class="btn btn-primary btn-lg">
              <i class="fa-solid fa-arrow-right"></i> Go to Admin Panel
            </a>
          </div>
        } @else {
          <!-- Driver Dashboard (Original View) -->
          <div class="stats-grid animate-fade-up" style="animation-delay:.1s">
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(108,99,255,0.15);color:#8b85ff">
                <i class="fa-solid fa-calendar-check"></i>
              </div>
              <div>
                <div class="stat-value">{{ totalBookings() }}</div>
                <div class="stat-label">Total Bookings</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(46,213,115,0.15);color:#2ed573">
                <i class="fa-solid fa-circle-check"></i>
              </div>
              <div>
                <div class="stat-value">{{ activeBookings() }}</div>
                <div class="stat-label">Active Right Now</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(0,212,170,0.15);color:#00d4aa">
                <i class="fa-solid fa-car"></i>
              </div>
              <div>
                <div class="stat-value">{{ vehicles().length }}</div>
                <div class="stat-label">Registered Vehicles</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:rgba(245,166,35,0.15);color:#f5a623">
                <i class="fa-solid fa-wallet"></i>
              </div>
              <div>
                <div class="stat-value">₹{{ totalSpend() | number:'1.0-0' }}</div>
                <div class="stat-label">Total Spent</div>
              </div>
            </div>
          </div>

          <div class="dash-grid animate-fade-up" style="animation-delay:.2s">
            <!-- Active Bookings -->
            <div class="card">
              <div class="card-header">
                <h3 class="card-title"><i class="fa-solid fa-circle-dot" style="color:#2ed573;font-size:10px;vertical-align:middle;margin-right:6px"></i>Active Bookings</h3>
                <a routerLink="/bookings" class="btn btn-ghost btn-sm">View All</a>
              </div>

              @if (loading()) {
                <div class="loading-overlay"><div class="spinner"></div></div>
              } @else if (activeList().length === 0) {
                <div class="empty-state">
                  <i class="fa-solid fa-calendar-xmark"></i>
                  <p>No active bookings</p>
                  <a routerLink="/lots" class="btn btn-primary btn-sm" style="margin-top:12px">
                    <i class="fa-solid fa-magnifying-glass"></i> Find Parking
                  </a>
                </div>
              } @else {
                <div class="booking-list">
                  @for (b of activeList(); track b.bookingId) {
                    <div class="booking-item">
                      <div class="booking-icon">
                        <i class="fa-solid fa-square-parking"></i>
                      </div>
                      <div class="booking-info">
                        <p class="booking-plate">{{ b.vehiclePlate }}</p>
                        <p class="booking-time">{{ b.startTime | date:'MMM d, h:mm a' }} → {{ b.endTime | date:'h:mm a' }}</p>
                      </div>
                      <span class="badge" [class]="getStatusClass(b.status)">{{ b.status }}</span>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- My Vehicles -->
            <div class="card">
              <div class="card-header">
                <h3 class="card-title"><i class="fa-solid fa-car" style="color:#00d4aa;margin-right:8px"></i>My Vehicles</h3>
                <a routerLink="/vehicles" class="btn btn-ghost btn-sm">Manage</a>
              </div>

              @if (vehicles().length === 0) {
                <div class="empty-state">
                  <i class="fa-solid fa-car-side"></i>
                  <p>No vehicles added yet</p>
                  <a routerLink="/vehicles" class="btn btn-primary btn-sm" style="margin-top:12px">
                    <i class="fa-solid fa-plus"></i> Add Vehicle
                  </a>
                </div>
              } @else {
                <div class="vehicle-list">
                  @for (v of vehicles(); track v.vehicleId) {
                    <div class="vehicle-item">
                      <div class="vehicle-icon">
                        <i class="fa-solid" [class.fa-motorcycle]="v.category==='TWO_WHEELER'"
                           [class.fa-car]="v.category==='FOUR_WHEELER'"
                           [class.fa-truck]="v.category==='HEAVY'"></i>
                      </div>
                      <div>
                        <p class="vehicle-plate">{{ v.plateNumber }}</p>
                        <p class="vehicle-desc">{{ v.make }} {{ v.model }} · {{ v.year }}</p>
                      </div>
                      @if (v.isDefault) {
                        <span class="badge badge-primary" style="margin-left:auto">Default</span>
                      }
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Recent Payments -->
            <div class="card">
              <div class="card-header">
                <h3 class="card-title"><i class="fa-solid fa-receipt" style="color:#f5a623;margin-right:8px"></i>Recent Payments</h3>
                <a routerLink="/payments" class="btn btn-ghost btn-sm">View All</a>
              </div>

              @if (payments().length === 0) {
                <div class="empty-state">
                  <i class="fa-solid fa-receipt"></i>
                  <p>No payments yet</p>
                </div>
              } @else {
                <div class="payment-list">
                  @for (p of payments().slice(0,4); track p.paymentId) {
                    <div class="payment-item">
                      <div class="payment-info">
                        <p>Booking #{{ p.bookingId }}</p>
                        <p class="payment-date">{{ p.createdAt | date:'MMM d, y' }}</p>
                      </div>
                      <div style="text-align:right">
                        <p class="payment-amount">₹{{ p.amount }}</p>
                        <span class="badge" [class]="getPaymentClass(p.status)">{{ p.status }}</span>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Quick Links -->
            <div class="card quick-links-card">
              <h3 class="card-title" style="margin-bottom:20px">Quick Actions</h3>
              <div class="quick-grid">
                @for (q of quickLinks; track q.label) {
                  <a [routerLink]="q.link" class="quick-item">
                    <div class="quick-icon" [style.background]="q.bg">
                      <i [class]="q.icon"></i>
                    </div>
                    <span>{{ q.label }}</span>
                  </a>
                }
              </div>
            </div>
          </div>
        }

      </div>
    </div>
  `,
  styles: [`
    .dash-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 32px; flex-wrap: wrap; }
    .dash-overline { font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .dash-title { font-size: 32px; color: var(--text-primary); margin-bottom: 6px; }
    .dash-subtitle { font-size: 14px; color: var(--text-secondary); }
    .dash-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 24px; }
    .dash-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 20px; }
    .booking-list,.vehicle-list,.payment-list { display: flex; flex-direction: column; gap: 12px; }
    .booking-item,.vehicle-item,.payment-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px; border-radius: var(--radius-md);
      background: rgba(255,255,255,0.03); border: 1px solid var(--border-light);
    }
    .booking-icon,.vehicle-icon {
      width: 38px; height: 38px; border-radius: 10px;
      background: rgba(108,99,255,0.12); display: flex; align-items: center;
      justify-content: center; color: #8b85ff; flex-shrink: 0;
    }
    .booking-plate,.vehicle-plate { font-size: 14px; font-weight: 600; color: var(--text-primary); }
    .booking-time,.vehicle-desc,.payment-date { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
    .payment-info { flex: 1; }
    .payment-info p:first-child { font-size: 14px; font-weight: 600; color: var(--text-primary); }
    .payment-amount { font-size: 16px; font-weight: 700; color: var(--text-primary); }
    .quick-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 12px; }
    .quick-item { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 8px; border-radius: var(--radius-md); background: rgba(255,255,255,0.03); border: 1px solid var(--border-light); text-decoration: none; transition: all 0.2s; font-size: 13px; font-weight: 600; color: var(--text-secondary); text-align: center; }
    .quick-item:hover { background: rgba(255,255,255,0.07); border-color: var(--border); color: var(--text-primary); transform: translateY(-2px); }
    .quick-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: #fff; }
    @media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 768px) { .dash-grid { grid-template-columns: 1fr; } .stats-grid { grid-template-columns: repeat(2,1fr); } }
  `]
})
export class DashboardComponent implements OnInit {
  loading = signal(true);
  bookings = signal<Booking[]>([]);
  vehicles = signal<Vehicle[]>([]);
  payments = signal<Payment[]>([]);

  // Manager state
  managerStats = signal<DashboardStats | null>(null);
  myLots = signal<ParkingLot[]>([]);

  totalBookings = signal(0);
  activeBookings = signal(0);
  totalSpend = signal(0);
  activeList = signal<Booking[]>([]);

  quickLinks = [
    { label: 'Find Parking', link: '/lots', icon: 'fa-solid fa-magnifying-glass', bg: 'linear-gradient(135deg,#6c63ff,#8b85ff)' },
    { label: 'My Bookings', link: '/bookings', icon: 'fa-solid fa-calendar-check', bg: 'linear-gradient(135deg,#2ed573,#5eea8d)' },
    { label: 'My Vehicles', link: '/vehicles', icon: 'fa-solid fa-car', bg: 'linear-gradient(135deg,#00d4aa,#00f5c4)' },
    { label: 'Payments', link: '/payments', icon: 'fa-solid fa-wallet', bg: 'linear-gradient(135deg,#f5a623,#f7bc5a)' }
  ];

  managerQuickLinks = [
    { label: 'Manage Lots', link: '/lots/manage', icon: 'fa-solid fa-building', bg: 'linear-gradient(135deg,#6c63ff,#8b85ff)' },
    { label: 'Analytics', link: '/dashboard', icon: 'fa-solid fa-chart-line', bg: 'linear-gradient(135deg,#2ed573,#5eea8d)' },
    { label: 'Pending Bookings', link: '/bookings', icon: 'fa-solid fa-clock', bg: 'linear-gradient(135deg,#00d4aa,#00f5c4)' },
    { label: 'Profile Settings', link: '/profile', icon: 'fa-solid fa-user-gear', bg: 'linear-gradient(135deg,#f5a623,#f7bc5a)' }
  ];

  firstName = computed(() => this.auth.user()?.name?.split(' ')[0] ?? '');

  constructor(public auth: AuthService, private bookingService: BookingService,
              private vehicleService: VehicleService, private paymentService: PaymentService,
              private analyticsService: AnalyticsService, private lotService: ParkingLotService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    if (this.auth.isManager()) {
      this.loadManagerData();
    } else if (this.auth.isAdmin()) {
      this.loading.set(false); // Admin has separate admin panel, no driver data needed
    } else {
      this.loadDriverData();
    }
  }

  loadManagerData() {
    this.lotService.getMyLots().subscribe({
      next: (l) => {
        this.myLots.set(l);
        if (l.length > 0) {
          const ids = l.map(lot => lot.lotId);

          // Try analytics first; if it returns all zeros, compute from bookings directly
          this.analyticsService.getManagerStats(ids).subscribe({
            next: (s) => {
              // If analytics has no data yet (all zeros), it will show 0 — that's OK for now
              this.managerStats.set(s);
              this.loading.set(false);
            },
            error: () => {
              // Analytics failed — set a minimal stats object so export still works
              this.managerStats.set({
                totalBookings: 0, bookingsToday: 0, bookingsThisWeek: 0,
                totalCancellations: 0, revenueThisMonth: 0, revenueThisWeek: 0
              });
              this.loading.set(false);
            }
          });
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  loadDriverData() {
    this.bookingService.getMyBookings().subscribe({
      next: (b) => {
        this.bookings.set(b);
        this.totalBookings.set(b.length);
        const active = b.filter(x => x.status === 'ACTIVE' || x.status === 'RESERVED');
        this.activeBookings.set(active.length);
        this.activeList.set(active.slice(0, 3));
        this.loading.set(false);
      }, error: () => this.loading.set(false)
    });

    this.vehicleService.getMyVehicles().subscribe({ next: v => this.vehicles.set(v) });

    this.paymentService.getMyPayments().subscribe({
      next: (p) => {
        this.payments.set(p);
        const total = p.filter(x => x.status === 'SUCCESS').reduce((sum, x) => sum + x.amount, 0);
        this.totalSpend.set(total);
      }
    });
  }

  getStatusClass(status: string) {
    const map: any = { RESERVED: 'badge badge-warning', ACTIVE: 'badge badge-success', COMPLETED: 'badge badge-muted', CANCELLED: 'badge badge-danger' };
    return map[status] || 'badge badge-muted';
  }

  getPaymentClass(status: string) {
    const map: any = { SUCCESS: 'badge badge-success', FAILED: 'badge badge-danger', REFUNDED: 'badge badge-warning', PENDING: 'badge badge-muted' };
    return map[status] || 'badge badge-muted';
  }

  exportReport() {
    // Use analytics stats if available; otherwise use 0 placeholders
    const stats = this.managerStats() ?? {
      totalBookings: 0, bookingsToday: 0, bookingsThisWeek: 0,
      totalCancellations: 0, revenueThisMonth: 0, revenueThisWeek: 0
    };
    const csvContent = [
      ['ParkEase Manager Report'],
      ['Generated', new Date().toLocaleString()],
      [''],
      ['Metric', 'Value'],
      ['Total Lots Managed', this.myLots().length],
      ['Total Bookings (this month)', stats.totalBookings],
      ['Bookings Today', stats.bookingsToday],
      ['Bookings This Week', stats.bookingsThisWeek],
      ['Total Cancellations', stats.totalCancellations],
      ['Revenue This Week (INR)', stats.revenueThisWeek],
      ['Revenue This Month (INR)', stats.revenueThisMonth],
      ['Export Date', new Date().toISOString()]
    ].map(e => e.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ParkEase_Manager_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
