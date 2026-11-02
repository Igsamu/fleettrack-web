import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PlateCountry } from '../data/plate-countries';
import { CreateVehicleRequest, PlateLookupResponse, Vehicle } from '../models/vehicle.model';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly http = inject(HttpClient);

  getMakes(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/vehicle-catalog/makes`);
  }

  getModels(make: string): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/vehicle-catalog/models`, {
      params: { make },
    });
  }

  lookupPlate(country: PlateCountry, plate: string): Observable<PlateLookupResponse> {
    return this.http.get<PlateLookupResponse>(`${environment.apiUrl}/vehicles/lookup`, {
      params: { country, plate },
    });
  }

  createVehicle(request: CreateVehicleRequest): Observable<Vehicle> {
    return this.http.post<Vehicle>(`${environment.apiUrl}/vehicles`, request);
  }

  addToFleet(vehicleId: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/vehicles/${vehicleId}/fleet`, {});
  }
}