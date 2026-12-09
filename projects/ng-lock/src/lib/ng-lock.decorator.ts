import { signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  NG_IS_LOCK_CALLBACK,
  NG_LOCK_LOCKED_CLASS,
  NG_LOCK_OPTION,
  NG_LOCK_SIGNAL,
  NG_LOCK_SUBJECT,
  NG_UNLOCK_CALLBACK,
  NgLockAllOption,
  NgLockOption,
} from './ng-lock-types';
import { isObserver, isPromise, ngLockHtmlElement, ngUnLockHtmlElement } from './ng-lock-utils';
import { ngLockElementByTargetEventArgument } from './ng-lock-element-finder';
import { ngLockStrategyDisabled } from './ng-lock-strategy';
import { getNgLockGlobalOption } from './ng-lock-global-option';

/**
 * ngLock default options
 * @see NgLockOption
 */
export const NgLockDefaultOption: NgLockAllOption = {
  maxCall: 1,
  unlockTimeout: null,
  lockElementFunction: ngLockElementByTargetEventArgument(),
  lockClass: NG_LOCK_LOCKED_CLASS,
  returnLastResultWhenLocked: false,
  unlockOnPromiseResolve: true,
  unlockOnObservableChanges: true,
  lockStrategy: ngLockStrategyDisabled,
  debug: false,
} as const;

/**
 * Lock the decorated function.
 *
 * The options are merged over the application-wide defaults given to `provideNgLock(options)`,
 * which are merged over `NgLockDefaultOption`. They are read on the first call of the method
 * (or the first `ngLockOption()`), so the defaults set while bootstrapping already apply.
 * @param {NgLockOption} options (optional) NgLockOption
 * @return {MethodDecorator} Return a MethodDecorator
 */
export function ngLock(options?: NgLockOption): MethodDecorator {
  return function <T>(
    _target: object,
    key: string | symbol,
    descriptor: TypedPropertyDescriptor<T>,
  ): TypedPropertyDescriptor<T> | void {
    // resolved lazily: the decorator runs when the class is defined, before provideNgLock()
    let resolvedOptions: NgLockAllOption | null = null;
    const getOptions = (): NgLockAllOption =>
      (resolvedOptions ??= { ...NgLockDefaultOption, ...getNgLockGlobalOption(), ...options });

    // only the decorator's own `debug` is known this early
    if (options?.debug) {
      console.log(`NgLock: decorate method "${key.toString()}"`);
    }

    let callCounter = 0;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
    let elementToLock: Element | null = null;
    let lastResult: any;

    const originalMethod: any = descriptor.value;
    const ngLockSignal = signal(false);
    const ngLockSubject = new BehaviorSubject(false);

    const ngLockLog = (...args: unknown[]): void => {
      if (getOptions().debug) {
        console.log(...args);
      }
    };

    const ngUnlockCallback = (log: string): void => {
      let message = `NgLock: unlock method "${key.toString()}"`;
      message += `, reason: ${log ?? 'ngUnlock'}`;
      if (!ngIsLockCallback()) {
        message += ' (warning! the method is already unlocked)';
      }
      ngLockLog(message);

      callCounter = 0;

      ngUnLockHtmlElement(elementToLock, getOptions());

      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }

      ngLockSignal.set(false);
      ngLockSubject.next(false);
    };

    const ngIsLockCallback = (): boolean => callCounter >= getOptions().maxCall;

    descriptor.value = function (...args: unknown[]) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      const self = this;
      const _options = getOptions();

      if (ngIsLockCallback()) {
        ngLockLog(`NgLock: method "${key.toString()}" locked`);
        if (_options.returnLastResultWhenLocked) {
          return lastResult;
        }
        return;
      }
      callCounter++;

      if (typeof _options.lockElementFunction === 'function') {
        elementToLock = _options.lockElementFunction(self, args);
      }
      if (ngIsLockCallback()) {
        ngLockHtmlElement(elementToLock, _options);
        ngLockSignal.set(true);
        ngLockSubject.next(true);
        if (_options.unlockTimeout && _options.unlockTimeout > 0) {
          timeoutHandle = setTimeout(
            () => ngUnlockCallback('unlockTimeout reached'),
            _options.unlockTimeout,
          );
        }
      }

      lastResult = originalMethod.apply(self, args);
      ngLockLog(`NgLock: execute method "${key.toString()}"`);

      if (_options.unlockOnPromiseResolve && isPromise(lastResult)) {
        // `finally` returns a new promise that settles the same way as the original.
        // The caller owns `lastResult` and its rejection: swallowing it here only
        // discards the copy, which nobody can see and which would otherwise surface
        // as an unhandled rejection.
        lastResult.finally(() => ngUnlockCallback('Promise resolved')).catch(() => undefined);
      } else if (_options.unlockOnObservableChanges && isObserver(lastResult)) {
        const partialObserver = lastResult.destination.partialObserver;
        const obsNext = partialObserver.next;
        if (typeof obsNext === 'function') {
          partialObserver.next = function (this: unknown, ...args: unknown[]) {
            ngUnlockCallback('Subscription changes');
            // spread: the subscriber expects the value, not an array holding it
            return obsNext.apply(this ?? partialObserver, args as [unknown]);
          };
        }
        const obsError = partialObserver.error;
        if (typeof obsError === 'function') {
          partialObserver.error = function (this: unknown, ...args: unknown[]) {
            ngUnlockCallback('Subscription error');
            return obsError.apply(this ?? partialObserver, args as [unknown]);
          };
        }
        const obsComplete = partialObserver.complete;
        if (typeof obsComplete === 'function') {
          partialObserver.complete = function (this: unknown) {
            ngUnlockCallback('Subscription complete');
            return obsComplete.call(this ?? partialObserver);
          };
        }
      }
      return lastResult;
    } as unknown as T;

    Object.defineProperty(descriptor.value, 'ngLock', {
      value: {
        [NG_LOCK_OPTION]: getOptions,
        [NG_UNLOCK_CALLBACK]: ngUnlockCallback,
        [NG_IS_LOCK_CALLBACK]: ngIsLockCallback,
        [NG_LOCK_SIGNAL]: () => ngLockSignal.asReadonly(),
        [NG_LOCK_SUBJECT]: () => ngLockSubject.asObservable(),
      },
      enumerable: true,
      writable: false,
    });

    return descriptor;
  };
}
