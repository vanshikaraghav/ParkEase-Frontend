import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Hero -->
    <section class="hero">
      <div class="hero-bg">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="orb orb-3"></div>
        <div class="grid-lines"></div>
      </div>
      <div class="container hero-content">
        <div class="hero-badge animate-fade-up">
          <i class="fa-solid fa-bolt"></i> Smart Parking for Modern Cities
        </div>
        <h1 class="hero-title animate-fade-up" style="animation-delay:.1s">
          Find, Reserve &<br><span class="glow-text">Park Effortlessly</span>
        </h1>
        <p class="hero-subtitle animate-fade-up" style="animation-delay:.2s">
          ParkEase connects drivers with real-time parking availability.
          Book your spot in seconds, check-in seamlessly, and drive away stress-free.
        </p>
        <div class="hero-actions animate-fade-up" style="animation-delay:.3s">
          <a routerLink="/lots" class="btn btn-primary btn-lg">
            <i class="fa-solid fa-magnifying-glass"></i> Find Parking Now
          </a>
          <a routerLink="/auth/register" class="btn btn-outline btn-lg">
            Get Started Free <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
        <div class="hero-stats animate-fade-up" style="animation-delay:.4s">
          <div class="hero-stat"><span class="value">500+</span><span class="label">Parking Lots</span></div>
          <div class="hero-divider"></div>
          <div class="hero-stat"><span class="value">50K+</span><span class="label">Happy Drivers</span></div>
          <div class="hero-divider"></div>
          <div class="hero-stat"><span class="value">99.9%</span><span class="label">Uptime</span></div>
        </div>
      </div>
    </section>

    <!-- How it Works -->
    <section class="section">
      <div class="container">
        <div class="section-heading">
          <p class="overline">Simple Process</p>
          <h2>Park in 3 Easy Steps</h2>
          <p>From search to parked in under a minute</p>
        </div>
        <div class="steps-grid">
          @for (step of steps; track step.num) {
            <div class="step-card">
              <div class="step-num">{{ step.num }}</div>
              <div class="step-icon"><i [class]="step.icon"></i></div>
              <h3>{{ step.title }}</h3>
              <p>{{ step.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="section features-section">
      <div class="container">
        <div class="section-heading">
          <p class="overline">Why ParkEase</p>
          <h2>Everything You Need</h2>
          <p>A complete parking ecosystem built for drivers and lot managers alike</p>
        </div>
        <div class="grid-3">
          @for (f of features; track f.title) {
            <div class="feature-card card">
              <div class="feature-icon" [style.background]="f.bg">
                <i [class]="f.icon"></i>
              </div>
              <h3>{{ f.title }}</h3>
              <p>{{ f.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta-section section">
      <div class="container">
        <div class="cta-card">
          <div class="cta-orb"></div>
          <h2>Ready to Never Circle Again?</h2>
          <p>Join thousands of drivers who park smarter with ParkEase.</p>
          <div class="cta-actions">
            <a routerLink="/auth/register" class="btn btn-primary btn-lg">
              Create Free Account <i class="fa-solid fa-arrow-right"></i>
            </a>
            <a routerLink="/lots" class="btn btn-ghost btn-lg">Browse Parking Lots</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <div class="logo-icon"><i class="fa-solid fa-square-parking"></i></div>
          <span>ParkEase</span>
        </div>
        <p class="footer-tagline">Find. Reserve. Park. Effortlessly.</p>
        <div class="footer-links">
          <a routerLink="/lots">Find Parking</a>
          <a routerLink="/auth/register">Register</a>
          <a routerLink="/auth/login">Login</a>
        </div>
        <p class="footer-copy">© 2026 ParkEase. Built with Angular 17 + Spring Boot 3.</p>
      </div>
    </footer>
  `,
  styles: [`
    /* Hero */
    .hero {
      min-height: 100vh; position: relative; display: flex; align-items: center;
      background: var(--gradient-hero); overflow: hidden; padding-top: 68px;
    }
    .hero-bg { position: absolute; inset: 0; pointer-events: none; }
    .orb {
      position: absolute; border-radius: 50%;
      filter: blur(80px); opacity: 0.18;
    }
    .orb-1 { width: 600px; height: 600px; background: #6c63ff; top: -200px; left: -100px; }
    .orb-2 { width: 400px; height: 400px; background: #00d4aa; bottom: -100px; right: 5%; }
    .orb-3 { width: 300px; height: 300px; background: #ff4757; top: 40%; right: 25%; }
    .grid-lines {
      position: absolute; inset: 0;
      background-image: linear-gradient(rgba(108,99,255,0.05) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(108,99,255,0.05) 1px, transparent 1px);
      background-size: 60px 60px;
    }
    .hero-content { position: relative; z-index: 1; text-align: center; padding: 100px 24px; }
    .hero-badge {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 8px 20px; border-radius: 50px;
      background: rgba(108,99,255,0.12); border: 1px solid rgba(108,99,255,0.25);
      color: #8b85ff; font-size: 13px; font-weight: 600; margin-bottom: 28px;
    }
    .hero-title {
      font-size: clamp(44px, 8vw, 88px);
      font-weight: 900; line-height: 1.05;
      color: #f0f0ff; margin-bottom: 24px; letter-spacing: -2px;
    }
    .hero-subtitle {
      font-size: 19px; color: #9898b5; max-width: 560px; margin: 0 auto 40px;
      line-height: 1.7;
    }
    .hero-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-bottom: 60px; }
    .hero-stats {
      display: inline-flex; align-items: center; gap: 32px;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
      border-radius: 50px; padding: 16px 36px;
    }
    .hero-stat { text-align: center; }
    .hero-stat .value { display: block; font-size: 22px; font-weight: 800; color: #f0f0ff; font-family: 'Space Grotesk', sans-serif; }
    .hero-stat .label { font-size: 12px; color: #9898b5; }
    .hero-divider { width: 1px; height: 32px; background: rgba(255,255,255,0.1); }

    /* Steps */
    .steps-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; }
    .step-card {
      text-align: center; padding: 40px 28px;
      background: var(--gradient-card); border: 1px solid var(--border-light);
      border-radius: var(--radius-xl); position: relative; transition: var(--transition);
    }
    .step-card:hover { transform: translateY(-6px); border-color: var(--border); box-shadow: var(--shadow-glow); }
    .step-num {
      position: absolute; top: -16px; left: 50%; transform: translateX(-50%);
      width: 32px; height: 32px; border-radius: 50%;
      background: var(--gradient-primary); display: flex; align-items: center;
      justify-content: center; font-size: 13px; font-weight: 800; color: #fff;
    }
    .step-icon { font-size: 40px; margin-bottom: 20px; margin-top: 8px; }
    .step-card h3 { font-size: 20px; margin-bottom: 10px; color: #f0f0ff; }
    .step-card p { color: #9898b5; font-size: 14px; line-height: 1.6; }

    /* Features */
    .features-section { background: linear-gradient(180deg, transparent, rgba(108,99,255,0.03), transparent); }
    .feature-card { cursor: default; }
    .feature-icon {
      width: 52px; height: 52px; border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      font-size: 20px; color: #fff; margin-bottom: 18px;
    }
    .feature-card h3 { font-size: 17px; margin-bottom: 10px; color: #f0f0ff; }
    .feature-card p { font-size: 14px; color: #9898b5; line-height: 1.6; }

    /* CTA */
    .cta-card {
      text-align: center; padding: 80px 40px;
      background: linear-gradient(135deg, rgba(108,99,255,0.12), rgba(0,212,170,0.08));
      border: 1px solid rgba(108,99,255,0.2);
      border-radius: var(--radius-xl); position: relative; overflow: hidden;
    }
    .cta-orb {
      position: absolute; width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(108,99,255,0.2), transparent);
      top: 50%; left: 50%; transform: translate(-50%,-50%);
      pointer-events: none;
    }
    .cta-card h2 { font-size: 40px; color: #f0f0ff; margin-bottom: 16px; position: relative; }
    .cta-card p { font-size: 17px; color: #9898b5; margin-bottom: 36px; position: relative; }
    .cta-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; position: relative; }

    /* Footer */
    .footer { background: var(--bg-800); border-top: 1px solid var(--border-light); padding: 48px 0; }
    .footer-inner { text-align: center; }
    .footer-brand {
      display: inline-flex; align-items: center; gap: 10px;
      font-size: 22px; font-weight: 800; font-family: 'Space Grotesk', sans-serif;
      color: #f0f0ff; margin-bottom: 12px;
    }
    .footer-brand .logo-icon {
      width: 32px; height: 32px; border-radius: 8px;
      background: linear-gradient(135deg, #6c63ff, #00d4aa);
      display: flex; align-items: center; justify-content: center; font-size: 14px; color: #fff;
    }
    .footer-tagline { color: #9898b5; font-size: 14px; margin-bottom: 20px; }
    .footer-links { display: flex; gap: 24px; justify-content: center; margin-bottom: 20px; }
    .footer-links a { color: #9898b5; font-size: 14px; transition: color 0.2s; }
    .footer-links a:hover { color: #8b85ff; }
    .footer-copy { font-size: 12px; color: #5a5a7a; }

    @media (max-width: 768px) {
      .steps-grid { grid-template-columns: 1fr; }
      .hero-stats { flex-direction: column; gap: 16px; }
      .hero-divider { width: 60px; height: 1px; }
    }
  `]
})
export class LandingComponent {
  steps = [
    { num: '01', icon: 'fa-solid fa-magnifying-glass fa-2x', title: 'Search Nearby', desc: 'Find parking lots near you by city, location, or search keyword. View real-time availability.' },
    { num: '02', icon: 'fa-solid fa-calendar-check fa-2x', title: 'Reserve Your Spot', desc: 'Choose your time slot, select your vehicle, and book your spot instantly with one click.' },
    { num: '03', icon: 'fa-solid fa-square-parking fa-2x', title: 'Park & Go', desc: 'Check-in on arrival, park with confidence, check-out when done. Pay automatically.' }
  ];

  features = [
    { icon: 'fa-solid fa-bolt', title: 'Real-Time Availability', desc: 'Live spot counts with Redis caching ensure you always see accurate availability.', bg: 'linear-gradient(135deg,#6c63ff,#8b85ff)' },
    { icon: 'fa-solid fa-map-location-dot', title: 'Geo-based Search', desc: 'Find parking within your preferred radius using precise GPS coordinates.', bg: 'linear-gradient(135deg,#00d4aa,#00f5c4)' },
    { icon: 'fa-solid fa-shield-halved', title: 'Secure Payments', desc: 'Multiple payment methods — UPI, card, wallet. Auto fare calculation at checkout.', bg: 'linear-gradient(135deg,#f5a623,#f7bc5a)' },
    { icon: 'fa-solid fa-bell', title: 'Smart Notifications', desc: 'Instant email alerts for bookings, cancellations, and check-in reminders.', bg: 'linear-gradient(135deg,#ff4757,#ff6b7a)' },
    { icon: 'fa-solid fa-car', title: 'Fleet Management', desc: 'Manage multiple vehicles. Set a default vehicle for faster bookings every time.', bg: 'linear-gradient(135deg,#1e90ff,#60aeff)' },
    { icon: 'fa-solid fa-chart-line', title: 'Analytics Dashboard', desc: 'Lot managers and admins get full revenue analytics and occupancy reports.', bg: 'linear-gradient(135deg,#a855f7,#c77dff)' }
  ];
}
