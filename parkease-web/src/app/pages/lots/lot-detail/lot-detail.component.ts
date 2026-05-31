import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ParkingLotService } from '../../../core/services/parking-lot.service';
import { SpotService } from '../../../core/services/spot.service';
import { BookingService } from '../../../core/services/booking.service';
import { AuthService } from '../../../core/services/auth.service';
import { VehicleService } from '../../../core/services/vehicle.service';
import { ParkingLot, ParkingSpot, Vehicle } from '../../../core/models/models';

@Component({
  selector: 'app-lot-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (lot()) {
          <!-- Back -->
          <a routerLink="/lots" class="back-link"><i class="fa-solid fa-arrow-left"></i> Back to lots</a>

          <!-- Lot Header -->
          <div class="lot-hero">
            <div class="lot-hero-img">
              <div class="lot-hero-icon"><i class="fa-solid fa-square-parking"></i></div>
              <div class="lot-hero-badges">
                <span class="lot-status-badge" [class.open]="lot()!.isOpen" [class.closed]="!lot()!.isOpen">
                  <i class="fa-solid fa-circle" style="font-size:7px"></i>
                  {{ lot()!.isOpen ? 'Open Now' : 'Closed' }}
                </span>
                <span class="badge badge-primary">{{ lot()!.approvalStatus }}</span>
              </div>
            </div>
            <div class="lot-hero-info">
              <h1>{{ lot()!.name }}</h1>
              <p class="lot-hero-addr"><i class="fa-solid fa-location-dot"></i> {{ lot()!.address }}, {{ lot()!.city }}</p>
              @if (lot()!.description) { <p class="lot-desc">{{ lot()!.description }}</p> }

              <div class="lot-info-grid">
                <div class="lot-info-item">
                  <i class="fa-solid fa-car"></i>
                  <div><span class="lot-info-val">{{ lot()!.availableSpots }}</span><span class="lot-info-lbl"> / {{ lot()!.totalSpots }} spots</span></div>
                </div>
                <div class="lot-info-item">
                  <i class="fa-solid fa-indian-rupee-sign"></i>
                  <div><span class="lot-info-val">₹{{ lot()!.pricePerHour }}</span><span class="lot-info-lbl"> per hour</span></div>
                </div>
                @if (lot()!.openTime) {
                  <div class="lot-info-item">
                    <i class="fa-solid fa-clock"></i>
                    <div><span class="lot-info-val">{{ lot()!.openTime }} – {{ lot()!.closeTime }}</span></div>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Booking Panel — only for drivers, not managers or admins -->
          @if (auth.isLoggedIn() && !auth.isManager() && !auth.isAdmin()) {
            <div class="booking-panel">
              <div class="panel-left">
                <h2 class="panel-title">Available Spots</h2>
                @if (spotsLoading()) {
                  <div class="loading-overlay"><div class="spinner"></div></div>
                } @else {
                    @for (floor of getFloors(); track floor) {
                      <div class="floor-section">
                        <h4 class="floor-title">Floor {{ floor }}</h4>
                        <div class="spots-grid">
                          @for (spot of getSpotsByFloor(floor); track spot.spotId) {
                            <div class="spot-tile"
                              [class.available]="spot.status==='AVAILABLE'"
                              [class.reserved]="spot.status==='RESERVED'"
                              [class.occupied]="spot.status==='OCCUPIED'"
                              [class.selected]="selectedSpot()?.spotId === spot.spotId"
                              (click)="selectSpot(spot)">
                              <span class="spot-num">{{ spot.spotNumber }}</span>
                              <span class="spot-type">{{ spot.vehicleType }}</span>
                              @if (spot.isEVCharging) { <i class="fa-solid fa-bolt ev-icon" title="EV Charging"></i> }
                              @if (spot.isHandicapped) { <i class="fa-solid fa-wheelchair ev-icon" style="color:var(--primary);top:auto;bottom:3px" title="Handicapped Accessible"></i> }
                            </div>
                          }
                        </div>
                      </div>
                    }
                  <div class="spot-legend">
                    <span class="legend-item"><span class="legend-dot available"></span>Available</span>
                    <span class="legend-item"><span class="legend-dot reserved"></span>Reserved</span>
                    <span class="legend-item"><span class="legend-dot occupied"></span>Occupied</span>
                  </div>
                }
              </div>

              <!-- Book Form -->
              <div class="panel-right card">
                <h3 class="panel-title" style="margin-bottom:20px">
                  <i class="fa-solid fa-calendar-plus" style="color:var(--primary-light)"></i> Book a Spot
                </h3>

                @if (bookingSuccess()) {
                  <div class="alert alert-success"><i class="fa-solid fa-circle-check"></i> Booking confirmed! <a routerLink="/bookings" class="auth-link">View</a></div>
                }
                @if (bookingError()) {
                  <div class="alert alert-error"><i class="fa-solid fa-circle-exclamation"></i> {{ bookingError() }}</div>
                }

                @if (selectedSpot()) {
                  <div class="selected-spot-info">
                    <i class="fa-solid fa-circle-check" style="color:var(--success)"></i>
                    Spot <strong>{{ selectedSpot()!.spotNumber }}</strong> selected
                    <span class="badge badge-primary" style="margin-left:8px">{{ selectedSpot()!.vehicleType }}</span>
                  </div>
                }

                <div class="form-group">
                  <label class="form-label">Select Vehicle</label>
                  <select class="form-select" [(ngModel)]="selectedVehicleId" (change)="onVehicleSelect()">
                    <option [ngValue]="null">-- Enter Details Manually --</option>
                    @for (v of vehicles(); track v.vehicleId) {
                      <option [ngValue]="v.vehicleId">{{ v.plateNumber }} ({{ v.make }} {{ v.model }})</option>
                    }
                  </select>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Vehicle Plate *</label>
                  <input class="form-input" [(ngModel)]="vehiclePlate" placeholder="MH01AB1234" [disabled]="selectedVehicleId !== null" />
                </div>
                <div class="form-group">
                  <label class="form-label">Vehicle Type *</label>
                  <select class="form-select" [(ngModel)]="vehicleType" [disabled]="selectedVehicleId !== null">
                    <option value="FOUR_WHEELER">Four Wheeler</option>
                    <option value="TWO_WHEELER">Two Wheeler</option>
                    <option value="HEAVY">Heavy Vehicle</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Booking Type</label>
                  <select class="form-select" [(ngModel)]="bookingType">
                    <option value="PRE_BOOKING">Pre Booking</option>
                    <option value="WALK_IN">Walk-in</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Start Time</label>
                  <input class="form-input" type="datetime-local" [(ngModel)]="startTime" />
                </div>
                <div class="form-group">
                  <label class="form-label">End Time</label>
                  <input class="form-input" type="datetime-local" [(ngModel)]="endTime" />
                </div>

                <button class="btn btn-primary btn-lg" style="width:100%;justify-content:center"
                  (click)="book()" [disabled]="booking() || !selectedSpot()">
                  @if (booking()) { <div class="btn-spinner-sm"></div> }
                  @else { <i class="fa-solid fa-calendar-check"></i> }
                  {{ booking() ? 'Booking...' : 'Confirm Booking' }}
                </button>
                @if (!selectedSpot()) {
                  <p style="text-align:center;font-size:12px;color:var(--text-muted);margin-top:10px">Select a spot from the map</p>
                }
              </div>
            </div>
          } @else if (auth.isManager() || auth.isAdmin()) {
            <!-- Manager/Admin: Read-only spots view -->
            <div class="panel-left" style="margin-top:16px">
              <h2 class="panel-title">Spot Occupancy Overview</h2>
              @if (spotsLoading()) {
                <div class="loading-overlay"><div class="spinner"></div></div>
              } @else if (spots().length === 0) {
                <div class="empty-state" style="padding:40px">
                  <i class="fa-solid fa-p" style="font-size:36px;opacity:0.3"></i>
                  <p style="margin-top:12px">No spots added yet. Go to <a routerLink="/lots/manage" style="color:var(--primary-light)">Manage Lots</a> to add spots.</p>
                </div>
              } @else {
                @for (floor of getFloors(); track floor) {
                  <div class="floor-section">
                    <h4 class="floor-title">Floor {{ floor }}</h4>
                    <div class="spots-grid">
                      @for (spot of getSpotsByFloor(floor); track spot.spotId) {
                        <div class="spot-tile"
                          [class.available]="spot.status==='AVAILABLE'"
                          [class.reserved]="spot.status==='RESERVED'"
                          [class.occupied]="spot.status==='OCCUPIED'"
                          style="cursor:default">
                          <span class="spot-num">{{ spot.spotNumber }}</span>
                          <span class="spot-type">{{ spot.vehicleType }}</span>
                          @if (spot.isEVCharging) { <i class="fa-solid fa-bolt ev-icon" title="EV Charging"></i> }
                        </div>
                      }
                    </div>
                  </div>
                }
                <div class="spot-legend">
                  <span class="legend-item"><span class="legend-dot available"></span>Available</span>
                  <span class="legend-item"><span class="legend-dot reserved"></span>Reserved</span>
                  <span class="legend-item"><span class="legend-dot occupied"></span>Occupied</span>
                </div>
              }
            </div>
          } @else if (!auth.isLoggedIn()) {
            <div class="card" style="text-align:center;padding:48px">
              <i class="fa-solid fa-lock" style="font-size:40px;color:var(--text-muted);margin-bottom:16px"></i>
              <h3 style="margin-bottom:8px">Sign in to Book</h3>
              <p style="color:var(--text-secondary);margin-bottom:20px">Create a free account to reserve your spot</p>
              <a routerLink="/auth/login" class="btn btn-primary"><i class="fa-solid fa-right-to-bracket"></i> Sign In</a>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .back-link { display: inline-flex; align-items: center; gap: 8px; color: var(--text-secondary); font-size: 14px; margin-bottom: 24px; transition: color 0.2s; }
    .back-link:hover { color: var(--primary-light); }
    .lot-hero { display: grid; grid-template-columns: 280px 1fr; gap: 24px; margin-bottom: 32px; }
    .lot-hero-img { height: 220px; border-radius: var(--radius-xl); background: linear-gradient(135deg,rgba(108,99,255,0.2),rgba(0,212,170,0.15)); display: flex; align-items: center; justify-content: center; position: relative; }
    .lot-hero-icon { font-size: 72px; color: rgba(108,99,255,0.3); }
    .lot-hero-badges { position: absolute; top: 14px; left: 14px; display: flex; gap: 8px; }
    .lot-status-badge { display: flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; }
    .lot-status-badge.open { background: rgba(46,213,115,0.2); color: #2ed573; }
    .lot-status-badge.closed { background: rgba(255,71,87,0.2); color: var(--danger); }
    .lot-hero-info h1 { font-size: 32px; margin-bottom: 8px; }
    .lot-hero-addr { font-size: 14px; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; margin-bottom: 12px; }
    .lot-desc { font-size: 14px; color: var(--text-secondary); margin-bottom: 16px; }
    .lot-info-grid { display: flex; gap: 24px; flex-wrap: wrap; }
    .lot-info-item { display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.04); border: 1px solid var(--border-light); border-radius: var(--radius-md); padding: 12px 16px; }
    .lot-info-item i { font-size: 18px; color: var(--primary-light); }
    .lot-info-val { font-size: 18px; font-weight: 700; color: var(--text-primary); }
    .lot-info-lbl { font-size: 12px; color: var(--text-secondary); }
    .booking-panel { display: grid; grid-template-columns: 1fr 380px; gap: 24px; align-items: start; }
    .panel-title { font-size: 20px; color: var(--text-primary); display: flex; align-items: center; gap: 10px; }
    .panel-left { background: var(--gradient-card); border: 1px solid var(--border-light); border-radius: var(--radius-lg); padding: 24px; }
    .floor-section { margin: 20px 0; }
    .floor-title { font-size: 14px; font-weight: 700; color: var(--text-secondary); margin-bottom: 12px; border-bottom: 1px solid var(--border-light); padding-bottom: 6px; }
    .spots-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(72px,1fr)); gap: 10px; }
    .spot-tile { border: 1px solid var(--border-light); border-radius: var(--radius-md); padding: 10px 6px; text-align: center; cursor: pointer; transition: all 0.2s; font-size: 12px; background: rgba(255,255,255,0.03); position: relative; }
    .spot-tile.available { border-color: rgba(46,213,115,0.3); }
    .spot-tile.available:hover,.spot-tile.selected { background: rgba(108,99,255,0.15); border-color: var(--primary); transform: scale(1.05); }
    .spot-tile.reserved { opacity: 0.5; cursor: not-allowed; border-color: rgba(245,166,35,0.3); }
    .spot-tile.occupied { opacity: 0.5; cursor: not-allowed; border-color: rgba(255,71,87,0.3); }
    .spot-num { display: block; font-weight: 700; font-size: 13px; color: var(--text-primary); }
    .spot-type { display: block; font-size: 9px; color: var(--text-muted); text-transform: uppercase; margin-top: 2px; }
    .ev-icon { position: absolute; top: 3px; right: 4px; font-size: 9px; color: #2ed573; }
    .spot-legend { display: flex; gap: 16px; flex-wrap: wrap; }
    .legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-secondary); }
    .legend-dot { width: 10px; height: 10px; border-radius: 50%; }
    .legend-dot.available { background: #2ed573; }
    .legend-dot.reserved { background: #f5a623; }
    .legend-dot.occupied { background: var(--danger); }
    .panel-right { position: sticky; top: 90px; }
    .selected-spot-info { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: rgba(46,213,115,0.08); border: 1px solid rgba(46,213,115,0.2); border-radius: var(--radius-md); margin-bottom: 16px; font-size: 14px; }
    .btn-spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
    .auth-link { color: var(--primary-light); font-weight: 600; margin-left: 4px; }
    @media (max-width: 1024px) { .lot-hero { grid-template-columns: 1fr; } .booking-panel { grid-template-columns: 1fr; } }
  `]
})
export class LotDetailComponent implements OnInit {
  lot = signal<ParkingLot | null>(null);
  spots = signal<ParkingSpot[]>([]);
  selectedSpot = signal<ParkingSpot | null>(null);
  loading = signal(true);
  spotsLoading = signal(true);
  booking = signal(false);
  bookingSuccess = signal(false);
  bookingError = signal('');

  vehicles = signal<Vehicle[]>([]);
  selectedVehicleId: number | null = null;

  vehiclePlate = ''; vehicleType = 'FOUR_WHEELER'; bookingType = 'PRE_BOOKING';
  startTime = ''; endTime = '';

  constructor(private route: ActivatedRoute, private lotService: ParkingLotService,
              private spotService: SpotService, private bookingService: BookingService,
              private vehicleService: VehicleService,
              public auth: AuthService) {}

  ngOnInit() {
    const lotId = +this.route.snapshot.paramMap.get('lotId')!;
    if (!lotId || isNaN(lotId)) { this.loading.set(false); this.spotsLoading.set(false); return; }

    this.lotService.getLotById(lotId).subscribe({
      next: l => { this.lot.set(l); this.loading.set(false); },
      error: () => { this.loading.set(false); }
    });

    // Only fetch spots if user is logged in (gateway blocks unauthenticated spot requests)
    if (this.auth.isLoggedIn()) {
      this.spotService.getSpotsByLot(lotId).subscribe({
        next: s => { this.spots.set(s); this.spotsLoading.set(false); },
        error: () => { this.spotsLoading.set(false); }
      });
      // Only load vehicles for drivers (managers/admins don't book spots)
      if (!this.auth.isManager() && !this.auth.isAdmin()) {
        this.vehicleService.getMyVehicles().subscribe({
          next: v => {
            this.vehicles.set(v);
            const defaultV = v.find(x => x.isDefault);
            if (defaultV) {
              this.selectedVehicleId = defaultV.vehicleId;
              this.onVehicleSelect();
            }
          }
        });
      }
    } else {
      this.spotsLoading.set(false);
    }

    const now = new Date(); const end = new Date(now.getTime() + 2 * 3600000);
    this.startTime = now.toISOString().slice(0,16);
    this.endTime = end.toISOString().slice(0,16);
  }

  selectSpot(spot: ParkingSpot) {
    if (spot.status !== 'AVAILABLE') return;
    this.selectedSpot.set(spot);
  }

  getFloors(): number[] {
    const floors = new Set(this.spots().map(s => s.floor));
    return Array.from(floors).sort((a, b) => a - b);
  }

  getSpotsByFloor(floor: number): ParkingSpot[] {
    return this.spots().filter(s => s.floor === floor);
  }

  onVehicleSelect() {
    if (this.selectedVehicleId) {
      const v = this.vehicles().find(x => x.vehicleId === this.selectedVehicleId);
      if (v) {
        this.vehiclePlate = v.plateNumber;
        this.vehicleType = v.category;
      }
    } else {
      this.vehiclePlate = '';
    }
  }

  book() {
    if (!this.selectedSpot() || !this.vehiclePlate || !this.startTime || !this.endTime) { this.bookingError.set('Please fill all required fields and select a spot'); return; }
    
    // Sanitize plate
    this.vehiclePlate = this.vehiclePlate.toUpperCase().replace(/\s+/g, '');
    
    this.booking.set(true); this.bookingError.set('');
    this.bookingService.createBooking({
      lotId: this.lot()!.lotId, spotId: this.selectedSpot()!.spotId,
      vehiclePlate: this.vehiclePlate, vehicleType: this.vehicleType,
      bookingType: this.bookingType, startTime: this.startTime, endTime: this.endTime
    }).subscribe({
      next: () => { this.bookingSuccess.set(true); this.booking.set(false); },
      error: (e) => { 
        const msg = e.error?.message || (e.error?.errors ? Object.values(e.error.errors).join(', ') : 'Booking failed');
        this.bookingError.set(msg); 
        this.booking.set(false); 
      }
    });
  }
}
