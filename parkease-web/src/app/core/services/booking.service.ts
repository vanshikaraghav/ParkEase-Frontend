import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking, CreateBookingRequest } from '../models/models';

const API = 'http://localhost:8080/api/v1/bookings';

@Injectable({ providedIn: 'root' })
export class BookingService {
  constructor(private http: HttpClient) {}

  createBooking(req: CreateBookingRequest): Observable<Booking> {
    return this.http.post<Booking>(API, req);
  }

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${API}/my`);
  }

  getActiveBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${API}/my/active`);
  }

  getBookingById(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${API}/${id}`);
  }

  cancelBooking(id: number, reason = 'Cancelled by user'): Observable<Booking> {
    return this.http.put<Booking>(`${API}/${id}/cancel`, null, { params: { reason } });
  }

  checkIn(id: number): Observable<Booking> {
    return this.http.put<Booking>(`${API}/${id}/checkin`, {});
  }

  checkOut(id: number): Observable<Booking> {
    return this.http.put<Booking>(`${API}/${id}/checkout`, {});
  }

  extendBooking(id: number, newEndTime: string): Observable<Booking> {
    return this.http.put<Booking>(`${API}/${id}/extend`, { newEndTime });
  }

  getBookingsByLot(lotId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${API}/lot/${lotId}`);
  }

  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${API}`);
  }
}
