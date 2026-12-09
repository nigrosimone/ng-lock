import { firstValueFrom, take, toArray } from 'rxjs';

import { ngLock } from './ng-lock.decorator';
import { ngLockStrategyAriaDisabled } from './ng-lock-strategy';
import {
  NG_CALLBACKS,
  NG_IS_LOCK_CALLBACK,
  NG_LOCK_LOCKED_CLASS,
  NG_LOCK_OPTION,
  NG_LOCK_SIGNAL,
  NG_LOCK_SUBJECT,
  NG_UNLOCK_CALLBACK,
  NgLockFunction,
  NgLockOption,
} from './ng-lock-types';
import {
  isNgLockFunction,
  isObserver,
  isPromise,
  ngCallbacks,
  ngIsLock,
  ngLockHtmlElement,
  ngLockObservable,
  ngLockOption,
  ngLockSignal,
  ngUnLockHtmlElement,
  ngUnlock,
  ngUnlockAll,
} from './ng-lock-utils';

function decorate(fn: NgLockFunction, options?: NgLockOption): NgLockFunction {
  const descriptor = { value: fn };
  ngLock({ lockElementFunction: null as never, ...options })({}, 'test', descriptor as never);
  return descriptor.value;
}

describe('ngCallbacks', () => {
  it('rejects anything that is not a function', () => {
    expect(() => ngCallbacks(null as never, NG_UNLOCK_CALLBACK)).toThrow(
      new Error('"method" param must be a function.'),
    );
  });

  it('rejects an unknown callback name', () => {
    const f = () => undefined;
    expect(() => ngCallbacks(f, 'TEST' as NG_CALLBACKS)).toThrow(
      new Error('"callback" param "TEST" must be a NG_CALLBACKS.'),
    );
  });

  it('rejects a function that was never decorated', () => {
    const f = () => undefined;
    expect(() => ngCallbacks(f, NG_UNLOCK_CALLBACK)).toThrow(
      new Error('"method" param (function f) must be a @ngLock() decorated function.'),
    );
  });

  it('returns each of the five callbacks of a decorated method', () => {
    const method = decorate(() => undefined);
    for (const callback of [
      NG_UNLOCK_CALLBACK,
      NG_IS_LOCK_CALLBACK,
      NG_LOCK_SIGNAL,
      NG_LOCK_SUBJECT,
      NG_LOCK_OPTION,
    ] as const) {
      expect(typeof ngCallbacks(method, callback)).toBe('function');
    }
  });
});

describe('ngIsLock / ngUnlock', () => {
  it('reports and clears the lock', () => {
    const method = decorate(() => undefined);

    expect(ngIsLock(method)).toBe(false);
    method();
    expect(ngIsLock(method)).toBe(true);
    ngUnlock(method);
    expect(ngIsLock(method)).toBe(false);
  });

  it('is a no-op on a method that is already unlocked', () => {
    const method = decorate(() => undefined);
    expect(() => ngUnlock(method)).not.toThrow();
    expect(ngIsLock(method)).toBe(false);
  });
});

describe('ngUnlockAll', () => {
  it('unlocks every decorated method of a component instance', () => {
    class Component {
      @ngLock({ lockElementFunction: null as never })
      first() {
        return 'first';
      }

      @ngLock({ lockElementFunction: null as never })
      second() {
        return 'second';
      }

      plain() {
        return 'plain';
      }
    }

    const component = new Component();
    component.first();
    component.second();
    expect(ngIsLock(component.first)).toBe(true);
    expect(ngIsLock(component.second)).toBe(true);

    ngUnlockAll(component);

    expect(ngIsLock(component.first)).toBe(false);
    expect(ngIsLock(component.second)).toBe(false);
    // the undecorated method is simply skipped
    expect(component.plain()).toBe('plain');
  });

  it('tolerates an instance with nothing decorated on it', () => {
    class Empty {
      plain() {
        return 1;
      }
    }
    expect(() => ngUnlockAll(new Empty())).not.toThrow();
  });
});

describe('ngLockSignal', () => {
  it('tracks the lock state', () => {
    const method = decorate(() => undefined);
    const locked = ngLockSignal(method);

    expect(locked()).toBe(false);
    method();
    expect(locked()).toBe(true);
    ngUnlock(method);
    expect(locked()).toBe(false);
  });

  it('is read-only', () => {
    const method = decorate(() => undefined);
    expect('set' in ngLockSignal(method)).toBe(false);
  });
});

describe('ngLockObservable', () => {
  it('emits the current state and then every change', async () => {
    const method = decorate(() => undefined);
    const states = firstValueFrom(ngLockObservable(method).pipe(take(3), toArray()));

    method();
    ngUnlock(method);

    expect(await states).toEqual([false, true, false]);
  });
});

