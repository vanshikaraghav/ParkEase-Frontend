import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Notification, DashboardStats } from '../models/models';

const NOTIF_API = 'http://localhost:8080/api/v1/notifications';
const ANALYTICS_API = 'http://localhost:8080/api/v1/analytics';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private http: HttpClient) {}

  getMyNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${NOTIF_API}/my`);
  }

  getPendingCount(): Observable<{ pendingCount: number }> {
    return this.http.get<{ pendingCount: number }>(`${NOTIF_API}/my/pending/count`);
  }

  /**
   * Call this when the user opens the notification panel.
   * Marks broadcast notifications (userId=0) as read so the badge clears.
   */
  markBroadcastsRead(): Observable<any> {
    return this.http.post(`${NOTIF_API}/broadcasts/mark-read`, {});
  }
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  constructor(private http: HttpClient) {}

  getDashboard(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${ANALYTICS_API}/dashboard`);
  }

  getManagerStats(lotIds: number[]): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${ANALYTICS_API}/manager?lotIds=${lotIds.join(',')}`);
  }

  getLotStats(lotId: number): Observable<any> {
    return this.http.get<any>(`${ANALYTICS_API}/lots/${lotId}`);
  }

  getTopLots(): Observable<any[]> {
    return this.http.get<any[]>(`${ANALYTICS_API}/lots/top`);
  }

  getTotalRevenue(): Observable<{ totalRevenue: number }> {
    return this.http.get<{ totalRevenue: number }>(`${ANALYTICS_API}/revenue/total`);
  }
}
