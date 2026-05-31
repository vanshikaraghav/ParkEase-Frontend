import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ParkingSpot } from '../models/models';

const API = 'http://localhost:8080/api/v1/spots';

@Injectable({ providedIn: 'root' })
export class SpotService {
  constructor(private http: HttpClient) {}

  getSpotsByLot(lotId: number): Observable<ParkingSpot[]> {
    return this.http.get<ParkingSpot[]>(`${API}/lot/${lotId}`);
  }

  getAvailableSpots(lotId: number): Observable<ParkingSpot[]> {
    return this.http.get<ParkingSpot[]>(`${API}/lot/${lotId}/available`);
  }

  countAvailable(lotId: number): Observable<{ availableSpots: number }> {
    return this.http.get<{ availableSpots: number }>(`${API}/lot/${lotId}/available/count`);
  }

  getSpotById(spotId: number): Observable<ParkingSpot> {
    return this.http.get<ParkingSpot>(`${API}/${spotId}`);
  }

  addSpot(data: any): Observable<ParkingSpot> {
    return this.http.post<ParkingSpot>(API, data);
  }

  bulkAddSpots(data: any): Observable<ParkingSpot[]> {
    return this.http.post<ParkingSpot[]>(`${API}/bulk`, data);
  }

  updateSpot(spotId: number, data: any): Observable<ParkingSpot> {
    return this.http.put<ParkingSpot>(`${API}/${spotId}`, data);
  }

  deleteSpot(spotId: number): Observable<any> {
    return this.http.delete(`${API}/${spotId}`);
  }
}
