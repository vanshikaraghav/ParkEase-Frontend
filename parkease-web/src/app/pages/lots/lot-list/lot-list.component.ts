import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ParkingLotService } from '../../../core/services/parking-lot.service';
import { ParkingLot } from '../../../core/models/models';

@Component({
  selector: 'app-lot-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-wrapper">
      <!-- Search Hero -->
      <div class="search-hero">
        <div class="search-hero-bg">
          <div class="sh-orb sh-orb-1"></div>
          <div class="sh-orb sh-orb-2"></div>
        </div>
        <div class="container" style="position:relative;z-index:1;text-align:center;padding:80px 24px 60px">
          <p class="overline" style="margin-bottom:12px">Find Parking</p>
          <h1 style="font-size:clamp(32px,5vw,56px);margin-bottom:12px">
            Discover <span class="glow-text">Nearby Parking</span>
          </h1>
          <p style="color:var(--text-secondary);font-size:16px;margin-bottom:36px">
            Search by city, neighbourhood, or let us find spots near you
          </p>
          <!-- Search Bar -->
          <div class="search-bar">
            <div class="search-input-wrap">
              <i class="fa-solid fa-magnifying-glass search-icon"></i>
              <input class="search-input" [(ngModel)]="keyword" (keyup.enter)="search()"
                placeholder="Search by city or lot name..." />
            </div>
            <button class="btn btn-primary" (click)="search()">
              <i class="fa-solid fa-magnifying-glass"></i> Search
            </button>
            <button class="btn btn-outline" (click)="findNearby()" [disabled]="locating()">
              @if (locating()) { <div class="btn-spinner-sm"></div> }
              @else { <i class="fa-solid fa-location-crosshairs"></i> }
              Nearby
            </button>
          </div>
          <!-- City Quick Filters -->
          <div class="city-filters">
            @for (city of cities; track city) {
              <button class="city-chip" [class.active]="selectedCity === city"
                (click)="searchByCity(city)">{{ city }}</button>
            }
          </div>
        </div>
      </div>

      <div class="container section-sm">
        <!-- Results Header -->
        @if (!loading() && lots().length > 0) {
          <div class="results-header">
            <p class="results-count">{{ lots().length }} parking {{ lots().length === 1 ? 'lot' : 'lots' }} found</p>
            <div class="sort-bar">
              <label style="font-size:13px;color:var(--text-secondary)">Sort by:</label>
              <select class="form-select" style="width:auto;padding:6px 12px;font-size:13px" [(ngModel)]="sortBy" (change)="sortLots()">
                <option value="available">Available Spots</option>
                <option value="price">Price</option>
                <option value="distance">Distance</option>
              </select>
            </div>
          </div>
        }

        <!-- Loading -->
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        }

        <!-- Error -->
        @if (error()) {
          <div class="alert alert-error"><i class="fa-solid fa-circle-exclamation"></i> {{ error() }}</div>
        }

        <!-- Empty State -->
        @if (!loading() && lots().length === 0 && searched()) {
          <div class="empty-state" style="padding:80px 0">
            <i class="fa-solid fa-location-dot" style="color:var(--primary-light)"></i>
            <h3 style="font-size:20px;color:var(--text-primary);margin-bottom:8px">No parking lots found</h3>
            <p>Try a different city or location</p>
          </div>
        }

        <!-- Lot Grid -->
        <div class="lots-grid">
          @for (lot of lots(); track lot.lotId) {
            <div class="lot-card" [routerLink]="['/lots', lot.lotId]">
              <!-- Header Image Area -->
              <div class="lot-card-img">
                <div class="lot-card-overlay">
                  <span class="lot-status-badge" [class.open]="lot.isOpen" [class.closed]="!lot.isOpen">
                    <i class="fa-solid fa-circle" style="font-size:7px"></i>
                    {{ lot.isOpen ? 'Open' : 'Closed' }}
                  </span>
                  @if (lot.distanceKm) {
                    <span class="lot-distance">
                      <i class="fa-solid fa-location-dot"></i> {{ lot.distanceKm | number:'1.1-1' }} km
                    </span>
                  }
                </div>
                <div class="lot-card-icon"><i class="fa-solid fa-square-parking"></i></div>
              </div>
              <!-- Body -->
              <div class="lot-card-body">
                <h3 class="lot-name">{{ lot.name }}</h3>
                <p class="lot-address"><i class="fa-solid fa-location-dot"></i> {{ lot.address }}, {{ lot.city }}</p>

                <div class="lot-meta">
                  <div class="lot-meta-item">
                    <i class="fa-solid fa-car" style="color:#8b85ff"></i>
                    <span>{{ lot.availableSpots }} / {{ lot.totalSpots }} available</span>
                  </div>
                  <div class="lot-meta-item">
                    <i class="fa-solid fa-indian-rupee-sign" style="color:#00d4aa"></i>
                    <span>₹{{ lot.pricePerHour }}/hr</span>
                  </div>
                </div>

                <!-- Availability Bar -->
                <div class="avail-bar-wrap">
                  <div class="avail-bar">
                    <div class="avail-fill" [style.width.%]="getAvailPercent(lot)"
                         [class.low]="getAvailPercent(lot) < 20"></div>
                  </div>
                  <span class="avail-text">{{ getAvailPercent(lot) | number:'1.0-0' }}% free</span>
                </div>

                <button class="btn btn-primary btn-sm"
                  style="width:100%;justify-content:center;margin-top:14px"
                  [routerLink]="['/lots', lot.lotId]"
                  (click)="$event.stopPropagation()">
                  <i class="fa-solid fa-arrow-right"></i> View &amp; Book
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-hero { background: linear-gradient(180deg,var(--bg-900) 0%,var(--bg-800) 100%); position: relative; overflow: hidden; border-bottom: 1px solid var(--border-light); }
    .search-hero-bg { position: absolute; inset: 0; pointer-events: none; }
    .sh-orb { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.12; }
    .sh-orb-1 { width: 400px; height: 400px; background: #6c63ff; top: -150px; right: -100px; }
    .sh-orb-2 { width: 300px; height: 300px; background: #00d4aa; bottom: -100px; left: 10%; }
    .search-bar { display: flex; gap: 10px; max-width: 700px; margin: 0 auto 20px; flex-wrap: wrap; }
    .search-input-wrap { flex: 1; min-width: 200px; position: relative; }
    .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
    .search-input { width: 100%; background: rgba(255,255,255,0.06); border: 1px solid var(--border-light); border-radius: var(--radius-md); color: var(--text-primary); padding: 12px 16px 12px 40px; font-size: 15px; font-family: inherit; outline: none; transition: all 0.2s; }
    .search-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(108,99,255,0.15); }
    .search-input::placeholder { color: var(--text-muted); }
    .city-filters { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
    .city-chip { padding: 6px 18px; border-radius: var(--radius-full); border: 1px solid var(--border-light); background: rgba(255,255,255,0.04); color: var(--text-secondary); font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; font-family: inherit; }
    .city-chip:hover,.city-chip.active { border-color: var(--primary); background: rgba(108,99,255,0.12); color: #8b85ff; }
    .results-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
    .results-count { font-size: 15px; color: var(--text-secondary); }
    .sort-bar { display: flex; align-items: center; gap: 10px; }
    .lots-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; }
    .lot-card { border-radius: var(--radius-xl); overflow: hidden; border: 1px solid var(--border-light); background: var(--gradient-card); cursor: pointer; transition: all 0.3s; }
    .lot-card:hover { transform: translateY(-4px); border-color: var(--border); box-shadow: var(--shadow-glow); }
    .lot-card-img { height: 120px; background: linear-gradient(135deg,rgba(108,99,255,0.2),rgba(0,212,170,0.15)); position: relative; display: flex; align-items: center; justify-content: center; }
    .lot-card-icon { font-size: 48px; color: rgba(108,99,255,0.25); }
    .lot-card-overlay { position: absolute; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between; align-items: center; }
    .lot-status-badge { display: flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; }
    .lot-status-badge.open { background: rgba(46,213,115,0.2); color: #2ed573; }
    .lot-status-badge.closed { background: rgba(255,71,87,0.2); color: var(--danger); }
    .lot-distance { font-size: 12px; color: #8b85ff; background: rgba(108,99,255,0.15); padding: 3px 10px; border-radius: 20px; }
    .lot-card-body { padding: 18px; }
    .lot-name { font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lot-address { font-size: 12px; color: var(--text-secondary); margin-bottom: 14px; display: flex; align-items: center; gap: 5px; }
    .lot-meta { display: flex; justify-content: space-between; margin-bottom: 12px; }
    .lot-meta-item { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--text-primary); }
    .avail-bar-wrap { display: flex; align-items: center; gap: 10px; }
    .avail-bar { flex: 1; height: 5px; background: rgba(255,255,255,0.08); border-radius: 20px; overflow: hidden; }
    .avail-fill { height: 100%; background: linear-gradient(90deg,#2ed573,#00d4aa); border-radius: 20px; transition: width 0.5s; }
    .avail-fill.low { background: linear-gradient(90deg,#f5a623,#ff4757); }
    .avail-text { font-size: 11px; color: var(--text-secondary); white-space: nowrap; }
    .btn-spinner-sm { width: 14px; height: 14px; border: 2px solid rgba(108,99,255,0.3); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.7s linear infinite; }
    @media (max-width: 1024px) { .lots-grid { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 600px) { .lots-grid { grid-template-columns: 1fr; } .search-bar { flex-direction: column; } }
  `]
})
export class LotListComponent implements OnInit {
  lots = signal<ParkingLot[]>([]);
  loading = signal(false);
  error = signal('');
  searched = signal(false);
  locating = signal(false);
  keyword = '';
  selectedCity = '';
  sortBy = 'available';

  cities = ['Mumbai', 'Pune', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata'];

  constructor(private lotService: ParkingLotService) {}

  ngOnInit() { 
    this.search(); 
  }

  search() {
    this.loading.set(true); this.error.set(''); this.searched.set(true);
    this.lotService.searchByKeyword(this.keyword || '').subscribe({
      next: (lots) => { this.lots.set(lots); this.loading.set(false); },
      error: (err) => { 
        this.error.set('Failed to load parking lots. ' + (err.status === 0 ? 'Server unreachable' : '')); 
        this.loading.set(false); 
      }
    });
  }

  searchByCity(city: string) {
    this.selectedCity = city; this.loading.set(true); this.error.set(''); this.searched.set(true);
    this.lotService.searchByCity(city).subscribe({
      next: (lots) => { this.lots.set(lots); this.loading.set(false); },
      error: () => { this.error.set('Failed to load lots for ' + city); this.loading.set(false); }
    });
  }

  findNearby() {
    this.locating.set(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.locating.set(false); this.loading.set(true);
        this.lotService.searchNearby(pos.coords.latitude, pos.coords.longitude).subscribe({
          next: (lots) => { this.lots.set(lots); this.loading.set(false); this.searched.set(true); },
          error: () => { this.loading.set(false); }
        });
      },
      () => { this.locating.set(false); this.error.set('Location access denied'); }
    );
  }

  sortLots() {
    const sorted = [...this.lots()];
    if (this.sortBy === 'available') sorted.sort((a, b) => b.availableSpots - a.availableSpots);
    else if (this.sortBy === 'price') sorted.sort((a, b) => a.pricePerHour - b.pricePerHour);
    else if (this.sortBy === 'distance') sorted.sort((a, b) => (a.distanceKm || 99) - (b.distanceKm || 99));
    this.lots.set(sorted);
  }

  getAvailPercent(lot: ParkingLot) {
    if (!lot.totalSpots) return 0;
    return (lot.availableSpots / lot.totalSpots) * 100;
  }
}
