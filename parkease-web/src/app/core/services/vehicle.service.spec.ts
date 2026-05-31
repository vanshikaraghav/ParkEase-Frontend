import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VehicleService } from './vehicle.service';
import { Vehicle, VehicleRequest } from '../models/models';

describe('VehicleService', () => {
  let service: VehicleService;
  let httpMock: HttpTestingController;
  const API = 'http://localhost:8080/api/v1/vehicles';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VehicleService]
    });
    service = TestBed.inject(VehicleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch my vehicles', () => {
    const dummyVehicles = [{ vehicleId: 1, plateNumber: 'KA-01-AB-1234' }] as Vehicle[];

    service.getMyVehicles().subscribe(res => {
      expect(res.length).toBe(1);
      expect(res[0].plateNumber).toBe('KA-01-AB-1234');
    });

    const req = httpMock.expectOne(`${API}/my`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyVehicles);
  });

  it('should add a vehicle', () => {
    const dummyReq: VehicleRequest = { plateNumber: 'MH-12-CD-5678', make: 'Honda', model: 'City', year: 2020, category: 'FOUR_WHEELER' };
    const dummyVehicle = { vehicleId: 2, ...dummyReq } as unknown as Vehicle;

    service.addVehicle(dummyReq).subscribe(res => {
      expect(res.vehicleId).toBe(2);
      expect(res.make).toBe('Honda');
    });

    const req = httpMock.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyReq);
    req.flush(dummyVehicle);
  });

  it('should set default vehicle', () => {
    const dummyVehicle = { vehicleId: 1, isDefault: true } as Vehicle;

    service.setDefault(1).subscribe(res => {
      expect(res.isDefault).toBeTrue();
    });

    const req = httpMock.expectOne(`${API}/1/default`);
    expect(req.request.method).toBe('PUT');
    req.flush(dummyVehicle);
  });
});
