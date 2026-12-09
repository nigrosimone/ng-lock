import * as publicApi from './public-api';

describe('public API', () => {
  it('exports exactly the documented surface', () => {
    expect(Object.keys(publicApi).sort()).toEqual([
      'NG_IS_LOCK_CALLBACK',
      'NG_LOCK_CONTEXT',
      'NG_LOCK_LOCKED_CLASS',
      'NG_LOCK_OPTION',
      'NG_LOCK_SIGNAL',
      'NG_LOCK_SUBJECT',
      'NG_UNLOCK_CALLBACK',
      'NgLockDefaultOption',
      'NgLockDirective',
      'NgLockInterceptorService',
      'NgLockModule',
      'isNgLockFunction',
      'isObserver',
      'isPromise',
      'ngCallbacks',
      'ngIsLock',
      'ngLock',
      'ngLockChanges',
      'ngLockElementByComponentProperty',
      'ngLockElementByQuerySelector',
      'ngLockElementByTargetEventArgument',
      'ngLockHtmlElement',
      'ngLockInterceptor',
      'ngLockObservable',
      'ngLockOption',
      'ngLockSignal',
      'ngLockStrategyAriaDisabled',
      'ngLockStrategyDisabled',
      'ngUnLockHtmlElement',
      'ngUnlock',
      'ngUnlockAll',
      'provideNgLock',
      'withNgLockContext',
    ]);
  });
});
