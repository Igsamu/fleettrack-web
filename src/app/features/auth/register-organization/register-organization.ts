import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AuthService, PreferredLanguage } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register-organization',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslocoPipe],
  templateUrl: './register-organization.html',
  styleUrl: './register-organization.scss',
})
export class RegisterOrganization {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  readonly errorKey = signal<string | null>(null);
  readonly isLoading = signal(false);

  readonly form = this.fb.group({
    organizationName: ['', [Validators.required]],
    taxId: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9]{9}$/)]],
    organizationType: ['FLEET_MANAGER', [Validators.required]],
    contactEmail: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^[+0-9 ()-]{6,30}$/)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    termsAccepted: [false, [Validators.requiredTrue]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorKey.set('register.errorInvalid');
      return;
    }

    this.isLoading.set(true);
    this.errorKey.set(null);

    const value = this.form.getRawValue();

    this.authService
      .registerOrganization({
        organizationName: value.organizationName!,
        taxId: value.taxId!,
        organizationType: value.organizationType as 'FLEET_MANAGER' | 'OWN_FLEET',
        contactEmail: value.contactEmail!,
        phone: value.phone?.trim() || undefined,
        password: value.password!,
        preferredLanguage: this.transloco.getActiveLang() as PreferredLanguage,
        termsAccepted: true,
      })
      .subscribe({
        next: () => this.router.navigate(['/owner-portal/dashboard']),
        error: (err) => {
          const code = err.error?.code;
          this.errorKey.set(
            code === 'TAX_ID_ALREADY_EXISTS'
              ? 'register.errorTaxIdConflict'
              : code === 'EMAIL_ALREADY_EXISTS'
                ? 'register.errorConflict'
                : code === 'VALIDATION_ERROR'
                  ? 'register.errorInvalid'
                  : 'register.errorGeneric'
          );
          this.isLoading.set(false);
        },
      });
  }
}