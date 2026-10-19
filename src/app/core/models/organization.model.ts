export type OrganizationType = 'FLEET_MANAGER' | 'OWN_FLEET';
export type OrganizationPlan = 'TRIAL' | 'FREE' | 'PRO';

export interface Organization {
  id: string;
  name: string;
  taxId: string;
  organizationType: OrganizationType;
  contactEmail: string;
  phone: string | null;
  plan: OrganizationPlan;
  trialExpiresAt: string | null;
  maxVehicles: number | null;
  storageLimitMb: number | null;
  createdAt: string;
}