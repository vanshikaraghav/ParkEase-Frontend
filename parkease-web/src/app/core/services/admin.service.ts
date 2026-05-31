import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private authApi = 'http://localhost:8080/api/v1/auth/admin/users';
  private notifyApi = 'http://localhost:8080/api/v1/notifications';
  private analyticsApi = 'http://localhost:8080/api/v1/analytics';

  constructor(private http: HttpClient) {}

  // User Management
  getUsers(role: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.authApi}?role=${role}`);
  }

  suspendUser(userId: number): Observable<any> {
    return this.http.put(`${this.authApi}/${userId}/suspend`, {});
  }

  reactivateUser(userId: number): Observable<any> {
    return this.http.put(`${this.authApi}/${userId}/reactivate`, {});
  }

  // Audit Logs
  getAuditLogs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.analyticsApi}/audit`);
  }

  // Broadcast
  sendBroadcast(subject: string, message: string, targetRole: string): Observable<any> {
    return this.http.post(`${this.notifyApi}/broadcast`, { subject, message, targetRole });
  }
}
