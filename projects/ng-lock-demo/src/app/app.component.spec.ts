import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ngIsLock, ngUnlock, provideNgLock } from 'ng-lock';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideNgLock(),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('locks a method after the first call and releases it on demand', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(ngIsLock(component.onNoUnlock)).toBe(false);
    // the default finder reads the element off the event, so it needs a dispatched-looking one
    component.onNoUnlock({ currentTarget: document.createElement('button') } as never);
    expect(ngIsLock(component.onNoUnlock)).toBe(true);

    ngUnlock(component.onNoUnlock);
    expect(ngIsLock(component.onNoUnlock)).toBe(false);
  });

  it('releases every locked method at once', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    // the default finder reads the element off the event, so it needs a dispatched-looking one
    component.onNoUnlock({ currentTarget: document.createElement('button') } as never);
    expect(ngIsLock(component.onNoUnlock)).toBe(true);

    component.onNgUnlockAll();
    expect(ngIsLock(component.onNoUnlock)).toBe(false);
  });

  it('adds a spinner while locked with the custom strategy', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const button = document.createElement('button');

    const done = component.spinner({ currentTarget: button } as never);
    expect(button.querySelector('.spinner')).not.toBeNull();
    expect(button.hasAttribute('disabled')).toBe(true);

    await done;
    expect(button.querySelector('.spinner')).toBeNull();
    expect(button.hasAttribute('disabled')).toBe(false);
  });

  it('keeps the button focusable with the aria-disabled strategy', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const button = document.createElement('button');

    const done = component.ariaDisabled({ currentTarget: button } as never);
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBe('true');

    await done;
    expect(button.hasAttribute('aria-disabled')).toBe(false);
  });
});
