import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-audit',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <div class="page-header animate-fade-up">
          <div>
            <p class="overline" style="margin-bottom:8px"><i class="fa-solid fa-list-check"></i> System Logs</p>
            <h1>Audit Trail</h1>
            <p style="color:var(--text-secondary);margin-top:6px">Review all critical actions performed on the platform.</p>
          </div>
        </div>

        <div class="card animate-fade-up" style="animation-delay: 0.1s;">
          @if (loading()) {
            <div class="loading-overlay"><div class="spinner"></div></div>
          } @else if (logs().length === 0) {
            <div class="empty-state">
              <i class="fa-solid fa-clipboard-list"></i>
              <p>No audit logs available yet.</p>
            </div>
          } @else {
            <div class="table-responsive">
              <table class="table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Actor ID</th>
                    <th>Role</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  @for (log of logs(); track log.id) {
                    <tr>
                      <td style="white-space: nowrap; font-size: 13px; color: var(--text-secondary);">{{ log.timestamp | date:'MMM d, y h:mm a' }}</td>
                      <td style="font-weight: 600;">
                        <span class="badge" style="background: rgba(108, 99, 255, 0.1); color: var(--primary);">{{ log.action }}</span>
                      </td>
                      <td>#{{ log.actorId }}</td>
                      <td>{{ log.actorRole }}</td>
                      <td style="font-size: 13px;">{{ log.details }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .table { width: 100%; border-collapse: collapse; }
    .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid var(--border-light); }
    .table th { color: var(--text-secondary); font-weight: 600; font-size: 13px; text-transform: uppercase; }
  `]
})
export class AdminAuditComponent implements OnInit {
  logs = signal<any[]>([]);
  loading = signal(true);

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.adminService.getAuditLogs().subscribe({
      next: (data) => {
        this.logs.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
