import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PharmacistHome } from './pharmacist-home';

describe('PharmacistHome', () => {
  let component: PharmacistHome;
  let fixture: ComponentFixture<PharmacistHome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacistHome],
    }).compileComponents();

    fixture = TestBed.createComponent(PharmacistHome);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
