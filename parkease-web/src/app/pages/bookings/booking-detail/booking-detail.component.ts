import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingService } from '../../../core/services/booking.service';
import { PaymentService } from '../../../core/services/payment.service';
import { AuthService } from '../../../core/services/auth.service';
import { Booking, Payment } from '../../../core/models/models';

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm" style="max-width:760px">
        <a routerLink="/bookings" class="back-link"><i class="fa-solid fa-arrow-left"></i> Back to Bookings</a>

        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (booking()) {
          <div class="animate-fade-up">
            <!-- Header -->
            <div class="detail-header card" style="margin-bottom:20px">
              <div class="detail-header-top">
                <div>
                  <p style="font-size:12px;color:var(--text-muted);margin-bottom:4px">BOOKING #{{ booking()!.bookingId }}</p>
                  <h1 style="font-size:28px;margin-bottom:8px">{{ booking()!.vehiclePlate }}</h1>
                  <p style="color:var(--text-secondary);font-size:14px">
                    <i class="fa-solid fa-tag"></i> {{ booking()!.bookingType | titlecase }} &nbsp;·&nbsp;
                    <i class="fa-solid fa-car"></i> {{ booking()!.vehicleType }}
                  </p>
                </div>
                <span class="big-status" [class]="'big-status-' + booking()!.status">
                  {{ booking()!.status }}
                </span>
              </div>
            </div>

            <!-- Timeline -->
            <div class="card" style="margin-bottom:20px">
              <h3 class="card-title" style="margin-bottom:20px">
                <i class="fa-solid fa-timeline" style="color:var(--primary-light)"></i> Booking Timeline
              </h3>
              <div class="timeline">
                <div class="tl-item" [class.done]="true">
                  <div class="tl-dot done"><i class="fa-solid fa-check"></i></div>
                  <div class="tl-content">
                    <p class="tl-title">Booking Created</p>
                    <p class="tl-time">{{ booking()!.createdAt | date:'MMM d, y h:mm a' }}</p>
                  </div>
                </div>
                <div class="tl-item" [class.done]="booking()!.checkInTime">
                  <div class="tl-dot" [class.done]="booking()!.checkInTime">
                    <i class="fa-solid" [class.fa-check]="booking()!.checkInTime" [class.fa-clock]="!booking()!.checkInTime"></i>
                  </div>
                  <div class="tl-content">
                    <p class="tl-title">Scheduled Start</p>
                    <p class="tl-time">{{ booking()!.startTime | date:'MMM d, y h:mm a' }}</p>
                    @if (booking()!.checkInTime) { <p class="tl-note">Checked in: {{ booking()!.checkInTime | date:'h:mm a' }}</p> }
                  </div>
                </div>
                <div class="tl-item" [class.done]="booking()!.checkOutTime">
                  <div class="tl-dot" [class.done]="booking()!.checkOutTime">
                    <i class="fa-solid" [class.fa-check]="booking()!.checkOutTime" [class.fa-flag-checkered]="!booking()!.checkOutTime"></i>
                  </div>
                  <div class="tl-content">
                    <p class="tl-title">Scheduled End</p>
                    <p class="tl-time">{{ booking()!.endTime | date:'MMM d, y h:mm a' }}</p>
                    @if (booking()!.checkOutTime) { <p class="tl-note">Checked out: {{ booking()!.checkOutTime | date:'h:mm a' }}</p> }
                  </div>
                </div>
              </div>
            </div>

            <!-- Details Grid -->
            <div class="grid-2" style="margin-bottom:20px">
              <div class="card">
                <h3 class="card-title" style="margin-bottom:16px"><i class="fa-solid fa-info-circle" style="color:var(--accent)"></i> Details</h3>
                <div class="detail-rows">
                  <div class="detail-row"><span>Lot ID</span><span>#{{ booking()!.lotId }}</span></div>
                  <div class="detail-row"><span>Spot ID</span><span>#{{ booking()!.spotId }}</span></div>
                  <div class="detail-row"><span>Price/hr</span><span>₹{{ booking()!.pricePerHour }}</span></div>
                  @if (booking()!.totalAmount) {
                    <div class="detail-row total"><span>Total Fare</span><span>₹{{ booking()!.totalAmount }}</span></div>
                  }
                  @if (booking()!.cancellationReason) {
                    <div class="detail-row"><span>Cancel Reason</span><span style="color:var(--danger)">{{ booking()!.cancellationReason }}</span></div>
                  }
                </div>
              </div>

              <!-- Payment -->
              <div class="card">
                <h3 class="card-title" style="margin-bottom:16px"><i class="fa-solid fa-receipt" style="color:var(--warning)"></i> Payment</h3>
                @if (payment()) {
                  <div class="detail-rows">
                    <div class="detail-row"><span>Status</span>
                      <span class="badge" [class]="getPayBadge(payment()!.status)">{{ payment()!.status }}</span>
                    </div>
                    <div class="detail-row"><span>Method</span><span>{{ payment()!.paymentMethod }}</span></div>
                    <div class="detail-row"><span>Ref</span><span style="font-size:12px;font-family:monospace">{{ payment()!.transactionRef }}</span></div>
                    <div class="detail-row total"><span>Amount</span><span>₹{{ payment()!.amount }}</span></div>
                  </div>
                } @else if (booking()!.status === 'COMPLETED') {
                  <div class="empty-state" style="padding:20px">
                    <i class="fa-solid fa-receipt"></i>
                    <p style="font-size:13px">No payment recorded yet</p>
                  </div>
                } @else {
                  <div class="empty-state" style="padding:20px">
                    <i class="fa-solid fa-clock"></i>
                    <p style="font-size:13px">Payment after checkout</p>
                  </div>
                }
              </div>
            </div>

            <!-- Actions -->
            <div class="card">
              <h3 class="card-title" style="margin-bottom:16px">Actions</h3>
              <div style="display:flex;gap:12px;flex-wrap:wrap">
                @if (!auth.isAdmin() && !auth.isManager()) {
                  @if (booking()!.status === 'RESERVED') {
                    <button class="btn btn-success" (click)="checkIn()">
                      <i class="fa-solid fa-right-to-bracket"></i> Check In
                    </button>
                    <button class="btn btn-danger" (click)="cancel()">
                      <i class="fa-solid fa-xmark"></i> Cancel Booking
                    </button>
                  }
                  @if (booking()!.status === 'ACTIVE') {
                    <button class="btn btn-primary" (click)="checkOut()">
                      <i class="fa-solid fa-right-from-bracket"></i> Check Out &amp; Pay
                    </button>
                  }
                  @if (booking()!.status === 'COMPLETED' && !payment()) {
                    <div style="display:flex;gap:12px;align-items:center;width:100%;margin-bottom:12px">
                      <select [(ngModel)]="paymentMethod" class="form-control" style="width:200px;background:var(--bg-700);border:1px solid var(--border-light);color:var(--text-primary);padding:10px 16px;border-radius:var(--radius-md)">
                        <option value="UPI">UPI</option>
                        <option value="CASH">Cash</option>
                        <option value="CARD">Credit/Debit Card</option>
                        <option value="WALLET">Wallet</option>
                      </select>
                      <button class="btn btn-primary" (click)="pay()">
                        <i class="fa-solid fa-wallet"></i> Pay ₹{{ booking()!.totalAmount }}
                      </button>
                    </div>
                  }
                } @else {
                  <div class="alert" style="background:rgba(108,99,255,0.08);border:1px solid rgba(108,99,255,0.2);border-radius:var(--radius-md);padding:12px 16px;color:var(--text-secondary);font-size:13px;display:flex;align-items:center;gap:8px">
                    <i class="fa-solid fa-eye" style="color:var(--primary-light)"></i>
                    View-only mode — only the booking owner can perform actions.
                  </div>
                }
                <a routerLink="/bookings" class="btn btn-ghost">
                  <i class="fa-solid fa-arrow-left"></i> Back to List
                </a>
              </div>
              @if (actionMsg()) {
                <div class="alert alert-success" style="margin-top:14px">
                  <i class="fa-solid fa-circle-check"></i> {{ actionMsg() }}
                </div>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .back-link { display: inline-flex; align-items: center; gap: 8px; color: var(--text-secondary); font-size: 14px; margin-bottom: 24px; transition: color 0.2s; }
    .back-link:hover { color: var(--primary-light); }
    .detail-header-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .big-status { padding: 8px 20px; border-radius: 50px; font-size: 14px; font-weight: 800; letter-spacing: 0.5px; }
    .big-status-RESERVED { background: rgba(245,166,35,0.15); color: var(--warning); }
    .big-status-ACTIVE   { background: rgba(46,213,115,0.15); color: var(--success); }
    .big-status-COMPLETED{ background: rgba(152,152,181,0.1); color: var(--text-secondary); }
    .big-status-CANCELLED{ background: rgba(255,71,87,0.15);  color: var(--danger); }
    .timeline { display: flex; flex-direction: column; gap: 0; }
    .tl-item { display: flex; gap: 16px; padding-bottom: 20px; position: relative; }
    .tl-item:not(:last-child)::before { content: ''; position: absolute; left: 15px; top: 28px; bottom: 0; width: 2px; background: var(--border-light); }
    .tl-item.done:not(:last-child)::before { background: var(--primary); }
    .tl-dot { width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--border-light); display: flex; align-items: center; justify-content: center; font-size: 12px; color: var(--text-muted); flex-shrink: 0; background: var(--bg-700); }
    .tl-dot.done { border-color: var(--primary); background: rgba(108,99,255,0.15); color: var(--primary-light); }
    .tl-title { font-size: 14px; font-weight: 600; color: var(--text-primary); }
    .tl-time { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
    .tl-note { font-size: 12px; color: var(--success); margin-top: 4px; }
    .detail-rows { display: flex; flex-direction: column; gap: 12px; }
    .detail-row { display: flex; justify-content: space-between; align-items: center; font-size: 14px; }
    .detail-row span:first-child { color: var(--text-secondary); }
    .detail-row span:last-child { font-weight: 600; color: var(--text-primary); }
    .detail-row.total { border-top: 1px solid var(--border-light); padding-top: 12px; margin-top: 4px; }
    .detail-row.total span { font-size: 16px; font-weight: 800; }
  `]
})
export class BookingDetailComponent implements OnInit {
  booking = signal<Booking | null>(null);
  payment = signal<Payment | null>(null);
  loading = signal(true);
  actionMsg = signal('');
  paymentMethod = 'UPI';

  constructor(private route: ActivatedRoute, private bookingService: BookingService,
              private paymentService: PaymentService, public auth: AuthService) {}

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.bookingService.getBookingById(id).subscribe({
      next: b => {
        this.booking.set(b); this.loading.set(false);
        this.paymentService.getPaymentByBooking(id).subscribe({ next: p => this.payment.set(p), error: () => {} });
      }
    });
  }

  reload() { const id = this.booking()!.bookingId; this.ngOnInit(); }

  checkIn() { this.bookingService.checkIn(this.booking()!.bookingId).subscribe({ next: b => { this.booking.set(b); this.actionMsg.set('Checked in successfully!'); } }); }
  checkOut() { this.bookingService.checkOut(this.booking()!.bookingId).subscribe({ next: b => { this.booking.set(b); this.actionMsg.set('Checked out! Fare: ₹' + b.totalAmount); } }); }
  cancel() { if (confirm('Cancel booking?')) this.bookingService.cancelBooking(this.booking()!.bookingId).subscribe({ next: b => { this.booking.set(b); this.actionMsg.set('Booking cancelled.'); } }); }

  pay() {
    this.paymentService.processPayment({ bookingId: this.booking()!.bookingId, amount: this.booking()!.totalAmount!, paymentMethod: this.paymentMethod }).subscribe({
      next: p => { this.payment.set(p); this.actionMsg.set('Payment successful! Ref: ' + p.transactionRef); }
    });
  }

  getPayBadge(s: string) {
    const m: any = { SUCCESS: 'badge badge-success', FAILED: 'badge badge-danger', REFUNDED: 'badge badge-warning', PENDING: 'badge badge-muted' };
    return m[s] || 'badge badge-muted';
  }
}
