import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { NgLockInterceptorService } from './ng-lock-interceptor.service';
import { setNgLockGlobalOption } from './ng-lock-global-option';
import type { NgLockOption } from './ng-lock-types';

/**
 * Provide NgLock: registers the class interceptor (`NgLockInterceptorService`, which needs
 * `provideHttpClient(withInterceptorsFromDi())`) and, if given, the application-wide defaults
 * for every `@ngLock()`. The options of a decorator win over these defaults.
 *
 * @param {NgLockOption} options (optional) application-wide defaults, e.g. `{ unlockTimeout: 10000 }`
 */
export function provideNgLock(options?: NgLockOption): EnvironmentProviders[] {
  if (options) {
    setNgLockGlobalOption(options);
  }
  return [
    makeEnvironmentProviders([
      {
        provide: HTTP_INTERCEPTORS,
        useClass: NgLockInterceptorService,
        multi: true,
      },
    ]),
  ];
}
