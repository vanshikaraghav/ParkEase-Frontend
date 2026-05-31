import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm" style="max-width:720px">
        <div class="animate-fade-up">
          <!-- Profile Header -->
          <div class="profile-hero card" style="margin-bottom:24px">
            <div class="profile-avatar-wrap">
              <div class="profile-avatar">{{ initials() }}</div>
              <div class="avatar-ring"></div>
            </div>
            <div class="profile-meta">
              <h1 style="font-size:26px;margin-bottom:4px">{{ auth.user()?.name }}</h1>
              <p style="color:var(--text-secondary);font-size:14px">{{ auth.user()?.email }}</p>
              <div style="margin-top:10px;display:flex;gap:8px">
                <span class="badge badge-primary">{{ auth.user()?.role }}</span>
                @if (auth.user()?.phone) { <span class="badge badge-muted"><i class="fa-solid fa-phone"></i> {{ auth.user()?.phone }}</span> }
              </div>
            </div>
          </div>

          <!-- Edit Form -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title"><i class="fa-solid fa-user-pen" style="color:var(--primary-light)"></i> Edit Profile</h3>
            </div>

            @if (success()) { <div class="alert alert-success"><i class="fa-solid fa-circle-check"></i> Profile updated successfully!</div> }
            @if (error()) { <div class="alert alert-error"><i class="fa-solid fa-circle-exclamation"></i> {{ error() }}</div> }

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <div class="input-icon-wrap">
                  <i class="fa-solid fa-user input-icon"></i>
                  <input class="form-input" style="padding-left:40px" [(ngModel)]="name" placeholder="Your full name" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Phone Number</label>
                <div class="input-icon-wrap">
                  <i class="fa-solid fa-phone input-icon"></i>
                  <input class="form-input" style="padding-left:40px" [(ngModel)]="phone" placeholder="+91 98765 43210" />
                </div>
              </div>
            </div>
            @if (auth.user()?.role === 'DRIVER') {
              <div class="form-group">
                <label class="form-label">Vehicle Plate Number</label>
                <div class="input-icon-wrap">
                  <i class="fa-solid fa-car-side input-icon"></i>
                  <input class="form-input" style="padding-left:40px" [(ngModel)]="vehiclePlate" placeholder="MH01AB1234" />
                </div>
              </div>
            }

            <div class="form-group">
              <label class="form-label">Email Address</label>
              <div class="input-icon-wrap">
                <i class="fa-solid fa-envelope input-icon"></i>
                <input class="form-input" style="padding-left:40px;opacity:0.6" [value]="auth.user()?.email" disabled />
              </div>
              <p style="font-size:12px;color:var(--text-muted);margin-top:6px">Email cannot be changed</p>
            </div>

            <div style="display:flex;gap:12px;flex-wrap:wrap">
              <button class="btn btn-primary" (click)="save()" [disabled]="saving()">
                @if (saving()) { <div class="btn-spinner-sm"></div> } @else { <i class="fa-solid fa-save"></i> }
                {{ saving() ? 'Saving...' : 'Save Changes' }}
              </button>
              <button class="btn btn-ghost" (click)="reset()">
                <i class="fa-solid fa-rotate-left"></i> Reset
              </button>
            </div>
          </div>

          <!-- Danger Zone -->
          <div class="card danger-zone" style="margin-top:20px">
            <h3 class="card-title" style="color:var(--danger);margin-bottom:16px">
              <i class="fa-solid fa-triangle-exclamation"></i> Danger Zone
            </h3>
            <div class="danger-row">
              <div>
                <p style="font-weight:600;color:var(--text-primary)">Sign out everywhere</p>
                <p style="font-size:13px;color:var(--text-secondary)">Log out from this session</p>
              </div>
              <button class="btn btn-danger" (click)="auth.logout()">
                <i class="fa-solid fa-right-from-bracket"></i> Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-hero { display: flex; align-items: center; gap: 28px; padding: 32px; flex-wrap: wrap; }
    .profile-avatar-wrap { position: relative; }
    .profile-avatar { width: 90px; height: 90px; border-radius: 50%; background: var(--gradient-primary); display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 800; color: #fff; position: relative; z-index: 1; }
    .avatar-ring { position: absolute; inset: -4px; border-radius: 50%; border: 2px solid rgba(108,99,255,0.3); animation: pulse-glow 3s ease-in-out infinite; }
    .profile-meta { flex: 1; }
    .input-icon-wrap { position: relative; }
    .input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 14px; }
    .btn-spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
    .danger-zone { border-color: rgba(255,71,87,0.2); }
    .danger-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  `]
})
export class ProfileComponent implements OnInit {
  name = ''; phone = ''; vehiclePlate = '';
  saving = signal(false); success = signal(false); error = signal('');

  initials() {
    const n = this.auth.user()?.name || '';
    return n.split(' ').map((x: string) => x[0]).join('').toUpperCase().slice(0, 2);
  }

  constructor(public auth: AuthService) {}

  ngOnInit() { this.reset(); }

  reset() { 
    this.name = this.auth.user()?.name || ''; 
    this.phone = this.auth.user()?.phone || ''; 
    this.vehiclePlate = this.auth.user()?.vehiclePlate || '';
  }

  save() {
    this.saving.set(true); this.success.set(false); this.error.set('');
    const sanitizedPlate = this.vehiclePlate.toUpperCase().replace(/\s+/g, '');
    this.auth.updateProfile({ fullName: this.name, phone: this.phone, vehiclePlate: sanitizedPlate }).subscribe({
      next: () => { this.saving.set(false); this.success.set(true); setTimeout(() => this.success.set(false), 3000); },
      error: e => { this.error.set(e.error?.message || 'Update failed'); this.saving.set(false); }
    });
  }
}
