import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleService } from '../../core/services/vehicle.service';
import { Vehicle, VehicleRequest } from '../../core/models/models';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrapper">
      <div class="container section-sm">
        <div class="page-header animate-fade-up">
          <div>
            <h1>My Vehicles</h1>
            <p style="color:var(--text-secondary);margin-top:6px">Manage your registered vehicles</p>
          </div>
          <button class="btn btn-primary" (click)="openAddForm()">
            <i class="fa-solid fa-plus"></i> Add Vehicle
          </button>
        </div>

        <!-- Add/Edit Modal -->
        @if (showForm()) {
          <div class="modal-backdrop" (click)="closeForm()">
            <div class="modal-box" (click)="$event.stopPropagation()">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
                <h2 style="font-size:22px">{{ editVehicle ? 'Edit Vehicle' : 'Add Vehicle' }}</h2>
                <button class="btn btn-ghost btn-sm" (click)="closeForm()"><i class="fa-solid fa-xmark"></i></button>
              </div>
              @if (formError()) { <div class="alert alert-error"><i class="fa-solid fa-circle-exclamation"></i> {{ formError() }}</div> }
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Plate Number *</label>
                  <input class="form-input" [(ngModel)]="form.plateNumber" placeholder="MH01AB1234" style="text-transform:uppercase" />
                </div>
                <div class="form-group">
                  <label class="form-label">Category *</label>
                  <select class="form-select" [(ngModel)]="form.category">
                    <option value="TWO_WHEELER">Two Wheeler</option>
                    <option value="FOUR_WHEELER">Four Wheeler</option>
                    <option value="HEAVY">Heavy Vehicle</option>
                  </select>
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Make *</label>
                  <input class="form-input" [(ngModel)]="form.make" placeholder="Toyota" />
                </div>
                <div class="form-group">
                  <label class="form-label">Model *</label>
                  <input class="form-input" [(ngModel)]="form.model" placeholder="Innova" />
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Year</label>
                  <input class="form-input" type="number" [(ngModel)]="form.year" placeholder="2022" />
                </div>
                <div class="form-group">
                  <label class="form-label">Color</label>
                  <input class="form-input" [(ngModel)]="form.color" placeholder="White" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">RC Number</label>
                <input class="form-input" [(ngModel)]="form.rcNumber" placeholder="MH01AB1234" />
              </div>
              <div class="form-group" style="display:flex;gap:16px;">
                <label class="default-check">
                  <input type="checkbox" [(ngModel)]="form.isEv" />
                  <span>Electric Vehicle (EV)</span>
                </label>
                <label class="default-check">
                  <input type="checkbox" [(ngModel)]="form.isDefault" />
                  <span>Set as default vehicle</span>
                </label>
              </div>
              <button class="btn btn-primary btn-lg" style="width:100%;justify-content:center" (click)="save()" [disabled]="saving()">
                @if (saving()) { <div class="btn-spinner-sm"></div> } @else { <i class="fa-solid fa-save"></i> }
                {{ saving() ? 'Saving...' : (editVehicle ? 'Update Vehicle' : 'Add Vehicle') }}
              </button>
            </div>
          </div>
        }

        <!-- Vehicles Grid -->
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (vehicles().length === 0) {
          <div class="empty-state">
            <i class="fa-solid fa-car-side"></i>
            <h3 style="font-size:18px;color:var(--text-primary);margin-bottom:8px">No vehicles yet</h3>
            <p>Add your first vehicle to book parking faster</p>
            <button class="btn btn-primary btn-sm" style="margin-top:16px" (click)="openAddForm()">
              <i class="fa-solid fa-plus"></i> Add Vehicle
            </button>
          </div>
        } @else {
          <div class="grid-3 animate-fade-up">
            @for (v of vehicles(); track v.vehicleId) {
              <div class="vehicle-card card" [class.default]="v.isDefault">
                @if (v.isDefault) {
                  <div class="default-ribbon">DEFAULT</div>
                }
                <!-- Icon -->
                <div class="vehicle-card-icon" [class]="getCategoryClass(v.category)">
                  <i class="fa-solid fa-2x" [class.fa-motorcycle]="v.category==='TWO_WHEELER'"
                     [class.fa-car]="v.category==='FOUR_WHEELER'"
                     [class.fa-truck]="v.category==='HEAVY'"></i>
                </div>
                <!-- Info -->
                <div class="vehicle-plate-display">{{ v.plateNumber }}</div>
                <div class="vehicle-make">{{ v.make }} {{ v.model }}</div>
                <div class="vehicle-meta">
                  <span class="badge badge-primary" style="font-size:11px">{{ v.category | titlecase }}</span>
                  @if (v.isEv) { <span class="badge badge-success" style="font-size:11px"><i class="fa-solid fa-bolt"></i> EV</span> }
                  <span style="font-size:12px;color:var(--text-muted)">{{ v.year }}</span>
                  @if (v.color) { <span style="font-size:12px;color:var(--text-muted)">{{ v.color }}</span> }
                </div>
                <!-- Actions -->
                <div class="vehicle-card-actions">
                  @if (!v.isDefault) {
                    <button class="btn btn-outline btn-sm" (click)="setDefault(v.vehicleId)">
                      <i class="fa-solid fa-star"></i> Set Default
                    </button>
                  }
                  <button class="btn btn-ghost btn-sm" (click)="editVehicleFn(v)">
                    <i class="fa-solid fa-pen"></i>
                  </button>
                  <button class="btn btn-danger btn-sm" (click)="deleteV(v.vehicleId)">
                    <i class="fa-solid fa-trash"></i>
                  </button>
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
    .vehicle-card { display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; position: relative; overflow: hidden; padding: 28px 20px 20px; }
    .vehicle-card.default { border-color: rgba(108,99,255,0.4); box-shadow: 0 0 30px rgba(108,99,255,0.15); }
    .default-ribbon { position: absolute; top: 12px; right: -18px; background: var(--gradient-primary); color: #fff; font-size: 9px; font-weight: 800; padding: 3px 24px; transform: rotate(30deg); letter-spacing: 1px; }
    .vehicle-card-icon { width: 72px; height: 72px; border-radius: 18px; display: flex; align-items: center; justify-content: center; color: #fff; }
    .cat-two { background: linear-gradient(135deg,#f5a623,#f7bc5a); }
    .cat-four { background: linear-gradient(135deg,#6c63ff,#8b85ff); }
    .cat-heavy { background: linear-gradient(135deg,#2ed573,#5eea8d); }
    .vehicle-plate-display { font-size: 20px; font-weight: 900; font-family: 'Space Grotesk',sans-serif; color: var(--text-primary); letter-spacing: 2px; }
    .vehicle-make { font-size: 14px; color: var(--text-secondary); }
    .vehicle-meta { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; }
    .vehicle-card-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; width: 100%; margin-top: 4px; }
    .default-check { display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: 14px; color: var(--text-secondary); }
    .default-check input { width: 16px; height: 16px; cursor: pointer; accent-color: var(--primary); }
    .btn-spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
  `]
})
export class VehiclesComponent implements OnInit {
  vehicles = signal<Vehicle[]>([]);
  loading = signal(true);
  showForm = signal(false);
  saving = signal(false);
  formError = signal('');
  editVehicle: Vehicle | null = null;
  form: Partial<VehicleRequest> = { category: 'FOUR_WHEELER', isDefault: false };

  constructor(private vehicleService: VehicleService) {}

  ngOnInit() {
    this.vehicleService.getMyVehicles().subscribe({ next: v => { this.vehicles.set(v); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  openAddForm() { this.editVehicle = null; this.form = { category: 'FOUR_WHEELER', isDefault: false, isEv: false }; this.showForm.set(true); }
  closeForm() { this.showForm.set(false); this.formError.set(''); }

  editVehicleFn(v: Vehicle) {
    this.editVehicle = v;
    this.form = { plateNumber: v.plateNumber, make: v.make, model: v.model, year: v.year, category: v.category, color: v.color, rcNumber: v.rcNumber, isDefault: v.isDefault, isEv: v.isEv };
    this.showForm.set(true);
  }

  save() {
    if (!this.form.plateNumber || !this.form.make || !this.form.model) { this.formError.set('Fill required fields'); return; }
    
    this.form.plateNumber = this.form.plateNumber.toUpperCase().replace(/\s+/g, '');
    
    this.saving.set(true); this.formError.set('');
    const req = this.editVehicle
      ? this.vehicleService.updateVehicle(this.editVehicle.vehicleId, this.form as VehicleRequest)
      : this.vehicleService.addVehicle(this.form as VehicleRequest);
    req.subscribe({ 
      next: () => { this.saving.set(false); this.closeForm(); this.ngOnInit(); }, 
      error: e => { 
        const msg = e.error?.message || (e.error?.errors ? Object.values(e.error.errors).join(', ') : 'Save failed');
        this.formError.set(msg); 
        this.saving.set(false); 
      } 
    });
  }

  setDefault(id: number) { this.vehicleService.setDefault(id).subscribe({ next: () => this.ngOnInit() }); }
  deleteV(id: number) { if (confirm('Remove this vehicle?')) this.vehicleService.deleteVehicle(id).subscribe({ next: () => this.ngOnInit() }); }
  getCategoryClass(c: string) { return c === 'TWO_WHEELER' ? 'vehicle-card-icon cat-two' : c === 'HEAVY' ? 'vehicle-card-icon cat-heavy' : 'vehicle-card-icon cat-four'; }
}
