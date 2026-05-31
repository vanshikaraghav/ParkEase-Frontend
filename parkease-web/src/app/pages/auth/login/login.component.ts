import { Component, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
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
          <!-- Header -->
          <div class="auth-header">
            <a routerLink="/" class="auth-logo">
              <div class="logo-icon"><i class="fa-solid fa-square-parking"></i></div>
              <span>ParkEase</span>
            </a>
            <h1>Welcome back</h1>
            <p>Sign in to your account to continue</p>
          </div>

          <!-- Error -->
          @if (error()) {
            <div class="alert alert-error">
              <i class="fa-solid fa-circle-exclamation"></i> {{ error() }}
            </div>
          }

          <!-- Form -->
          <form (ngSubmit)="login()" #f="ngForm">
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
              <label class="form-label">Password</label>
              <div class="input-icon-wrap">
                <i class="fa-solid fa-lock input-icon"></i>
                <input class="form-input input-with-icon" [type]="showPwd() ? 'text' : 'password'"
                  [(ngModel)]="password" name="password" placeholder="••••••••" required 
                  [disabled]="!!emailModel.invalid" />
                <button type="button" class="toggle-pwd" (click)="togglePwd()" [disabled]="!!emailModel.invalid">
                  <i class="fa-solid" [class.fa-eye]="!showPwd()" [class.fa-eye-slash]="showPwd()"></i>
                </button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-lg submit-btn" [attr.disabled]="loading() ? true : null">
              @if (loading()) { <div class="btn-spinner"></div> } @else {
                <i class="fa-solid fa-right-to-bracket"></i>
              }
              {{ loading() ? 'Signing in...' : 'Sign In' }}
            </button>
            <div class="divider"><span>OR</span></div>
            <a href="http://localhost:8080/oauth2/authorization/google" class="btn btn-google btn-lg submit-btn">
              <i class="fa-brands fa-google"></i> Sign in with Google
            </a>
          </form>

          <div class="auth-footer">
            Don't have an account?
            <a routerLink="/auth/register" class="auth-link">Create one for free</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
    .auth-bg { position: absolute; inset: 0; background: var(--gradient-hero); }
    .auth-orb { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.15; }
    .auth-orb-1 { width: 500px; height: 500px; background: #6c63ff; top: -100px; right: -100px; }
    .auth-orb-2 { width: 350px; height: 350px; background: #00d4aa; bottom: -50px; left: -50px; }
    .auth-container { position: relative; z-index: 1; width: 100%; max-width: 440px; padding: 24px; }
    .auth-card {
      background: rgba(22,24,34,0.9); border: 1px solid rgba(108,99,255,0.2);
      border-radius: var(--radius-xl); padding: 40px; backdrop-filter: blur(20px);
      box-shadow: 0 32px 80px rgba(0,0,0,0.5); animation: fadeUp 0.5s ease;
    }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .auth-logo {
      display: inline-flex; align-items: center; gap: 10px;
      font-size: 22px; font-weight: 800; font-family: 'Space Grotesk', sans-serif;
      color: #f0f0ff; text-decoration: none; margin-bottom: 24px;
    }
    .auth-logo .logo-icon {
      width: 36px; height: 36px; border-radius: 10px;
      background: linear-gradient(135deg, #6c63ff, #00d4aa);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; color: #fff;
    }
    .auth-header h1 { font-size: 26px; color: #f0f0ff; margin-bottom: 8px; }
    .auth-header p { font-size: 14px; color: #9898b5; }
    .input-icon-wrap { position: relative; }
    .input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #5a5a7a; font-size: 14px; }
    .input-with-icon { padding-left: 40px !important; }
    .toggle-pwd {
      position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
      background: none; border: none; color: #5a5a7a; cursor: pointer; font-size: 14px;
    }
    .submit-btn { width: 100%; justify-content: center; margin-top: 8px; }
    .btn-spinner {
      width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite;
    }
    .auth-footer { text-align: center; margin-top: 24px; font-size: 14px; color: #9898b5; }
    .auth-link { color: #8b85ff; font-weight: 600; margin-left: 4px; }
    .auth-link:hover { color: #6c63ff; }
    .divider { display: flex; align-items: center; text-align: center; margin: 20px 0; color: #5a5a7a; font-size: 12px; }
    .divider::before, .divider::after { content: ''; flex: 1; border-bottom: 1px solid rgba(255,255,255,0.1); }
    .divider span { padding: 0 10px; }
    .btn-google { background: #fff; color: #161822; border: none; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 8px; text-decoration: none; border-radius: var(--radius-md); padding: 12px; }
    .btn-google:hover { background: #f0f0f0; }
    .form-input:disabled { background-color: rgba(255,255,255,0.05) !important; cursor: not-allowed; opacity: 0.6; border-color: rgba(255,255,255,0.1) !important; }
    .toggle-pwd:disabled { cursor: not-allowed; opacity: 0.5; }
  `]
})
export class LoginComponent {
  email = ''; password = '';
  emailPattern = '^[a-zA-Z0-9._%+-]+@gmail\\.com$';
  loading = signal(false);
  error = signal('');
  showPwd = signal(false);
  togglePwd() { this.showPwd.update(v => !v); }

  constructor(private authService: AuthService, private router: Router) {}

  login() {
    if (!this.email || !this.password) { this.error.set('Please fill in all fields'); return; }
    this.loading.set(true); this.error.set('');
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error.set(e.error?.message || 'Invalid email or password'); this.loading.set(false); }
    });
  }
}
