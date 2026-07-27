import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoplianceTrafficLight } from './copliance-traffic-light';

describe('CoplianceTrafficLight', () => {
  let component: CoplianceTrafficLight;
  let fixture: ComponentFixture<CoplianceTrafficLight>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoplianceTrafficLight],
    }).compileComponents();

    fixture = TestBed.createComponent(CoplianceTrafficLight);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
