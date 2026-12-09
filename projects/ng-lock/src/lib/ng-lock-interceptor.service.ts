import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { defer, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { NG_LOCK_CONTEXT } from './ng-lock-token';
import type { NgLockFunction } from './ng-lock-types';
import { isNgLockFunction, ngUnlock } from './ng-lock-utils';

/**
 * In-flight requests per decorated method. A method that sends several requests with
 * withNgLockContext() — in parallel, or chained with switchMap — unlocks when the last
 * of them ends, not when the first one does.
 */
const pendingRequests = new WeakMap<NgLockFunction, number>();

/**
 * Track the request carrying a withNgLockContext() and unlock its method when the last
 * request of that method completes, errors or is unsubscribed.
 */
const ngLockTrackRequest = <T>(
  req: HttpRequest<unknown>,
  handle: () => Observable<HttpEvent<T>>,
): Observable<HttpEvent<T>> => {
  const method: NgLockFunction = req.context.get(NG_LOCK_CONTEXT);
  // the token defaults to a no-op function, so `typeof method === 'function'`
  // is true for every request that never called withNgLockContext()
  if (!isNgLockFunction(method)) {
    return handle();
  }
  return defer(() => {
    pendingRequests.set(method, (pendingRequests.get(method) ?? 0) + 1);
    return handle().pipe(
      finalize(() => {
        const pending = (pendingRequests.get(method) ?? 1) - 1;
        if (pending > 0) {
          pendingRequests.set(method, pending);
          return;
        }
        pendingRequests.delete(method);
        ngUnlock(method, 'HTTP response');
      }),
    );
  });
};

/**
 * Functional interceptor: register it with `provideHttpClient(withInterceptors([ngLockInterceptor]))`.
 */
export const ngLockInterceptor: HttpInterceptorFn = (req, next) =>
  ngLockTrackRequest(req, () => next(req));

/**
 * Class interceptor, registered by `provideNgLock()` and `NgLockModule`;
 * it needs `provideHttpClient(withInterceptorsFromDi())`.
 */
@Injectable()
export class NgLockInterceptorService implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return ngLockTrackRequest(req, () => next.handle(req));
  }
}
