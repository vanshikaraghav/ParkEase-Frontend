import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BookingService } from './booking.service';
import { Booking, CreateBookingRequest } from '../models/models';

describe('BookingService', () => {
  let service: BookingService;
  let httpMock: HttpTestingController;
  const API = 'http://localhost:8080/api/v1/bookings';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BookingService]
    });
    service = TestBed.inject(BookingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create a booking', () => {
    const dummyReq: CreateBookingRequest = { lotId: 1, spotId: 2, startTime: '2025-01-01T10:00:00', endTime: '2025-01-01T12:00:00', vehiclePlate: 'KA-01-AB-1234', vehicleType: 'TWO_WHEELER', bookingType: 'PRE_BOOKING' };
    const dummyResponse = { bookingId: 100, lotId: 1 } as Booking;

    service.createBooking(dummyReq).subscribe(res => {
      expect(res).toEqual(dummyResponse);
    });

    const req = httpMock.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyReq);
    req.flush(dummyResponse);
  });

  it('should fetch my bookings', () => {
    const dummyBookings = [{ bookingId: 1 }, { bookingId: 2 }] as Booking[];

    service.getMyBookings().subscribe(res => {
      expect(res.length).toBe(2);
      expect(res).toEqual(dummyBookings);
    });

    const req = httpMock.expectOne(`${API}/my`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyBookings);
  });

  it('should fetch active bookings', () => {
    const dummyBookings = [{ bookingId: 1 }] as Booking[];

    service.getActiveBookings().subscribe(res => {
      expect(res.length).toBe(1);
    });

    const req = httpMock.expectOne(`${API}/my/active`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyBookings);
  });

  it('should cancel a booking', () => {
    const dummyBooking = { bookingId: 1, status: 'CANCELLED' } as unknown as Booking;

    service.cancelBooking(1, 'No longer needed').subscribe(res => {
      expect(res.status).toBe('CANCELLED');
    });

    const req = httpMock.expectOne(`${API}/1/cancel?reason=No%20longer%20needed`);
    expect(req.request.method).toBe('PUT');
    req.flush(dummyBooking);
  });
});
