import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplianceTypes } from './compliance-types';

describe('ComplianceTypes', () => {
  let component: ComplianceTypes;
  let fixture: ComponentFixture<ComplianceTypes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplianceTypes],
    }).compileComponents();

    fixture = TestBed.createComponent(ComplianceTypes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
