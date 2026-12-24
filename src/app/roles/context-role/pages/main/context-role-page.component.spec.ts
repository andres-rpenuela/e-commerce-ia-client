import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContextRolePageComponent } from './context-role-page.component';

describe('ContextRolePage', () => {
  let component: ContextRolePageComponent;
  let fixture: ComponentFixture<ContextRolePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextRolePageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContextRolePageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
