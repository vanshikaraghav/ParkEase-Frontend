import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PaymentService } from './payment.service';
import { Payment, PaymentRequest } from '../models/models';

describe('PaymentService', () => {
  let service: PaymentService;
  let httpMock: HttpTestingController;
  const API = 'http://localhost:8080/api/v1/payments';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PaymentService]
    });
    service = TestBed.inject(PaymentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should process payment', () => {
    const dummyReq: PaymentRequest = { bookingId: 10, amount: 150.0, paymentMethod: 'CARD' };
    const dummyRes = { paymentId: 1, status: 'SUCCESS' } as Payment;

    service.processPayment(dummyReq).subscribe(res => {
      expect(res.status).toBe('SUCCESS');
    });

    const req = httpMock.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyReq);
    req.flush(dummyRes);
  });

  it('should fetch my payments', () => {
    const dummyPayments = [{ paymentId: 1 }] as Payment[];

    service.getMyPayments().subscribe(res => {
      expect(res.length).toBe(1);
    });

    const req = httpMock.expectOne(`${API}/my`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyPayments);
  });

  it('should fetch payment by id', () => {
    const dummyPayment = { paymentId: 5 } as Payment;

    service.getPaymentById(5).subscribe(res => {
      expect(res.paymentId).toBe(5);
    });

    const req = httpMock.expectOne(`${API}/5`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyPayment);
  });

  it('should refund payment', () => {
    const dummyRes = { paymentId: 1, status: 'REFUNDED' } as unknown as Payment;

    service.refund(1, 50).subscribe(res => {
      expect((res as any).status).toBe('REFUNDED');
    });

    const req = httpMock.expectOne(`${API}/1/refund?refundAmount=50`);
    expect(req.request.method).toBe('POST');
    req.flush(dummyRes);
  });
});
