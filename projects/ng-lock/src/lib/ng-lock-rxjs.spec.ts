import { firstValueFrom, Subject, toArray } from 'rxjs';

import { ngLock } from './ng-lock.decorator';
import { ngLockChanges } from './ng-lock-rxjs';
import { NgLockFunction } from './ng-lock-types';
import { ngIsLock } from './ng-lock-utils';

function decorate(fn: NgLockFunction): NgLockFunction {
  const descriptor = { value: fn };
  ngLock({ lockElementFunction: null as never, unlockOnObservableChanges: false })(
    {},
    'test',
    descriptor as never,
  );
  return descriptor.value;
}

describe('ngLockChanges', () => {
  it('unlocks the method on the first emission', async () => {
    const source = new Subject<number>();
    const method = decorate(() => undefined);
    method();
    expect(ngIsLock(method)).toBe(true);

    const values = firstValueFrom(source.pipe(ngLockChanges(method), toArray()));
    source.next(1);
    expect(ngIsLock(method)).toBe(false);

    source.complete();
    expect(await values).toEqual([1]);
  });

  it('passes every value through unchanged', async () => {
    const source = new Subject<{ id: number }>();
    const method = decorate(() => undefined);
    method();

    const values = firstValueFrom(source.pipe(ngLockChanges(method), toArray()));
    source.next({ id: 1 });
    source.next({ id: 2 });
    source.complete();

    expect(await values).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it('leaves errors alone', async () => {
    const source = new Subject<number>();
    const method = decorate(() => undefined);
    method();

    const failure = new Error('boom');
    const result = firstValueFrom(source.pipe(ngLockChanges(method), toArray()));
    source.error(failure);

    await expect(result).rejects.toBe(failure);
    // the method never emitted, so it is still locked
    expect(ngIsLock(method)).toBe(true);
  });
});
