import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DevisTabComponent } from './devis-tab.component';

describe('DevisTabComponent', () => {
  let component: DevisTabComponent;
  let fixture: ComponentFixture<DevisTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DevisTabComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DevisTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
