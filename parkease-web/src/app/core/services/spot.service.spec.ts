import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SpotService } from './spot.service';
import { ParkingSpot } from '../models/models';

describe('SpotService', () => {
  let service: SpotService;
  let httpMock: HttpTestingController;
  const API = 'http://localhost:8080/api/v1/spots';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SpotService]
    });
    service = TestBed.inject(SpotService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get spots by lot', () => {
    const dummySpots = [{ spotId: 1, spotNumber: 'A1' }] as ParkingSpot[];

    service.getSpotsByLot(10).subscribe(res => {
      expect(res.length).toBe(1);
      expect(res[0].spotNumber).toBe('A1');
    });

    const req = httpMock.expectOne(`${API}/lot/10`);
    expect(req.request.method).toBe('GET');
    req.flush(dummySpots);
  });

  it('should fetch available spots count', () => {
    const dummyResponse = { availableSpots: 10 };

    service.countAvailable(10).subscribe(res => {
      expect(res.availableSpots).toBe(10);
    });

    const req = httpMock.expectOne(`${API}/lot/10/available/count`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyResponse);
  });

  it('should add a spot', () => {
    const dummyData = { lotId: 10, spotNumber: 'A1' };
    const dummySpot = { spotId: 1, ...dummyData } as unknown as ParkingSpot;

    service.addSpot(dummyData).subscribe(res => {
      expect(res.spotId).toBe(1);
    });

    const req = httpMock.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyData);
    req.flush(dummySpot);
  });
});
