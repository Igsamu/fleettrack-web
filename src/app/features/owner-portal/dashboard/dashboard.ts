import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Organization } from '../../../core/models/organization.model';
import { AuthService } from '../../../core/services/auth.service';
import { OrganizationService } from '../../../core/services/organization.service';

type Section = 'overview' | 'vehicles' | 'company';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TranslocoPipe, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly authService = inject(AuthService);
  private readonly organizationService = inject(OrganizationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly user = this.authService.currentUser;

  readonly sections: { id: Section; labelKey: string }[] = [
    { id: 'overview', labelKey: 'ownerDashboard.nav.overview' },
    { id: 'vehicles', labelKey: 'ownerDashboard.nav.vehicles' },
    { id: 'company', labelKey: 'ownerDashboard.nav.company' },
  ];

  readonly section = signal<Section>(this.initialSection());
  readonly organization = signal<Organization | null>(null);
  readonly isLoading = signal(true);
  readonly loadFailed = signal(false);

  readonly trialDaysLeft = computed(() => {
    const org = this.organization();
    if (!org || org.plan !== 'TRIAL' || !org.trialExpiresAt) {
      return null;
    }
    const msLeft = new Date(org.trialExpiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(msLeft / 86_400_000));
  });

  constructor() {
    this.organizationService
      .getMyOrganization()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (organization) => {
          this.organization.set(organization);
          this.isLoading.set(false);
        },
        error: () => {
          this.loadFailed.set(true);
          this.isLoading.set(false);
        },
      });
  }

  addVehicle(): void {
    this.router.navigate(['/owner-portal/vehicles/new']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  private initialSection(): Section {
    const requested = this.route.snapshot.queryParamMap.get('section');
    return this.sections.some((item) => item.id === requested) ? (requested as Section) : 'overview';
  }
}