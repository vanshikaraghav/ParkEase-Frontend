import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { Payment } from '../../core/models/models';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <div class="page-header animate-fade-up">
          <div>
            <h1>Payment History</h1>
            <p style="color:var(--text-secondary);margin-top:6px">All your parking transactions</p>
          </div>
        </div>

        <!-- Summary Cards -->
        <div class="grid-4 animate-fade-up" style="margin-bottom:28px;animation-delay:.1s">
          <div class="stat-card">
            <div class="stat-icon" style="background:rgba(108,99,255,0.15);color:#8b85ff"><i class="fa-solid fa-receipt"></i></div>
            <div><div class="stat-value">{{ payments().length }}</div><div class="stat-label">Total Transactions</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:rgba(46,213,115,0.15);color:#2ed573"><i class="fa-solid fa-circle-check"></i></div>
            <div><div class="stat-value">{{ successCount() }}</div><div class="stat-label">Successful</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:rgba(245,166,35,0.15);color:#f5a623"><i class="fa-solid fa-rotate-left"></i></div>
            <div><div class="stat-value">{{ refundCount() }}</div><div class="stat-label">Refunded</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:rgba(0,212,170,0.15);color:#00d4aa"><i class="fa-solid fa-wallet"></i></div>
            <div><div class="stat-value">₹{{ totalSpend() | number:'1.0-0' }}</div><div class="stat-label">{{ (auth.isAdmin() || auth.isManager()) ? 'Total Revenue' : 'Total Spent' }}</div></div>
          </div>
        </div>

        <!-- Payment Table -->
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (payments().length === 0) {
          <div class="empty-state">
            <i class="fa-solid fa-receipt"></i>
            <h3 style="font-size:18px;color:var(--text-primary);margin-bottom:8px">No payments yet</h3>
            <p>Your payment history will appear here after checkout</p>
            <a routerLink="/lots" class="btn btn-primary btn-sm" style="margin-top:16px">
              <i class="fa-solid fa-magnifying-glass"></i> Find Parking
            </a>
          </div>
        } @else {
          <div class="card animate-fade-up" style="padding:0;animation-delay:.2s">
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Booking</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th>Ref</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of payments(); track p.paymentId) {
                    <tr>
                      <td style="font-weight:700;color:var(--text-muted)">#{{ p.paymentId }}</td>
                      <td>
                        <a [routerLink]="['/bookings', p.bookingId]" class="booking-link">Booking #{{ p.bookingId }}</a>
                      </td>
                      <td>
                        <div class="method-badge">
                          <i class="fa-solid" [class.fa-mobile-screen]="p.paymentMethod==='UPI'"
                             [class.fa-credit-card]="p.paymentMethod==='CARD'"
                             [class.fa-wallet]="p.paymentMethod==='WALLET'"
                             [class.fa-money-bill]="p.paymentMethod==='CASH'"></i>
                          {{ p.paymentMethod }}
                        </div>
                      </td>
                      <td style="font-size:13px;color:var(--text-secondary)">{{ p.createdAt | date:'MMM d, y' }}</td>
                      <td>
                        <span class="badge" [class]="getBadge(p.status)">{{ p.status }}</span>
                      </td>
                      <td style="font-weight:700;font-size:15px;color:var(--text-primary)">₹{{ p.amount }}</td>
                      <td>
                        <span class="ref-code">{{ p.transactionRef ? p.transactionRef.slice(0,12) + '...' : '—' }}</span>
                      </td>
                      <td>
                        @if (p.status === 'SUCCESS') {
                          <button class="btn btn-ghost btn-sm" (click)="downloadReceipt(p)" title="Download Receipt">
                            <i class="fa-solid fa-download"></i>
                          </button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 28px; flex-wrap: wrap; }
    .page-header h1 { font-size: 32px; }
    .booking-link { color: var(--primary-light); font-weight: 600; font-size: 13px; }
    .booking-link:hover { text-decoration: underline; }
    .method-badge { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--text-secondary); }
    .ref-code { font-family: monospace; font-size: 12px; color: var(--text-muted); background: rgba(255,255,255,0.04); padding: 2px 8px; border-radius: 6px; }
  `]
})
export class PaymentsComponent implements OnInit {
  payments = signal<Payment[]>([]);
  loading = signal(true);
  successCount = signal(0);
  refundCount = signal(0);
  totalSpend = signal(0);

  constructor(private paymentService: PaymentService, public auth: AuthService) {}

  ngOnInit() {
    const req$ = (this.auth.isAdmin() || this.auth.isManager()) 
      ? this.paymentService.getAllPayments() 
      : this.paymentService.getMyPayments();
      
    req$.subscribe({
      next: p => {
        this.payments.set(p);
        this.successCount.set(p.filter(x => x.status === 'SUCCESS').length);
        this.refundCount.set(p.filter(x => x.status === 'REFUNDED').length);
        this.totalSpend.set(p.filter(x => x.status === 'SUCCESS').reduce((s, x) => s + x.amount, 0));
        this.loading.set(false);
      }, error: () => this.loading.set(false)
    });
  }

  getBadge(s: string) {
    const m: any = { SUCCESS: 'badge badge-success', FAILED: 'badge badge-danger', REFUNDED: 'badge badge-warning', PENDING: 'badge badge-muted' };
    return m[s] || 'badge badge-muted';
  }

  downloadReceipt(p: Payment) {
    const content = `
    ================================
    PARKEASE RECEIPT
    ================================
    Receipt No: ${p.paymentId}
    Booking No: ${p.bookingId}
    Date: ${new Date(p.createdAt).toLocaleString()}
    Payment Method: ${p.paymentMethod}
    Transaction Ref: ${p.transactionRef}
    Amount Paid: INR ${p.amount}
    Status: ${p.status}
    ================================
    Thank you for using ParkEase!
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ParkEase_Receipt_${p.paymentId}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
