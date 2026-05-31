import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payment, PaymentRequest } from '../models/models';

const API = 'http://localhost:8080/api/v1/payments';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  constructor(private http: HttpClient) {}

  processPayment(req: PaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(API, req);
  }

  getMyPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${API}/my`);
  }

  getPaymentByBooking(bookingId: number): Observable<Payment> {
    return this.http.get<Payment>(`${API}/booking/${bookingId}`);
  }

  getPaymentById(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${API}/${id}`);
  }

  refund(paymentId: number, amount: number): Observable<Payment> {
    return this.http.post<Payment>(`${API}/${paymentId}/refund`, null, { params: { refundAmount: amount } });
  }

  getAllPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${API}`);
  }
}
