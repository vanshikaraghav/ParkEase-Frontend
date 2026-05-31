import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ParkingLotService } from './parking-lot.service';
import { ParkingLot, CreateLotRequest } from '../models/models';

describe('ParkingLotService', () => {
  let service: ParkingLotService;
  let httpMock: HttpTestingController;
  const API = 'http://localhost:8080/api/v1/lots';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ParkingLotService]
    });
    service = TestBed.inject(ParkingLotService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should search lots by city', () => {
    const dummyLots = [{ lotId: 1, city: 'Delhi' }] as ParkingLot[];

    service.searchByCity('Delhi').subscribe(res => {
      expect(res.length).toBe(1);
      expect(res[0].city).toBe('Delhi');
    });

    const req = httpMock.expectOne(`${API}/city/Delhi`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyLots);
  });

  it('should search nearby lots', () => {
    const dummyLots = [{ lotId: 1 }] as ParkingLot[];

    service.searchNearby(28.7, 77.1, 5).subscribe(res => {
      expect(res).toEqual(dummyLots);
    });

    const req = httpMock.expectOne(`${API}/nearby?lat=28.7&lng=77.1&radiusKm=5`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyLots);
  });

  it('should create a lot', () => {
    const dummyLotReq: CreateLotRequest = { name: 'Test Lot', address: '123 Main St', city: 'Delhi', latitude: 28.7, longitude: 77.1, totalSpots: 100, pricePerHour: 50 };
    const dummyLot = { lotId: 1, name: 'Test Lot' } as ParkingLot;

    service.createLot(dummyLotReq).subscribe(res => {
      expect(res.name).toBe('Test Lot');
    });

    const req = httpMock.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyLotReq);
    req.flush(dummyLot);
  });

  it('should toggle open status', () => {
    const dummyLot = { lotId: 1, isOpen: true } as ParkingLot;

    service.toggleOpen(1).subscribe(res => {
      expect(res.isOpen).toBeTrue();
    });

    const req = httpMock.expectOne(`${API}/1/toggle`);
    expect(req.request.method).toBe('PUT');
    req.flush(dummyLot);
  });
});
