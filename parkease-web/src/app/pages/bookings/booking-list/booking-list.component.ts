import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { Booking } from '../../../core/models/models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-booking-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <div class="page-header animate-fade-up">
          <div>
            <h1>{{ (auth.isAdmin() || auth.isManager()) ? 'All Bookings' : 'My Bookings' }}</h1>
            <p style="color:var(--text-secondary);margin-top:6px">
              {{ (auth.isAdmin() || auth.isManager()) ? 'Platform-wide booking overview (read-only)' : 'Track and manage all your parking sessions' }}
            </p>
          </div>
          @if (!auth.isAdmin() && !auth.isManager()) {
            <a routerLink="/lots" class="btn btn-primary">
              <i class="fa-solid fa-plus"></i> New Booking
            </a>
          }
        </div>

        <!-- Filter Tabs -->
        <div class="filter-tabs animate-fade-up" style="animation-delay:.1s">
          @for (tab of tabs; track tab.value) {
            <button class="filter-tab" [class.active]="activeFilter() === tab.value"
              (click)="setFilter(tab.value)">
              {{ tab.label }}
              <span class="tab-count">{{ getCount(tab.value) }}</span>
            </button>
          }
        </div>

        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (filtered().length === 0) {
          <div class="empty-state">
            <i class="fa-solid fa-calendar-xmark"></i>
            <h3 style="font-size:18px;color:var(--text-primary);margin-bottom:8px">No {{ activeFilter() === 'ALL' ? '' : activeFilter().toLowerCase() }} bookings</h3>
            <p>Start by finding a parking lot</p>
            <a routerLink="/lots" class="btn btn-primary btn-sm" style="margin-top:16px">
              <i class="fa-solid fa-magnifying-glass"></i> Find Parking
            </a>
          </div>
        } @else {
          <div class="bookings-list animate-fade-up" style="animation-delay:.2s">
            @for (b of filtered(); track b.bookingId) {
              <div class="booking-card" [routerLink]="['/bookings', b.bookingId]">
                <div class="booking-card-left">
                  <div class="booking-num">#{{ b.bookingId }}</div>
                  <div class="booking-plate-big">{{ b.vehiclePlate }}</div>
                  <div class="booking-type-badge">{{ b.bookingType | titlecase }}</div>
                </div>
                <div class="booking-card-center">
                  <div class="booking-time-row">
                    <div class="time-block">
                      <p class="time-label">Start</p>
                      <p class="time-value">{{ b.startTime | date:'MMM d' }}</p>
                      <p class="time-sub">{{ b.startTime | date:'h:mm a' }}</p>
                    </div>
                    <div class="time-arrow"><i class="fa-solid fa-arrow-right"></i></div>
                    <div class="time-block">
                      <p class="time-label">End</p>
                      <p class="time-value">{{ b.endTime | date:'MMM d' }}</p>
                      <p class="time-sub">{{ b.endTime | date:'h:mm a' }}</p>
                    </div>
                  </div>
                  <div class="booking-meta">
                    <span><i class="fa-solid fa-location-dot"></i> Lot #{{ b.lotId }}</span>
                    <span><i class="fa-solid fa-circle-parking"></i> Spot #{{ b.spotId }}</span>
                    @if (b.totalAmount) { <span><i class="fa-solid fa-indian-rupee-sign"></i> {{ b.totalAmount }}</span> }
                  </div>
                </div>
                <div class="booking-card-right">
                  <span class="status-badge" [class]="getStatusClass(b.status)">{{ b.status }}</span>
                  <div class="booking-actions" (click)="$event.stopPropagation()">
                    @if (!auth.isAdmin() && !auth.isManager()) {
                      @if (b.status === 'RESERVED') {
                        <button class="btn btn-success btn-sm" (click)="checkIn(b.bookingId)">
                          <i class="fa-solid fa-right-to-bracket"></i> Check In
                        </button>
                        <button class="btn btn-danger btn-sm" (click)="cancel(b.bookingId)">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      }
                      @if (b.status === 'ACTIVE') {
                        <button class="btn btn-primary btn-sm" (click)="checkOut(b.bookingId)">
                          <i class="fa-solid fa-right-from-bracket"></i> Check Out
                        </button>
                      }
                    }
                  </div>
                  <p class="booked-on">Booked {{ b.createdAt | date:'MMM d, y' }}</p>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 28px; flex-wrap: wrap; }
    .page-header h1 { font-size: 32px; }
    .filter-tabs { display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap; }
    .filter-tab { padding: 8px 18px; border-radius: 50px; border: 1px solid var(--border-light); background: rgba(255,255,255,0.04); color: var(--text-secondary); font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 8px; font-family: inherit; }
    .filter-tab:hover,.filter-tab.active { border-color: var(--primary); background: rgba(108,99,255,0.12); color: #8b85ff; }
    .tab-count { background: rgba(108,99,255,0.2); color: #8b85ff; border-radius: 20px; padding: 1px 8px; font-size: 11px; }
    .bookings-list { display: flex; flex-direction: column; gap: 14px; }
    .booking-card { display: grid; grid-template-columns: 140px 1fr auto; gap: 20px; align-items: center; padding: 20px 24px; background: var(--gradient-card); border: 1px solid var(--border-light); border-radius: var(--radius-lg); cursor: pointer; transition: all 0.2s; }
    .booking-card:hover { border-color: var(--border); transform: translateX(4px); box-shadow: var(--shadow-md); }
    .booking-num { font-size: 12px; color: var(--text-muted); margin-bottom: 4px; }
    .booking-plate-big { font-size: 20px; font-weight: 800; color: var(--text-primary); font-family: 'Space Grotesk', sans-serif; letter-spacing: 1px; }
    .booking-type-badge { margin-top: 6px; font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .booking-time-row { display: flex; align-items: center; gap: 16px; margin-bottom: 10px; }
    .time-block { text-align: center; }
    .time-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); }
    .time-value { font-size: 15px; font-weight: 700; color: var(--text-primary); }
    .time-sub { font-size: 12px; color: var(--text-secondary); }
    .time-arrow { color: var(--text-muted); }
    .booking-meta { display: flex; gap: 16px; font-size: 12px; color: var(--text-secondary); flex-wrap: wrap; }
    .booking-meta span { display: flex; align-items: center; gap: 5px; }
    .booking-card-right { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
    .status-badge { padding: 5px 14px; border-radius: 50px; font-size: 12px; font-weight: 700; }
    .status-RESERVED { background: rgba(245,166,35,0.15); color: var(--warning); }
    .status-ACTIVE   { background: rgba(46,213,115,0.15); color: var(--success); }
    .status-COMPLETED{ background: rgba(152,152,181,0.1); color: var(--text-secondary); }
    .status-CANCELLED{ background: rgba(255,71,87,0.15); color: var(--danger); }
    .booking-actions { display: flex; gap: 8px; }
    .booked-on { font-size: 11px; color: var(--text-muted); }
    @media (max-width: 768px) { .booking-card { grid-template-columns: 1fr; } }
  `]
})
export class BookingListComponent implements OnInit {
  bookings = signal<Booking[]>([]);
  loading = signal(true);
  activeFilter = signal('ALL');

  tabs = [
    { label: 'All', value: 'ALL' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Reserved', value: 'RESERVED' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Cancelled', value: 'CANCELLED' }
  ];

  filtered = signal<Booking[]>([]);

  constructor(private bookingService: BookingService, public auth: AuthService) {}

  ngOnInit() { this.load(); }

  load() {
    const ob = (this.auth.isAdmin() || this.auth.isManager()) ? this.bookingService.getAllBookings() : this.bookingService.getMyBookings();
    ob.subscribe({
      next: b => { this.bookings.set(b); this.setFilter(this.activeFilter()); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  setFilter(f: string) {
    this.activeFilter.set(f);
    this.filtered.set(f === 'ALL' ? this.bookings() : this.bookings().filter(b => b.status === f));
  }

  getCount(f: string) { return f === 'ALL' ? this.bookings().length : this.bookings().filter(b => b.status === f).length; }

  getStatusClass(s: string) { return `status-badge status-${s}`; }

  checkIn(id: number) { this.bookingService.checkIn(id).subscribe({ next: () => this.load() }); }
  checkOut(id: number) { this.bookingService.checkOut(id).subscribe({ next: () => this.load() }); }
  cancel(id: number) { if (confirm('Cancel this booking?')) this.bookingService.cancelBooking(id).subscribe({ next: () => this.load() }); }
}
