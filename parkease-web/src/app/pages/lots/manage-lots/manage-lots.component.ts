import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ParkingLotService } from '../../../core/services/parking-lot.service';
import { SpotService } from '../../../core/services/spot.service';
import { AuthService } from '../../../core/services/auth.service';
import { ParkingLot, CreateLotRequest, ParkingSpot } from '../../../core/models/models';

@Component({
  selector: 'app-manage-lots',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <div class="page-header animate-fade-up">
          <div>
            <h1>Manage Lots</h1>
            <p style="color:var(--text-secondary);margin-top:6px">Create and manage your parking lots</p>
          </div>
          <button class="btn btn-primary" (click)="openCreateLot()">
            <i class="fa-solid fa-plus"></i> Add New Lot
          </button>
        </div>

        <!-- Add Lot Modal -->
        @if (showForm()) {
          <div class="modal-backdrop" (click)="showForm.set(false)">
            <div class="modal-box" (click)="$event.stopPropagation()">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
                <h2 style="font-size:22px">{{ editLot ? 'Edit Lot' : 'Add New Lot' }}</h2>
                <button class="btn btn-ghost btn-sm" (click)="showForm.set(false)"><i class="fa-solid fa-xmark"></i></button>
              </div>
              @if (formError()) { <div class="alert alert-error"><i class="fa-solid fa-circle-exclamation"></i> {{ formError() }}</div> }
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Lot Name *</label>
                  <input class="form-input" [(ngModel)]="form.name" placeholder="City Center Parking" />
                </div>
                <div class="form-group">
                  <label class="form-label">City *</label>
                  <input class="form-input" [(ngModel)]="form.city" placeholder="Mumbai" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Full Address *</label>
                <input class="form-input" [(ngModel)]="form.address" placeholder="123 Main Street, Andheri West" />
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Latitude</label>
                  <input class="form-input" type="number" [(ngModel)]="form.latitude" placeholder="19.0760" />
                </div>
                <div class="form-group">
                  <label class="form-label">Longitude</label>
                  <input class="form-input" type="number" [(ngModel)]="form.longitude" placeholder="72.8777" />
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Total Spots *</label>
                  <input class="form-input" type="number" [(ngModel)]="form.totalSpots" placeholder="50" />
                </div>
                <div class="form-group">
                  <label class="form-label">Price / Hour (₹) *</label>
                  <input class="form-input" type="number" [(ngModel)]="form.pricePerHour" placeholder="40" />
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Open Time</label>
                  <input class="form-input" type="time" [(ngModel)]="form.openTime" />
                </div>
                <div class="form-group">
                  <label class="form-label">Close Time</label>
                  <input class="form-input" type="time" [(ngModel)]="form.closeTime" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Description</label>
                <textarea class="form-textarea" [(ngModel)]="form.description" rows="3" placeholder="Describe your parking lot..."></textarea>
              </div>
              <button class="btn btn-primary btn-lg" style="width:100%;justify-content:center" (click)="saveLot()" [disabled]="saving()">
                @if (saving()) { <div class="btn-spinner-sm"></div> } @else { <i class="fa-solid fa-save"></i> }
                {{ saving() ? 'Saving...' : (editLot ? 'Update Lot' : 'Create Lot') }}
              </button>
            </div>
          </div>
        }

        <!-- Manage Spots Modal -->
        @if (showSpotsModal()) {
          <div class="modal-backdrop" (click)="showSpotsModal.set(false)">
            <div class="modal-box modal-lg" (click)="$event.stopPropagation()">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
                <div>
                  <h2 style="font-size:22px">Manage Spots: {{ selectedLot()?.name }}</h2>
                  <p style="font-size:13px;color:var(--text-secondary)">Manage individual parking spots</p>
                </div>
                <button class="btn btn-ghost btn-sm" (click)="showSpotsModal.set(false)"><i class="fa-solid fa-xmark"></i></button>
              </div>

              <div class="spot-actions-bar">
                <div class="bulk-add-form">
                  <input type="number" class="form-input" [(ngModel)]="bulkCount" placeholder="Count" style="width:80px" />
                  <select class="form-select" [(ngModel)]="bulkType" style="width:140px">
                    <option value="STANDARD">Standard</option>
                    <option value="COMPACT">Compact</option>
                    <option value="LARGE">Large / Heavy</option>
                    <option value="MOTORBIKE">Two Wheeler</option>
                    <option value="EV">Electric Vehicle</option>
                  </select>
                  <button class="btn btn-primary" (click)="bulkAdd()" [disabled]="savingSpots()">
                    <i class="fa-solid fa-layer-group"></i> Bulk Add
                  </button>
                </div>
                @if (selectedSpotIds().size > 0) {
                  <button class="btn btn-danger" (click)="bulkDeleteSpots()" [disabled]="savingSpots()">
                    <i class="fa-solid fa-trash"></i> Delete Selected ({{ selectedSpotIds().size }})
                  </button>
                }
              </div>

              @if (loadingSpots()) {
                <div style="text-align:center;padding:40px"><div class="spinner"></div></div>
              } @else {
              <div class="spots-list-container">
                  @if (currentSpots().length === 0) {
                    <div class="empty-state" style="padding:40px">
                      <i class="fa-solid fa-p" style="font-size:36px;opacity:0.3"></i>
                      <p style="margin-top:12px">No spots yet. Use Bulk Add above to add spots.</p>
                    </div>
                  } @else {
                  <table class="spots-table">
                    <thead>
                      <tr>
                        <th style="width:40px">
                          <input type="checkbox" (change)="toggleSelectAll($event)" [checked]="allSelected()" />
                        </th>
                        <th>Spot #</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>EV</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (s of currentSpots(); track s.spotId) {
                        <tr [class.selected-row]="selectedSpotIds().has(s.spotId)">
                          <td>
                            <input type="checkbox" [checked]="selectedSpotIds().has(s.spotId)" (change)="toggleSpotSelect(s.spotId)" />
                          </td>
                          <td>{{ s.spotNumber }}</td>
                          <td><span class="badge badge-outline">{{ s.vehicleType }}</span></td>
                          <td><span class="badge" [class]="getSpotStatusClass(s.status)">{{ s.status }}</span></td>
                          <td><i class="fa-solid fa-bolt" [style.color]="s.isEVCharging ? '#2ed573' : '#444'"></i></td>
                          <td>
                            <button class="btn btn-ghost btn-sm" (click)="openEditSpot(s)" title="Edit Spot">
                              <i class="fa-solid fa-pen"></i>
                            </button>
                            <button class="btn btn-ghost btn-sm" (click)="deleteSpot(s.spotId)" style="color:var(--danger)" title="Delete Spot">
                              <i class="fa-solid fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                  }
                </div>
              }
            </div>
          </div>
        }

        <!-- Edit Spot Modal -->
        @if (showEditSpotModal()) {
          <div class="modal-backdrop" (click)="showEditSpotModal.set(false)" style="z-index: 1000">
            <div class="modal-box" (click)="$event.stopPropagation()">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
                <h2 style="font-size:22px">Edit Spot {{ editSpotForm.spotNumber }}</h2>
                <button class="btn btn-ghost btn-sm" (click)="showEditSpotModal.set(false)"><i class="fa-solid fa-xmark"></i></button>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Spot Number *</label>
                  <input class="form-input" [(ngModel)]="editSpotForm.spotNumber" />
                </div>
                <div class="form-group">
                  <label class="form-label">Floor *</label>
                  <input class="form-input" type="number" [(ngModel)]="editSpotForm.floor" />
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Spot Type *</label>
                  <select class="form-select" [(ngModel)]="editSpotForm.spotType">
                    <option value="STANDARD">Standard</option>
                    <option value="COMPACT">Compact</option>
                    <option value="LARGE">Large</option>
                    <option value="MOTORBIKE">Motorbike</option>
                    <option value="EV">EV Only</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Vehicle Type *</label>
                  <select class="form-select" [(ngModel)]="editSpotForm.vehicleType">
                    <option value="FOUR_WHEELER">Four Wheeler</option>
                    <option value="TWO_WHEELER">Two Wheeler</option>
                    <option value="HEAVY">Heavy Vehicle</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Price / Hour (₹) *</label>
                <input class="form-input" type="number" [(ngModel)]="editSpotForm.pricePerHour" />
              </div>
              <div class="form-group" style="display:flex;gap:16px;">
                <label style="display:flex;align-items:center;gap:8px;font-size:14px;color:var(--text-secondary)">
                  <input type="checkbox" [(ngModel)]="editSpotForm.isEVCharging" /> EV Charging Available
                </label>
                <label style="display:flex;align-items:center;gap:8px;font-size:14px;color:var(--text-secondary)">
                  <input type="checkbox" [(ngModel)]="editSpotForm.isHandicapped" /> Handicapped Accessible
                </label>
              </div>
              <button class="btn btn-primary btn-lg" style="width:100%;justify-content:center;margin-top:16px" (click)="saveEditedSpot()">
                <i class="fa-solid fa-save"></i> Save Spot
              </button>
            </div>
          </div>
        }

        <!-- Lots Grid -->
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (lots().length === 0) {
          <div class="empty-state">
            <i class="fa-solid fa-building-columns"></i>
            <h3 style="font-size:18px;color:var(--text-primary);margin-bottom:8px">No lots yet</h3>
            <p>Create your first parking lot to get started</p>
          </div>
        } @else {
          <div class="grid-2 animate-fade-up">
            @for (lot of lots(); track lot.lotId) {
              <div class="manage-lot-card card">
                <div class="manage-lot-header">
                  <div>
                    <h3>{{ lot.name }}</h3>
                    <p style="font-size:12px;color:var(--text-secondary);margin-top:4px">
                      <i class="fa-solid fa-location-dot"></i> {{ lot.city }}
                    </p>
                  </div>
                  <div style="display:flex;gap:8px;align-items:center">
                    <span class="badge" [class]="getApprovalBadge(lot.approvalStatus)">{{ lot.approvalStatus }}</span>
                    <span class="badge" [class]="lot.isOpen ? 'badge-success' : 'badge-danger'">
                      {{ lot.isOpen ? 'Open' : 'Closed' }}
                    </span>
                  </div>
                </div>
                <div class="lot-stats-row">
                  <div class="lot-stat-mini"><span class="stat-num">{{ lot.availableSpots }}</span><span class="stat-lbl">Available</span></div>
                  <div class="lot-stat-mini"><span class="stat-num">{{ lot.totalSpots }}</span><span class="stat-lbl">Total</span></div>
                  <div class="lot-stat-mini"><span class="stat-num">₹{{ lot.pricePerHour }}</span><span class="stat-lbl">Per Hour</span></div>
                </div>
                  <div class="manage-lot-actions">
                    <button class="btn btn-ghost btn-sm" (click)="editLotFn(lot)"><i class="fa-solid fa-pen"></i> Edit</button>
                    <button class="btn btn-outline btn-sm" (click)="toggle(lot)"><i class="fa-solid fa-power-off"></i> Toggle</button>
                    <button class="btn btn-primary btn-sm" (click)="manageSpots(lot)"><i class="fa-solid fa-list-check"></i> Spots</button>
                    <a [routerLink]="['/lots', lot.lotId]" class="btn btn-outline btn-sm"><i class="fa-solid fa-eye"></i> Details</a>
                    <button class="btn btn-danger btn-sm" (click)="deleteLot(lot.lotId)"><i class="fa-solid fa-trash"></i> Delete</button>
                  </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 28px; flex-wrap: wrap; }
    .page-header h1 { font-size: 32px; }
    .manage-lot-card { display: flex; flex-direction: column; gap: 16px; }
    .manage-lot-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .manage-lot-header h3 { font-size: 17px; font-weight: 700; color: var(--text-primary); }
    .lot-stats-row { display: flex; gap: 16px; }
    .lot-stat-mini { text-align: center; flex: 1; background: rgba(255,255,255,0.03); border-radius: var(--radius-md); padding: 10px; }
    .stat-num { display: block; font-size: 20px; font-weight: 800; color: var(--text-primary); font-family: 'Space Grotesk',sans-serif; }
    .stat-lbl { display: block; font-size: 11px; color: var(--text-secondary); margin-top: 2px; }
    .manage-lot-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .btn-spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
    
    .modal-lg { max-width: 800px; width: 95%; }
    .spot-actions-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 12px; flex-wrap: wrap; }
    .bulk-add-form { display: flex; gap: 8px; align-items: center; }
    .spots-list-container { max-height: 420px; overflow-y: auto; border: 1px solid var(--border-light); border-radius: var(--radius-md); }
    .spots-table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .spots-table th { position: sticky; top: 0; background: #1a1b23; text-align: left; padding: 12px; font-weight: 600; border-bottom: 2px solid var(--border-light); }
    .spots-table td { padding: 10px 12px; border-bottom: 1px solid var(--border-light); }
    .spots-table tr.selected-row td { background: rgba(108,99,255,0.07); }
    .badge-outline { background: transparent; border: 1px solid var(--border); color: var(--text-secondary); }
    input[type="checkbox"] { width: 15px; height: 15px; cursor: pointer; accent-color: var(--primary); }
  `]
})
export class ManageLotsComponent implements OnInit {
  lots = signal<ParkingLot[]>([]);
  loading = signal(true);
  showForm = signal(false);
  saving = signal(false);
  formError = signal('');
  editLot: ParkingLot | null = null;
  form: Partial<CreateLotRequest> = {};

  // Spots management
  showSpotsModal = signal(false);
  selectedLot = signal<ParkingLot | null>(null);
  currentSpots = signal<ParkingSpot[]>([]);
  loadingSpots = signal(false);
  savingSpots = signal(false);
  bulkCount = 10;
  bulkType = 'STANDARD';

  selectedSpotIds = signal<Set<number>>(new Set());
  allSelected = signal(false);

  showEditSpotModal = signal(false);
  editSpotForm: any = {};
  currentEditingSpotId: number | null = null;

  constructor(private lotService: ParkingLotService, private spotService: SpotService, public auth: AuthService) {}

  ngOnInit() {
    this.loadLots();
  }

  loadLots() {
    this.loading.set(true);
    this.lotService.getMyLots().subscribe({ 
      next: l => { this.lots.set(l); this.loading.set(false); }, 
      error: () => this.loading.set(false) 
    });
  }

  openCreateLot() {
    this.editLot = null;
    this.form = { totalSpots: 50, pricePerHour: 40 };
    this.showForm.set(true);
  }

  editLotFn(lot: ParkingLot) {
    this.editLot = lot;
    this.form = { name: lot.name, city: lot.city, address: lot.address, totalSpots: lot.totalSpots, pricePerHour: lot.pricePerHour, openTime: lot.openTime, closeTime: lot.closeTime, description: lot.description, latitude: lot.latitude, longitude: lot.longitude };
    this.showForm.set(true);
  }

  saveLot() {
    if (!this.form.name || !this.form.city || !this.form.address || !this.form.totalSpots || !this.form.pricePerHour) {
      this.formError.set('Please fill all required fields'); return;
    }
    this.saving.set(true); this.formError.set('');
    const req = this.editLot
      ? this.lotService.updateLot(this.editLot.lotId, this.form as CreateLotRequest)
      : this.lotService.createLot(this.form as CreateLotRequest);
    req.subscribe({
      next: () => { this.saving.set(false); this.showForm.set(false); this.form = {}; this.editLot = null; this.loadLots(); },
      error: e => { 
        const msg = e.error?.message || (e.error?.errors ? Object.values(e.error.errors).join(', ') : 'Save failed');
        this.formError.set(msg); 
        this.saving.set(false); 
      }
    });
  }

  toggle(lot: ParkingLot) {
    this.lotService.toggleOpen(lot.lotId).subscribe({
      next: () => this.loadLots(),
      error: (e) => {
        const msg = e.error?.message || 'Toggle failed. Make sure the lot is APPROVED before toggling.';
        alert(msg);
      }
    });
  }

  manageSpots(lot: ParkingLot) {
    this.selectedLot.set(lot);
    this.showSpotsModal.set(true);
    this.loadSpots(lot.lotId);
  }

  loadSpots(lotId: number) {
    this.loadingSpots.set(true);
    this.selectedSpotIds.set(new Set());
    this.allSelected.set(false);
    this.spotService.getSpotsByLot(lotId).subscribe({
      next: s => { this.currentSpots.set(s); this.loadingSpots.set(false); },
      error: () => this.loadingSpots.set(false)
    });
  }

  bulkAdd() {
    if (!this.selectedLot() || this.bulkCount <= 0) return;
    this.savingSpots.set(true);

    const request = {
      lotId: this.selectedLot()!.lotId,
      spots: [{
        count: this.bulkCount,
        spotType: this.bulkType,
        vehicleType: this.bulkType === 'MOTORBIKE' ? 'TWO_WHEELER' : (this.bulkType === 'LARGE' ? 'HEAVY' : 'FOUR_WHEELER'),
        floor: 0,
        pricePerHour: this.selectedLot()!.pricePerHour,
        isHandicapped: false,
        isEVCharging: this.bulkType === 'EV'
      }]
    };

    this.spotService.bulkAddSpots(request).subscribe({
      next: () => {
        this.savingSpots.set(false);
        this.loadSpots(this.selectedLot()!.lotId);
        this.loadLots();
        this.bulkCount = 10;
        this.bulkType = 'STANDARD';
      },
      error: (e) => {
        this.savingSpots.set(false);
        alert('Failed to add spots: ' + (e.error?.message || 'Unknown error'));
      }
    });
  }

  deleteSpot(spotId: number) {
    if (!confirm('Are you sure you want to delete this spot?')) return;
    this.spotService.deleteSpot(spotId).subscribe({
      next: () => {
        this.loadSpots(this.selectedLot()!.lotId);
        this.loadLots();
      }
    });
  }

  openEditSpot(spot: ParkingSpot) {
    this.currentEditingSpotId = spot.spotId;
    this.editSpotForm = {
      lotId: spot.lotId,
      spotNumber: spot.spotNumber,
      floor: spot.floor,
      spotType: spot.spotType,
      vehicleType: spot.vehicleType,
      pricePerHour: spot.pricePerHour,
      isHandicapped: spot.isHandicapped,
      isEVCharging: spot.isEVCharging
    };
    this.showEditSpotModal.set(true);
  }

  saveEditedSpot() {
    if (!this.currentEditingSpotId) return;
    this.spotService.updateSpot(this.currentEditingSpotId, this.editSpotForm).subscribe({
      next: () => {
        this.showEditSpotModal.set(false);
        this.loadSpots(this.selectedLot()!.lotId);
      },
      error: () => alert('Failed to update spot')
    });
  }

  toggleSpotSelect(spotId: number) {
    const current = new Set(this.selectedSpotIds());
    if (current.has(spotId)) { current.delete(spotId); } else { current.add(spotId); }
    this.selectedSpotIds.set(current);
    this.allSelected.set(current.size === this.currentSpots().length && this.currentSpots().length > 0);
  }

  toggleSelectAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.selectedSpotIds.set(new Set(this.currentSpots().map(s => s.spotId)));
    } else {
      this.selectedSpotIds.set(new Set());
    }
    this.allSelected.set(checked);
  }

  bulkDeleteSpots() {
    const ids = Array.from(this.selectedSpotIds());
    if (ids.length === 0) return;
    if (!confirm(`Delete ${ids.length} selected spot(s)? This cannot be undone.`)) return;
    this.savingSpots.set(true);
    let completed = 0;
    ids.forEach(id => {
      this.spotService.deleteSpot(id).subscribe({
        next: () => {
          completed++;
          if (completed === ids.length) {
            this.savingSpots.set(false);
            this.loadSpots(this.selectedLot()!.lotId);
            this.loadLots();
          }
        },
        error: () => {
          completed++;
          if (completed === ids.length) {
            this.savingSpots.set(false);
            this.loadSpots(this.selectedLot()!.lotId);
          }
        }
      });
    });
  }

  deleteLot(lotId: number) {
    if (!confirm('Are you sure you want to delete this lot and all its spots?')) return;
    this.lotService.deleteLot(lotId).subscribe({
      next: () => this.loadLots(),
      error: (e) => alert('Failed to delete lot: ' + (e.error?.message || 'Unknown error'))
    });
  }

  getApprovalBadge(s: string) {
    const m: any = { APPROVED: 'badge badge-success', PENDING: 'badge badge-warning', REJECTED: 'badge badge-danger' };
    return m[s] || 'badge badge-muted';
  }

  getSpotStatusClass(s: string) {
    const m: any = { AVAILABLE: 'badge-success', RESERVED: 'badge-warning', OCCUPIED: 'badge-danger' };
    return 'badge ' + (m[s] || 'badge-muted');
  }
}
