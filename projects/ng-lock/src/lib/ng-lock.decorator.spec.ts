import { Component, ElementRef, signal, viewChild, ViewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { ngLock, NgLockDefaultOption } from './ng-lock.decorator';
import { NgLockModule } from './ng-lock.module';
import { NG_LOCK_LOCKED_CLASS, NgLockFunction, NgLockOption } from './ng-lock-types';
import { ngIsLock, ngLockOption, ngUnlock } from './ng-lock-utils';
import { provideNgLock } from './ng-lock-provider';
import { setNgLockGlobalOption } from './ng-lock-global-option';
import { ngLockStrategyAriaDisabled } from './ng-lock-strategy';
import {
  ngLockElementByComponentProperty,
  ngLockElementByQuerySelector,
  ngLockElementByTargetEventArgument,
} from './ng-lock-element-finder';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Applies the decorator to a bare descriptor, the way TypeScript would. */
function decorate(fn: NgLockFunction, options?: NgLockOption): NgLockFunction {
  const descriptor = { value: fn };
  ngLock(options)({}, 'test', descriptor as never);
  return descriptor.value;
}

describe('ngLock decorator', () => {
  describe('call counting', () => {
    it('runs once and then swallows the call, by default', () => {
      let count = 0;
      const method = decorate(() => ++count);
      const el = document.createElement('div');

      expect(method(el as never)).toBe(1);
      expect(method(el as never)).toBeUndefined();
      expect(count).toBe(1);
    });

    it('honours maxCall', () => {
      let count = 0;
      const method = decorate(() => ++count, { maxCall: 2 });
      const el = document.createElement('div');

      expect(method(el as never)).toBe(1);
      expect(method(el as never)).toBe(2);
      expect(method(el as never)).toBeUndefined();
    });

    it('replays the last result while locked when asked to', () => {
      let count = 0;
      const method = decorate(() => ++count, { maxCall: 2, returnLastResultWhenLocked: true });
      const el = document.createElement('div');

      expect(method(el as never)).toBe(1);
      expect(method(el as never)).toBe(2);
      expect(method(el as never)).toBe(2);
      expect(method(el as never)).toBe(2);
    });

    it('passes every argument through to the decorated method', () => {
      let seen: unknown[] = [];
      const method = decorate(
        (...args: never[]) => {
          seen = args;
          return args.length;
        },
        { lockElementFunction: null as never },
      );

      expect(method('a', 1, null)).toBe(3);
      expect(seen).toEqual(['a', 1, null]);
    });

    it('keeps `this` bound to the instance', () => {
      class Host {
        value = 'instance';
        method = decorate(
          function (this: Host) {
            return this.value;
          } as never,
          { lockElementFunction: null as never },
        );
      }

      expect(new Host().method()).toBe('instance');
    });
  });

  describe('default options', () => {
    it('exposes the resolved options of a decorated method', () => {
      const method = decorate(() => undefined, { maxCall: 7, lockElementFunction: null as never });
      expect(ngLockOption(method).maxCall).toBe(7);
      // everything not overridden falls back to the default
      expect(ngLockOption(method).lockClass).toBe(NgLockDefaultOption.lockClass);
      expect(ngLockOption(method).debug).toBe(false);
    });

    it('does not let one decorated method mutate the shared defaults', () => {
      decorate(() => undefined, { maxCall: 99, lockElementFunction: null as never });
      expect(NgLockDefaultOption.maxCall).toBe(1);
    });
  });

  describe('application-wide options (provideNgLock)', () => {
    afterEach(() => setNgLockGlobalOption({}));

    it('applies the options given to provideNgLock() under the decorator options', () => {
      const method = decorate(() => undefined, { maxCall: 2, lockElementFunction: null as never });
      // set after the decorator ran, as at bootstrap: the options are read on first use
      provideNgLock({ unlockTimeout: 5000, lockClass: 'app-busy', maxCall: 9 });

      expect(ngLockOption(method).unlockTimeout).toBe(5000);
      expect(ngLockOption(method).lockClass).toBe('app-busy');
      // the decorator wins
      expect(ngLockOption(method).maxCall).toBe(2);
      // the rest falls back to the library default
      expect(ngLockOption(method).debug).toBe(false);
    });

    it('unlocks by the application-wide unlockTimeout', async () => {
      provideNgLock({ unlockTimeout: 20 });
      const method = decorate(() => undefined, { lockElementFunction: null as never });

      method();
      expect(ngIsLock(method)).toBe(true);
      await sleep(40);
      expect(ngIsLock(method)).toBe(false);
    });

    it('keeps the defaults when provideNgLock() is called without options', () => {
      provideNgLock({ lockClass: 'app-busy' });
      provideNgLock();
      const method = decorate(() => undefined, { lockElementFunction: null as never });
      expect(ngLockOption(method).lockClass).toBe('app-busy');
    });
  });

  describe('lockStrategy', () => {
    it('locks the element with the given strategy', () => {
      const method = decorate(() => undefined, { lockStrategy: ngLockStrategyAriaDisabled });
      const button = document.createElement('button');

      method(button as never);
      expect(button.hasAttribute('disabled')).toBe(false);
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.getAttribute('aria-busy')).toBe('true');
      expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);

      ngUnlock(method);
      expect(button.hasAttribute('aria-disabled')).toBe(false);
      expect(button.hasAttribute('aria-busy')).toBe(false);
      expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
    });
  });

  describe('locking the element', () => {
    it('locks the element found by query selector', () => {
      @Component({
        template: '<button (click)="onClick()" id="button" #button>{{ value() }}</button>',
        imports: [NgLockModule],
      })
      class TestComponent {
        button = viewChild.required<ElementRef<HTMLElement>>('button');
        value = signal(0);

        @ngLock({ lockElementFunction: ngLockElementByQuerySelector('button') })
        onClick() {
          this.value.update((current) => current + 1);
        }
      }

      const fixture = TestBed.createComponent(TestComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      const button = component.button().nativeElement;

      expect(fixture.nativeElement.textContent).toBe('0');
      expect(ngIsLock(component.onClick)).toBe(false);

      component.onClick();
      fixture.detectChanges();
      expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);
      expect(button.getAttribute('disabled')).toBe('disabled');
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(fixture.nativeElement.textContent).toBe('1');
      expect(ngIsLock(component.onClick)).toBe(true);

      // locked: the second call does nothing
      component.onClick();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toBe('1');

      ngUnlock(component.onClick);
      fixture.detectChanges();
      expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
      expect(button.hasAttribute('disabled')).toBe(false);
      expect(button.hasAttribute('aria-disabled')).toBe(false);

      component.onClick();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toBe('2');
    });

    it('locks the element held by a component property', () => {
      // NOTE: the property has to hold the element (or an ElementRef) directly, so
      // this finder wants the decorator-based @ViewChild rather than a viewChild()
      // signal query, which would put a getter function there instead.
      @Component({
        template: '<button (click)="onClick()" #button>{{ value() }}</button>',
        imports: [NgLockModule],
      })
      class TestComponent {
        @ViewChild('button') button!: ElementRef<HTMLElement>;
        value = signal(0);

        @ngLock({ lockElementFunction: ngLockElementByComponentProperty('button') })
        onClick() {
          this.value.update((current) => current + 1);
        }
      }

      const fixture = TestBed.createComponent(TestComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.onClick();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toBe('1');
      expect(component.button.nativeElement.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);

      ngUnlock(component.onClick);
      component.onClick();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toBe('2');
    });

    it('locks the element carried by the event argument', () => {
      @Component({
        template: '<button (click)="onClick($event)" #button>{{ value() }}</button>',
        imports: [NgLockModule],
      })
      class TestComponent {
        button = viewChild.required<ElementRef<HTMLElement>>('button');
        value = signal(0);

        @ngLock({ lockElementFunction: ngLockElementByTargetEventArgument() })
        onClick(_event: unknown) {
          this.value.update((current) => current + 1);
        }
      }

      const fixture = TestBed.createComponent(TestComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      const event = { target: component.button().nativeElement };

      component.onClick(event);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toBe('1');

      component.onClick(event);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toBe('1');

      ngUnlock(component.onClick);
      component.onClick(event);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toBe('2');
    });

    it('leaves the DOM alone when there is no element to lock', () => {
      const method = decorate(() => 'done', { lockElementFunction: null as never });
      expect(method()).toBe('done');
      expect(ngIsLock(method)).toBe(true);
    });
  });

  describe('unlockTimeout', () => {
    it('releases the lock once the timeout elapses', async () => {
      let count = 0;
      const method = decorate(() => ++count, {
        lockElementFunction: null as never,
        unlockTimeout: 5,
      });

      expect(method()).toBe(1);
      expect(method()).toBeUndefined();
      expect(ngIsLock(method)).toBe(true);

      await sleep(20);

      expect(ngIsLock(method)).toBe(false);
      expect(method()).toBe(2);
    });

    it('does not leave the timer running after an explicit unlock', async () => {
      let count = 0;
      const method = decorate(() => ++count, {
        lockElementFunction: null as never,
        unlockTimeout: 5,
      });

      method();
      ngUnlock(method);
      expect(method()).toBe(2);
      // the pending timeout must not unlock the second call once it fires
      await sleep(20);
      expect(ngIsLock(method)).toBe(false);
    });
  });

  describe('unlockOnPromiseResolve', () => {
    it('unlocks when the returned promise settles', async () => {
      @Component({
        template: '<button (click)="onClick($event)" #button>test</button>',
        imports: [NgLockModule],
      })
      class TestComponent {
        button = viewChild.required<ElementRef<HTMLElement>>('button');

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

      void component.onClick({ target: button });
      expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);

      await sleep(20);
      expect(button.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
    });

    it('unlocks when the returned promise rejects', async () => {
      const method = decorate(() => Promise.reject(new Error('nope')), {
        lockElementFunction: null as never,
      });

      const result = method() as Promise<never>;
      expect(ngIsLock(method)).toBe(true);
      await expect(result).rejects.toThrow('nope');
      await sleep(1);
      expect(ngIsLock(method)).toBe(false);
    });

    it('stays locked when the option is off', async () => {
      const method = decorate(() => Promise.resolve('ok'), {
        lockElementFunction: null as never,
        unlockOnPromiseResolve: false,
      });

      await (method() as Promise<string>);
      await sleep(1);
      expect(ngIsLock(method)).toBe(true);
    });
  });

  describe('unlockOnObservableChanges', () => {
    it('unlocks on the first emission and hands the value through untouched', async () => {
      const source = new Subject<number>();
      const received: unknown[] = [];
      const method = decorate(() => source.subscribe((value) => received.push(value)), {
        lockElementFunction: null as never,
      });

      method();
      expect(ngIsLock(method)).toBe(true);

      source.next(42);
      await sleep(1);

      expect(ngIsLock(method)).toBe(false);
      // the subscriber must see 42, not [42]
      expect(received).toEqual([42]);
    });

    it('forwards every argument of a multi-value notification', async () => {
      const source = new Subject<{ a: number }>();
      const received: unknown[] = [];
      const method = decorate(() => source.subscribe((value) => received.push(value)), {
        lockElementFunction: null as never,
      });

      method();
      source.next({ a: 1 });
      await sleep(1);

      expect(received).toEqual([{ a: 1 }]);
    });

    it('unlocks on error and passes the error through', async () => {
      const source = new Subject<number>();
      const errors: unknown[] = [];
      const failure = new Error('boom');
      const method = decorate(
        () =>
          source.subscribe({
            next: () => undefined,
            error: (error: unknown) => errors.push(error),
          }),
        { lockElementFunction: null as never },
      );

      method();
      source.error(failure);
      await sleep(1);

      expect(ngIsLock(method)).toBe(false);
      expect(errors).toEqual([failure]);
    });

    it('unlocks on complete', async () => {
      const source = new Subject<number>();
      let completed = false;
      const method = decorate(
        () =>
          source.subscribe({
            next: () => undefined,
            complete: () => (completed = true),
          }),
        { lockElementFunction: null as never },
      );

      method();
      source.complete();
      await sleep(1);

      expect(ngIsLock(method)).toBe(false);
      expect(completed).toBe(true);
    });

    it('stays locked when the option is off', async () => {
      const source = new Subject<number>();
      const method = decorate(() => source.subscribe(() => undefined), {
        lockElementFunction: null as never,
        unlockOnObservableChanges: false,
      });

      method();
      source.next(1);
      await sleep(1);
      expect(ngIsLock(method)).toBe(true);
    });
  });

  describe('debug', () => {
    it('logs nothing unless asked', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
      try {
        const method = decorate(() => undefined, { lockElementFunction: null as never });
        method();
        expect(log).not.toHaveBeenCalled();
      } finally {
        log.mockRestore();
      }
    });

    it('logs the decoration, the execution and the unlock when debug is on', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
      try {
        const method = decorate(() => undefined, {
          lockElementFunction: null as never,
          debug: true,
        });
        method();
        method();
        ngUnlock(method, 'because');

        const messages = log.mock.calls.map((call) => String(call[0]));
        expect(messages.some((message) => message.includes('decorate method'))).toBe(true);
        expect(messages.some((message) => message.includes('execute method'))).toBe(true);
        expect(messages.some((message) => message.includes('locked'))).toBe(true);
        expect(messages.some((message) => message.includes('because'))).toBe(true);
      } finally {
        log.mockRestore();
      }
    });

    it('warns when unlocking something that is not locked', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
      try {
        const method = decorate(() => undefined, {
          lockElementFunction: null as never,
          debug: true,
        });
        ngUnlock(method);

        const messages = log.mock.calls.map((call) => String(call[0]));
        expect(messages.some((message) => message.includes('already unlocked'))).toBe(true);
      } finally {
        log.mockRestore();
      }
    });
  });
});
