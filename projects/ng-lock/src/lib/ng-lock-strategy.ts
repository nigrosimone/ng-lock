import type { NgLockOption, NgLockStrategy } from './ng-lock-types';

/**
 * Default lock strategy: adds the `lockClass` and sets `disabled`, `aria-disabled="true"`
 * and `aria-busy="true"` on the element; unlocking takes them all away.
 */
export const ngLockStrategyDisabled: NgLockStrategy = {
  lock: (element: Element, options: NgLockOption): void => {
    if (options?.lockClass) element.classList.add(options.lockClass);
    element.setAttribute('disabled', 'disabled');
    element.setAttribute('aria-disabled', 'true');
    element.setAttribute('aria-busy', 'true');
  },
  unlock: (element: Element, options: NgLockOption): void => {
    if (options?.lockClass) element.classList.remove(options.lockClass);
    element.removeAttribute('disabled');
    element.removeAttribute('aria-disabled');
    element.removeAttribute('aria-busy');
  },
};

/**
 * Lock strategy that leaves out the native `disabled` attribute: adds the `lockClass` and sets
 * `aria-disabled="true"` and `aria-busy="true"`. The element keeps its focus while the task runs,
 * so a keyboard or screen reader user does not lose their place; the decorated method is still
 * locked, so further calls are swallowed all the same. Style the `lockClass` to show the state.
 */
export const ngLockStrategyAriaDisabled: NgLockStrategy = {
  lock: (element: Element, options: NgLockOption): void => {
    if (options?.lockClass) element.classList.add(options.lockClass);
    element.setAttribute('aria-disabled', 'true');
    element.setAttribute('aria-busy', 'true');
  },
  unlock: (element: Element, options: NgLockOption): void => {
    if (options?.lockClass) element.classList.remove(options.lockClass);
    element.removeAttribute('aria-disabled');
    element.removeAttribute('aria-busy');
  },
};
