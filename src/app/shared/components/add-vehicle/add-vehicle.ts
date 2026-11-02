import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { catchError, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import {
  PLATE_COUNTRIES,
  PlateCountry,
  getCountryConfig,
  isValidPlate,
  normalizePlate,
} from '../../../core/data/plate-countries';
import { Vehicle } from '../../../core/models/vehicle.model';
import { VehicleService } from '../../../core/services/vehicle.service';

const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/;

function plateFormatValidator(group: AbstractControl): ValidationErrors | null {
  const country = group.get('country')?.value as PlateCountry;
  const plate = group.get('plate')?.value as string;
  return !plate || isValidPlate(country, plate) ? null : { plateFormat: true };
}

@Component({
  selector: 'app-add-vehicle',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslocoPipe],
  templateUrl: './add-vehicle.html',
  styleUrl: './add-vehicle.scss',
})
export class AddVehicle {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly vehicleService = inject(VehicleService);

  readonly countries = PLATE_COUNTRIES;
  readonly countryConfig = getCountryConfig;

  private readonly subtitles = {
    plate: 'addVehicle.subtitlePlate',
    found: 'addVehicle.subtitleFound',
    manual: 'addVehicle.subtitleManual',
  } as const;

  readonly step = signal<'plate' | 'found' | 'manual'>('plate');
  readonly subtitleKey = computed(() => this.subtitles[this.step()]);
  readonly country = signal<PlateCountry>('ES');
  readonly plate = signal('');
  readonly foundVehicle = signal<Vehicle | null>(null);
  readonly makes = signal<string[]>([]);
  readonly modelOptions = signal<string[]>([]);
  readonly errorKey = signal<string | null>(null);
  readonly noticeKey = signal<string | null>(null);
  readonly isLoading = signal(false);

  readonly plateForm = this.fb.nonNullable.group(
    {
      country: ['ES' as PlateCountry, [Validators.required]],
      plate: ['', [Validators.required]],
    },
    { validators: [plateFormatValidator] }
  );

  readonly detailsForm = this.fb.nonNullable.group({
    make: ['', [Validators.required, Validators.maxLength(60)]],
    model: ['', [Validators.required, Validators.maxLength(80)]],
    displacementCc: [null as number | null, [Validators.min(50), Validators.max(20000)]],
    vin: ['', [Validators.pattern(VIN_PATTERN)]],
  });

  constructor() {
    this.vehicleService
      .getMakes()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (makes) => this.makes.set(makes),
        error: () => this.makes.set([]),
      });

    this.detailsForm.controls.make.valueChanges
      .pipe(
        map((value) => this.findMake(value)),
        distinctUntilChanged(),
        switchMap((make) =>
          make
            ? this.vehicleService.getModels(make).pipe(catchError(() => of([] as string[])))
            : of([] as string[])
        ),
        takeUntilDestroyed()
      )
      .subscribe((options) => {
        this.modelOptions.set(options);

        const model = this.detailsForm.controls.model.value.trim().toLowerCase();
        const modelBelongsToMake = options.some((option) => option.toLowerCase() === model);
        if (options.length > 0 && model && !modelBelongsToMake) {
          this.detailsForm.controls.model.setValue('');
        }
      });
  }

  normalizeInput(event: Event, control: AbstractControl): void {
    const input = event.target as HTMLInputElement;
    const normalized = normalizePlate(input.value);
    if (normalized !== input.value) {
      control.setValue(normalized);
    }
  }

  checkPlate(): void {
    if (this.plateForm.invalid) {
      this.plateForm.markAllAsTouched();
      return;
    }

    const { country, plate } = this.plateForm.getRawValue();
    this.country.set(country);
    this.plate.set(plate);
    this.isLoading.set(true);
    this.errorKey.set(null);

    this.vehicleService.lookupPlate(country, plate).subscribe({
      next: (result) => {
        this.isLoading.set(false);

        if (result.status === 'ALREADY_IN_FLEET') {
          this.errorKey.set('addVehicle.errorAlreadyInFleet');
        } else if (result.status === 'FOUND' && result.vehicle) {
          this.foundVehicle.set(result.vehicle);
          this.step.set('found');
        } else {
          this.goToManual('addVehicle.noticeNotFound');
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.goToManual('addVehicle.noticeLookupFailed');
      },
    });
  }

  backToPlate(): void {
    this.step.set('plate');
    this.foundVehicle.set(null);
    this.errorKey.set(null);
    this.noticeKey.set(null);
  }

  addToFleet(): void {
    const vehicle = this.foundVehicle();
    if (!vehicle) {
      return;
    }

    this.isLoading.set(true);
    this.errorKey.set(null);

    this.vehicleService.addToFleet(vehicle.id).subscribe({
      next: () => this.goToFleet(),
      error: (err) => this.handleError(err),
    });
  }

  save(): void {
    if (this.detailsForm.invalid) {
      this.detailsForm.markAllAsTouched();
      this.errorKey.set('addVehicle.errorInvalid');
      return;
    }

    const value = this.detailsForm.getRawValue();

    this.isLoading.set(true);
    this.errorKey.set(null);

    this.vehicleService
      .createVehicle({
        plate: this.plate(),
        country: this.country(),
        make: this.findMake(value.make) ?? value.make.trim().toUpperCase(),
        model: value.model.trim().toUpperCase(),
        displacementCc: value.displacementCc,
        vin: value.vin || null,
      })
      .subscribe({
        next: () => this.goToFleet(),
        error: (err) => this.handleError(err),
      });
  }

  private findMake(value: string): string | undefined {
    const typed = value.trim().toLowerCase();
    return this.makes().find((make) => make.toLowerCase() === typed);
  }

  private goToManual(noticeKey: string): void {
    this.detailsForm.reset();
    this.modelOptions.set([]);
    this.noticeKey.set(noticeKey);
    this.step.set('manual');
  }

  private goToFleet(): void {
    this.router.navigate(['/owner-portal/dashboard'], { queryParams: { section: 'vehicles' } });
  }

  private handleError(err: { error?: { code?: string } }): void {
    const code = err.error?.code;
    this.errorKey.set(
      code === 'VEHICLE_ALREADY_EXISTS'
        ? 'addVehicle.errorVehicleExists'
        : code === 'VIN_ALREADY_EXISTS'
          ? 'addVehicle.errorVinExists'
          : code === 'ALREADY_IN_FLEET'
            ? 'addVehicle.errorAlreadyInFleet'
            : code === 'VALIDATION_ERROR'
              ? 'addVehicle.errorInvalid'
              : 'addVehicle.errorGeneric'
    );
    this.isLoading.set(false);
  }
}