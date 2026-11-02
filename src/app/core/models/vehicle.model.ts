import { PlateCountry } from '../data/plate-countries';

export interface Vehicle {
  id: string;
  plate: string;
  country: PlateCountry;
  make: string;
  model: string;
  displacementCc: number | null;
  vin: string | null;
}

export type PlateLookupStatus = 'ALREADY_IN_FLEET' | 'FOUND' | 'NOT_FOUND';

export interface PlateLookupResponse {
  status: PlateLookupStatus;
  vehicle: Vehicle | null;
}

export interface CreateVehicleRequest {
  plate: string;
  country: PlateCountry;
  make: string;
  model: string;
  displacementCc: number | null;
  vin: string | null;
}