import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-broadcast',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <div class="page-header animate-fade-up">
          <div>
            <p class="overline" style="margin-bottom:8px"><i class="fa-solid fa-bullhorn"></i> Notifications</p>
            <h1>Send Broadcast</h1>
            <p style="color:var(--text-secondary);margin-top:6px">Send platform-wide alerts to users.</p>
          </div>
        </div>

        <div class="card animate-fade-up" style="max-width: 600px;">
          @if (success()) {
            <div class="alert alert-success" style="margin-bottom: 20px;">
              <i class="fa-solid fa-check-circle"></i> Broadcast sent successfully!
            </div>
          }

          <form (ngSubmit)="sendBroadcast()">
            <div class="form-group">
              <label>Target Audience</label>
              <select class="form-control" [(ngModel)]="targetRole" name="targetRole" required>
                <option value="ALL">All Users</option>
                <option value="DRIVER">Drivers</option>
                <option value="LOT_MANAGER">Lot Managers</option>
              </select>
            </div>

            <div class="form-group">
              <label>Subject</label>
              <input type="text" class="form-control" [(ngModel)]="subject" name="subject" required placeholder="Notification Subject">
            </div>

            <div class="form-group">
              <label>Message</label>
              <textarea class="form-control" [(ngModel)]="message" name="message" rows="5" required placeholder="Type your broadcast message here..."></textarea>
            </div>

            <button type="submit" class="btn btn-primary" [disabled]="loading() || !subject || !message">
              @if (loading()) { <i class="fa-solid fa-spinner fa-spin"></i> Sending... }
              @else { <i class="fa-solid fa-paper-plane"></i> Send Broadcast }
            </button>
          </form>
        </div>
      </div>
    </div>
  `
})
export class AdminBroadcastComponent {
  targetRole = 'ALL';
  subject = '';
  message = '';
  loading = signal(false);
  success = signal(false);

  constructor(private adminService: AdminService) {}

  sendBroadcast() {
    if (!this.subject || !this.message) return;
    this.loading.set(true);
    this.success.set(false);
    this.adminService.sendBroadcast(this.subject, this.message, this.targetRole).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        this.subject = '';
        this.message = '';
        setTimeout(() => this.success.set(false), 3000);
      },
      error: () => this.loading.set(false)
    });
  }
}
