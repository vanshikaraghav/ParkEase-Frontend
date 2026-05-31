import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login and set token', () => {
    const mockResponse: any = { accessToken: 'mock-jwt-token', refreshToken: 'mock-refresh', userId: 1, email: 'test@test.com', role: 'DRIVER', fullName: 'Test' };
    
    service.login({email: 'test@test.com', password: 'password'}).subscribe(res => {
      expect(res.accessToken).toEqual('mock-jwt-token');
      expect(service.isLoggedIn()).toBeTrue();
    });

    const req = httpMock.expectOne('http://localhost:8080/api/v1/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });
});
