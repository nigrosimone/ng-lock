import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { NG_LOCK_CONTEXT } from './ng-lock-token';
import type { NgLockFunction } from './ng-lock-types';
import { isNgLockFunction, ngUnlock } from './ng-lock-utils';

@Injectable()
export class NgLockInterceptorService implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      finalize(() => {
        const context: NgLockFunction = req.context.get(NG_LOCK_CONTEXT);
        // the token defaults to a no-op function, so `typeof context === 'function'`
        // is true for every request that never called withNgLockContext()
        if (isNgLockFunction(context)) {
          ngUnlock(context, 'HTTP response');
        }
      }),
    );
  }
}
