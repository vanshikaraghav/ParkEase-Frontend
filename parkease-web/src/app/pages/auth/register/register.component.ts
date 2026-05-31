import { Component, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="auth-page">
      <div class="auth-bg">
        <div class="auth-orb auth-orb-1"></div>
        <div class="auth-orb auth-orb-2"></div>
      </div>
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <a routerLink="/" class="auth-logo">
              <div class="logo-icon"><i class="fa-solid fa-square-parking"></i></div>
              <span>ParkEase</span>
            </a>
            <h1>Create your account</h1>
            <p>Start parking smarter today — it's free</p>
          </div>

          @if (error()) {
            <div class="alert alert-error">
              <i class="fa-solid fa-circle-exclamation"></i> {{ error() }}
            </div>
          }
          @if (success()) {
            <div class="alert alert-success">
              <i class="fa-solid fa-circle-check"></i> Account created! Redirecting...
            </div>
          }

          <form (ngSubmit)="register()" #f="ngForm">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <div class="input-icon-wrap">
                <i class="fa-solid fa-user input-icon"></i>
                <input class="form-input input-with-icon" type="text" [(ngModel)]="name"
                  name="name" placeholder="John Doe" required />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <div class="input-icon-wrap">
                <i class="fa-solid fa-envelope input-icon"></i>
                <input #emailModel="ngModel" class="form-input input-with-icon" type="email" [(ngModel)]="email"
                  name="email" placeholder="you@example.com" required [pattern]="emailPattern" />
              </div>
              @if (emailModel.invalid && emailModel.touched && email) {
                <div style="color: #ff4a4a; font-size: 12px; margin-top: 4px;">
                  Please enter your email in the correct format (e.g. example&#64;gmail.com)
                </div>
              }
            </div>
            <div class="form-group">
              <label class="form-label">Phone (optional)</label>
              <div class="input-icon-wrap">
                <i class="fa-solid fa-phone input-icon"></i>
                <input class="form-input input-with-icon" type="tel" [(ngModel)]="phone"
                  name="phone" placeholder="+91 98765 43210" />
              </div>
            </div>
            <div class="form-group" *ngIf="role === 'DRIVER'">
              <label class="form-label">Vehicle Plate (optional)</label>
              <div class="input-icon-wrap">
                <i class="fa-solid fa-car-side input-icon"></i>
                <input class="form-input input-with-icon" type="text" [(ngModel)]="vehiclePlate"
                  name="vehiclePlate" placeholder="XYZ-1234" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <div class="input-icon-wrap">
                <i class="fa-solid fa-lock input-icon"></i>
                <input class="form-input input-with-icon" [type]="showPwd() ? 'text' : 'password'"
                  [(ngModel)]="password" name="password" placeholder="Min. 8 characters" required 
                  [disabled]="!!emailModel.invalid" />
                <button type="button" class="toggle-pwd" (click)="togglePwd()" [disabled]="!!emailModel.invalid">
                  <i class="fa-solid" [class.fa-eye]="!showPwd()" [class.fa-eye-slash]="showPwd()"></i>
                </button>
              </div>
            </div>

            <div class="role-select">
              <label class="form-label">I am a...</label>
              <div class="role-options">
                @for (r of roles; track r.value) {
                  <label class="role-option" [class.selected]="role === r.value">
                    <input type="radio" [(ngModel)]="role" name="role" [value]="r.value" />
                    <i [class]="r.icon"></i>
                    <span>{{ r.label }}</span>
                  </label>
                }
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg submit-btn" [attr.disabled]="loading() ? true : null">
              @if (loading()) { <div class="btn-spinner"></div> } @else { <i class="fa-solid fa-user-plus"></i> }
              {{ loading() ? 'Creating account...' : 'Create Account' }}
            </button>
          </form>

          <div class="auth-footer">
            Already have an account?
            <a routerLink="/auth/login" class="auth-link">Sign in instead</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; padding: 80px 0 40px; }
    .auth-bg { position: absolute; inset: 0; background: var(--gradient-hero); }
    .auth-orb { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.15; }
    .auth-orb-1 { width: 500px; height: 500px; background: #6c63ff; top: -100px; left: -100px; }
    .auth-orb-2 { width: 350px; height: 350px; background: #00d4aa; bottom: -50px; right: -50px; }
    .auth-container { position: relative; z-index: 1; width: 100%; max-width: 460px; padding: 24px; }
    .auth-card {
      background: rgba(22,24,34,0.9); border: 1px solid rgba(108,99,255,0.2);
      border-radius: var(--radius-xl); padding: 40px; backdrop-filter: blur(20px);
      box-shadow: 0 32px 80px rgba(0,0,0,0.5); animation: fadeUp 0.5s ease;
    }
    .auth-header { text-align: center; margin-bottom: 28px; }
    .auth-logo { display: inline-flex; align-items: center; gap: 10px; font-size: 22px; font-weight: 800; font-family: 'Space Grotesk', sans-serif; color: #f0f0ff; text-decoration: none; margin-bottom: 20px; }
    .auth-logo .logo-icon { width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg,#6c63ff,#00d4aa); display: flex; align-items: center; justify-content: center; font-size: 16px; color: #fff; }
    .auth-header h1 { font-size: 24px; color: #f0f0ff; margin-bottom: 6px; }
    .auth-header p { font-size: 14px; color: #9898b5; }
    .input-icon-wrap { position: relative; }
    .input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #5a5a7a; font-size: 14px; }
    .input-with-icon { padding-left: 40px !important; }
    .toggle-pwd { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #5a5a7a; cursor: pointer; }
    .role-select { margin-bottom: 20px; }
    .role-options { display: grid; grid-template-columns: repeat(3,1fr); gap: 10px; margin-top: 8px; }
    .role-option {
      display: flex; flex-direction: column; align-items: center; gap: 6px;
      padding: 14px 8px; border-radius: var(--radius-md);
      border: 1px solid var(--border-light); cursor: pointer;
      background: rgba(255,255,255,0.03); transition: all 0.2s;
      font-size: 12px; font-weight: 600; color: #9898b5;
    }
    .role-option input { display: none; }
    .role-option i { font-size: 20px; }
    .role-option.selected { border-color: var(--primary); background: rgba(108,99,255,0.12); color: #8b85ff; }
    .submit-btn { width: 100%; justify-content: center; }
    .btn-spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
    .auth-footer { text-align: center; margin-top: 24px; font-size: 14px; color: #9898b5; }
    .auth-link { color: #8b85ff; font-weight: 600; margin-left: 4px; }
    .form-input:disabled { background-color: rgba(255,255,255,0.05) !important; cursor: not-allowed; opacity: 0.6; border-color: rgba(255,255,255,0.1) !important; }
    .toggle-pwd:disabled { cursor: not-allowed; opacity: 0.5; }
  `]
})
export class RegisterComponent {
  name = ''; email = ''; phone = ''; password = ''; role = 'DRIVER'; vehiclePlate = '';
  emailPattern = '^[a-zA-Z0-9._%+-]+@gmail\\.com$';
  loading = signal(false); error = signal(''); success = signal(false);
  showPwd = signal(false);
  togglePwd() { this.showPwd.update(v => !v); }

  roles = [
    { value: 'DRIVER', label: 'Driver', icon: 'fa-solid fa-car' },
    { value: 'LOT_MANAGER', label: 'Manager', icon: 'fa-solid fa-building' },
    { value: 'ADMIN', label: 'Admin', icon: 'fa-solid fa-shield' }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  register() {
    if (!this.name || !this.email || !this.password) { this.error.set('Please fill in required fields'); return; }
    this.loading.set(true); this.error.set('');
    this.authService.register({fullName: this.name, email: this.email, password: this.password, phone: this.phone, role: this.role, vehiclePlate: this.vehiclePlate }).subscribe({
      next: () => { this.success.set(true); setTimeout(() => this.router.navigate(['/dashboard']), 1000); },
      error: (e) => { this.error.set(e.error?.message || 'Registration failed. Please try again.'); this.loading.set(false); }
    });
  }
}
