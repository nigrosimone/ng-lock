/**
 * Compiled by check-min-angular.mjs like type-errors.ts, but for the TypeScript API: every line
 * that ends with an `expect-error` line comment must be reported, and nothing else. On its own
 * file because ngc skips the template diagnostics when there are TypeScript errors.
 */
import { ngLock, ngLockElementByQuerySelector, ngUnlock, withNgLockContext } from 'ng-lock';

export class TypeErrorsApi {
  @ngLock({ maxCall: 'two' }) // expect-error
  save(): void {
    ngUnlock(this.save, 42); // expect-error
    withNgLockContext('save'); // expect-error
  }

  @ngLock({ lockElementFunction: ngLockElementByQuerySelector }) // expect-error
  load(): void {
    ngUnlock(this.load);
  }
}
