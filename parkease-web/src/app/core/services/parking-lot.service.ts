import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ParkingLot, CreateLotRequest } from '../models/models';

const API = 'http://localhost:8080/api/v1/lots';

@Injectable({ providedIn: 'root' })
export class ParkingLotService {
  constructor(private http: HttpClient) {}

  searchByCity(city: string): Observable<ParkingLot[]> {
    return this.http.get<ParkingLot[]>(`${API}/city/${city}`);
  }

  searchNearby(lat: number, lng: number, radius = 10): Observable<ParkingLot[]> {
    const params = new HttpParams().set('lat', lat).set('lng', lng).set('radiusKm', radius);
    return this.http.get<ParkingLot[]>(`${API}/nearby`, { params });
  }

  searchByKeyword(keyword: string): Observable<ParkingLot[]> {
    return this.http.get<ParkingLot[]>(`${API}/search`, { params: { keyword } });
  }

  getLotById(id: number): Observable<ParkingLot> {
    return this.http.get<ParkingLot>(`${API}/${id}`);
  }

  getMyLots(): Observable<ParkingLot[]> {
    return this.http.get<ParkingLot[]>(`${API}/manager`);
  }

  createLot(req: CreateLotRequest): Observable<ParkingLot> {
    return this.http.post<ParkingLot>(API, req);
  }

  updateLot(id: number, req: Partial<CreateLotRequest>): Observable<ParkingLot> {
    return this.http.put<ParkingLot>(`${API}/${id}`, req);
  }

  toggleOpen(id: number): Observable<ParkingLot> {
    return this.http.put<ParkingLot>(`${API}/${id}/toggle`, {});
  }

  approveLot(id: number): Observable<ParkingLot> {
    return this.http.put<ParkingLot>(`${API}/admin/${id}/approve`, {});
  }

  rejectLot(id: number, reason: string): Observable<ParkingLot> {
    return this.http.put<ParkingLot>(`${API}/admin/${id}/reject`, null, { params: { reason } });
  }

  getPendingLots(): Observable<ParkingLot[]> {
    return this.http.get<ParkingLot[]>(`${API}/admin/pending`);
  }

  deleteLot(id: number): Observable<any> {
    return this.http.delete(`${API}/${id}`);
  }
}
