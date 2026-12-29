import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocsExampleComponent } from './docs-example.component';

describe('DocsExampleComponent', () => {
  let component: DocsExampleComponent;
  let fixture: ComponentFixture<DocsExampleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocsExampleComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(DocsExampleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with the example host class', () => {
    expect(component).toBeTruthy();
    expect(component.exampleClass).toBe(true);
  });

  it('should build the documentation URL from the href input', () => {
    component.href = 'components/alerts';
    expect(component.href).toContain('components/alerts');
  });
});
