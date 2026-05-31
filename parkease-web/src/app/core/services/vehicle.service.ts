import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Vehicle, VehicleRequest } from '../models/models';

const API = 'http://localhost:8080/api/v1/vehicles';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  constructor(private http: HttpClient) {}

  getMyVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${API}/my`);
  }

  getVehicleById(id: number): Observable<Vehicle> {
    return this.http.get<Vehicle>(`${API}/${id}`);
  }

  addVehicle(req: VehicleRequest): Observable<Vehicle> {
    return this.http.post<Vehicle>(API, req);
  }

  updateVehicle(id: number, req: VehicleRequest): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${API}/${id}`, req);
  }

  deleteVehicle(id: number): Observable<any> {
    return this.http.delete(`${API}/${id}`);
  }

  setDefault(id: number): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${API}/${id}/default`, {});
  }
}
