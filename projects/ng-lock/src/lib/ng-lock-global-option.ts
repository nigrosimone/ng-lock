import type { NgLockOption } from './ng-lock-types';

let globalOption: NgLockOption = {};

/**
 * Return the application-wide defaults set by `provideNgLock(options)`.
 * @internal
 */
export const getNgLockGlobalOption = (): NgLockOption => globalOption;

/**
 * Set the application-wide defaults, merged under the options of each `@ngLock()`.
 * @internal
 */
export const setNgLockGlobalOption = (option: NgLockOption): void => {
  globalOption = { ...option };
};