describe('ngLockOption', () => {
  it('returns the options the method was decorated with', () => {
    const method = decorate(() => undefined, { maxCall: 3, lockClass: 'custom' });
    expect(ngLockOption(method).maxCall).toBe(3);
    expect(ngLockOption(method).lockClass).toBe('custom');
  });
});

describe('ngLockHtmlElement / ngUnLockHtmlElement', () => {
  it('adds and removes the class and the disabled attributes', () => {
    const el = document.createElement('button');

    ngLockHtmlElement(el, { lockClass: NG_LOCK_LOCKED_CLASS });
    expect(el.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);
    expect(el.getAttribute('disabled')).toBe('disabled');
    expect(el.getAttribute('aria-disabled')).toBe('true');
    expect(el.getAttribute('aria-busy')).toBe('true');

    ngUnLockHtmlElement(el, { lockClass: NG_LOCK_LOCKED_CLASS });
    expect(el.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
    expect(el.hasAttribute('disabled')).toBe(false);
    expect(el.hasAttribute('aria-disabled')).toBe(false);
    expect(el.hasAttribute('aria-busy')).toBe(false);
  });

  it('leaves the native disabled attribute out with ngLockStrategyAriaDisabled', () => {
    const el = document.createElement('button');
    const options = { lockClass: NG_LOCK_LOCKED_CLASS, lockStrategy: ngLockStrategyAriaDisabled };

    ngLockHtmlElement(el, options);
    expect(el.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(true);
    expect(el.hasAttribute('disabled')).toBe(false);
    expect(el.getAttribute('aria-disabled')).toBe('true');
    expect(el.getAttribute('aria-busy')).toBe('true');

    ngUnLockHtmlElement(el, options);
    expect(el.classList.contains(NG_LOCK_LOCKED_CLASS)).toBe(false);
    expect(el.hasAttribute('aria-disabled')).toBe(false);
    expect(el.hasAttribute('aria-busy')).toBe(false);
  });

  it('hands the element and the options to a custom strategy', () => {
    const el = document.createElement('button');
    const calls: string[] = [];
    const options = {
      lockClass: 'busy',
      lockStrategy: {
        lock: (element: Element, opt: { lockClass?: string }) =>
          calls.push(`lock ${element.tagName} ${opt.lockClass}`),
        unlock: (element: Element, opt: { lockClass?: string }) =>
          calls.push(`unlock ${element.tagName} ${opt.lockClass}`),
      },
    };

    ngLockHtmlElement(el, options);
    ngUnLockHtmlElement(el, options);
    expect(calls).toEqual(['lock BUTTON busy', 'unlock BUTTON busy']);
    expect(el.attributes.length).toBe(0);
  });

  it('still sets the attributes when no lockClass is configured', () => {
    const el = document.createElement('button');

    ngLockHtmlElement(el, { lockClass: undefined });
    expect(el.className).toBe('');
    expect(el.getAttribute('disabled')).toBe('disabled');

    ngUnLockHtmlElement(el, { lockClass: undefined });
    expect(el.hasAttribute('disabled')).toBe(false);
  });

  it('does nothing when there is no element', () => {
    expect(() => ngLockHtmlElement(null, {})).not.toThrow();
    expect(() => ngUnLockHtmlElement(null, {})).not.toThrow();
  });
});

describe('isPromise', () => {
  it('recognises a native promise', () => {
    expect(isPromise(Promise.resolve())).toBe(true);
    expect(isPromise((async () => Promise.resolve(1))())).toBe(true);
  });

  it('rejects everything else', () => {
    expect(isPromise(null)).toBe(false);
    expect(isPromise(undefined)).toBe(false);
    expect(isPromise(42)).toBe(false);
    expect(isPromise({})).toBe(false);
    // a bare thenable is not a Promise, and is deliberately not treated as one
    expect(isPromise({ then: () => undefined, finally: () => undefined })).toBe(false);
  });
});

describe('isNgLockFunction', () => {
  it('recognises a decorated method', () => {
    expect(isNgLockFunction(decorate(() => undefined))).toBe(true);
  });

  it('rejects a plain function and everything that is not one', () => {
    expect(isNgLockFunction(() => undefined)).toBe(false);
    expect(isNgLockFunction(function () {})).toBe(false);
    expect(isNgLockFunction(null)).toBe(false);
    expect(isNgLockFunction(undefined)).toBe(false);
    expect(isNgLockFunction({})).toBe(false);
    expect(isNgLockFunction('ngLock')).toBe(false);
  });
});

describe('isObserver', () => {
  it('recognises the shape of a subscriber', () => {
    expect(isObserver({ destination: { partialObserver: {} } })).toBe(true);
  });

  it('rejects everything else', () => {
    expect(isObserver(null)).toBe(false);
    expect(isObserver(undefined)).toBe(false);
    expect(isObserver({})).toBe(false);
    expect(isObserver({ destination: {} })).toBe(false);
  });
});
