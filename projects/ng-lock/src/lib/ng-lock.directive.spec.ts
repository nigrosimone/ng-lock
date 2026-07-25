import { Component, ElementRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ngLock } from './ng-lock.decorator';
import { NgLockDirective } from './ng-lock.directive';
import { NgLockModule } from './ng-lock.module';
import { NG_LOCK_LOCKED_CLASS } from './ng-lock-types';
import { ngUnlock } from './ng-lock-utils';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('NgLockDirective', () => {
  it('mirrors the lock state of the bound method onto its own element', async () => {
    @Component({
      template: `<button (click)="onClick($event)" #button>test</button>
        <input #input [ngLock]="onClick" />`,
      imports: [NgLockModule],
    })
    class TestComponent {
      button = viewChild.required<ElementRef<HTMLElement>>('button');
      input = viewChild.required<ElementRef<HTMLInputElement>>('input');

      @ngLock()
      async onClick(_event: unknown) {
        await sleep(1);
        return true;
      }
    }

    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const button = component.button().nativeElement;
    const input = component.input().nativeElement;

    expect(input.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);

    void component.onClick({ target: button });
    fixture.detectChanges();
    expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);
    expect(input.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);
    expect(input.getAttribute('disabled')).toBe('disabled');

    await sleep(20);
    expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
    expect(input.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
    expect(input.hasAttribute('disabled')).toBe(false);
  });

  it('works as a standalone import', () => {
    @Component({
      template: '<input #input [ngLock]="onClick" />',
      imports: [NgLockDirective],
    })
    class TestComponent {
      input = viewChild.required<ElementRef<HTMLInputElement>>('input');

      @ngLock({ lockElementFunction: null as never })
      onClick() {
        return true;
      }
    }

    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.onClick();
    fixture.detectChanges();
    expect(component.input().nativeElement.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);

    ngUnlock(component.onClick);
    fixture.detectChanges();
    expect(component.input().nativeElement.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
  });

  it('applies the lockClass configured on the decorated method', () => {
    @Component({
      template: '<input #input [ngLock]="onClick" />',
      imports: [NgLockDirective],
    })
    class TestComponent {
      input = viewChild.required<ElementRef<HTMLInputElement>>('input');

      @ngLock({ lockElementFunction: null as never, lockClass: 'custom-lock' })
      onClick() {
        return true;
      }
    }

    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.onClick();
    fixture.detectChanges();
    expect(component.input().nativeElement.classList.contains('custom-lock')).toBe(true);
  });

  it('stops following the method once the view is destroyed', () => {
    @Component({
      template: '<input #input [ngLock]="onClick" />',
      imports: [NgLockDirective],
    })
    class TestComponent {
      input = viewChild.required<ElementRef<HTMLInputElement>>('input');

      @ngLock({ lockElementFunction: null as never })
      onClick() {
        return true;
      }
    }

    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const input = component.input().nativeElement;

    fixture.destroy();
    component.onClick();

    expect(input.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
  });

  it('rejects a method that was never decorated', () => {
    @Component({
      template: '<input [ngLock]="onClick" />',
      imports: [NgLockDirective],
    })
    class TestComponent {
      onClick() {
        return true;
      }
    }

    const fixture = TestBed.createComponent(TestComponent);
    expect(() => fixture.detectChanges()).toThrow(/must be a @ngLock\(\) decorated function/);
  });
});
