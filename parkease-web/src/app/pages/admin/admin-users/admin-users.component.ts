import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { User } from '../../../core/models/models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <div class="page-header animate-fade-up">
          <div>
            <p class="overline" style="margin-bottom:8px"><i class="fa-solid fa-users"></i> User Management</p>
            <h1>Manage Users</h1>
            <p style="color:var(--text-secondary);margin-top:6px">Suspend, reactivate, or view drivers and managers.</p>
          </div>
        </div>

        <div class="card animate-fade-up" style="animation-delay: 0.1s;">
          <div class="tabs" style="display:flex; gap:16px; margin-bottom: 24px; border-bottom: 1px solid var(--border-light); padding-bottom: 12px;">
            <button class="btn" [class.btn-primary]="selectedRole() === 'DRIVER'" [class.btn-outline]="selectedRole() !== 'DRIVER'" (click)="setRole('DRIVER')">Drivers</button>
            <button class="btn" [class.btn-primary]="selectedRole() === 'LOT_MANAGER'" [class.btn-outline]="selectedRole() !== 'LOT_MANAGER'" (click)="setRole('LOT_MANAGER')">Lot Managers</button>
          </div>

          @if (loading()) {
            <div class="loading-overlay"><div class="spinner"></div></div>
          } @else if (users().length === 0) {
            <div class="empty-state">
              <i class="fa-solid fa-user-slash"></i>
              <p>No users found for this role.</p>
            </div>
          } @else {
            <div class="table-responsive">
              <table class="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (user of users(); track user.userId) {
                    <tr>
                      <td>#{{ user.userId }}</td>
                      <td style="font-weight: 600;">{{ user.name || user['fullName'] }}</td>
                      <td>{{ user.email }}</td>
                      <td>
                        <span class="badge" [class.badge-success]="user.isActive !== false" [class.badge-danger]="user.isActive === false">
                          {{ user.isActive !== false ? 'Active' : 'Suspended' }}
                        </span>
                      </td>
                      <td>
                        @if (user.isActive !== false) {
                          <button class="btn btn-ghost btn-sm" (click)="suspendUser(user.userId!)" title="Suspend"><i class="fa-solid fa-ban"></i></button>
                        } @else {
                          <button class="btn btn-ghost btn-sm" (click)="reactivateUser(user.userId!)" title="Reactivate"><i class="fa-solid fa-check"></i></button>
                        }
                      </td>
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
export class AdminUsersComponent implements OnInit {
  users = signal<User[]>([]);
  loading = signal(true);
  selectedRole = signal('DRIVER');

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadUsers();
  }

  setRole(role: string) {
    this.selectedRole.set(role);
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.adminService.getUsers(this.selectedRole()).subscribe({
      next: (data) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  suspendUser(id: number) {
    this.adminService.suspendUser(id).subscribe(() => this.loadUsers());
  }

  reactivateUser(id: number) {
    this.adminService.reactivateUser(id).subscribe(() => this.loadUsers());
  }
}
