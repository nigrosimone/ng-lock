import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { forkJoin, switchMap } from 'rxjs';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ngLock } from './ng-lock.decorator';
import { ngLockInterceptor } from './ng-lock-interceptor.service';
import { provideNgLock } from './ng-lock-provider';
import { NgLockModule } from './ng-lock.module';
import { NG_LOCK_CONTEXT, withNgLockContext } from './ng-lock-token';
import { ngIsLock, ngUnlockAll } from './ng-lock-utils';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class Caller {
  constructor(private http: HttpClient) {}

  @ngLock({ lockElementFunction: null as never })
  load() {
    return this.http
      .get('/data', { context: withNgLockContext(this.load) })
      .subscribe({ next: () => undefined, error: () => undefined });
  }

  // unlockOnObservableChanges off: only the interceptor unlocks these
  @ngLock({ lockElementFunction: null as never, unlockOnObservableChanges: false })
  loadParallel() {
    const context = withNgLockContext(this.loadParallel);
    return forkJoin([this.http.get('/a', { context }), this.http.get('/b', { context })]).subscribe(
      { next: () => undefined, error: () => undefined },
    );
  }

  @ngLock({ lockElementFunction: null as never, unlockOnObservableChanges: false })
  loadChained() {
    const context = withNgLockContext(this.loadChained);
    return this.http
      .post('/save', {}, { context })
      .pipe(switchMap(() => this.http.get('/data', { context })))
      .subscribe({ next: () => undefined, error: () => undefined });
  }

  // unlockOnObservableChanges off, so the only thing that could unlock this method
  // is the interceptor — which is the point of the test
  @ngLock({ lockElementFunction: null as never, unlockOnObservableChanges: false })
  loadWithoutContext() {
    return this.http.get('/data').subscribe({ next: () => undefined, error: () => undefined });
  }
}

describe('NgLockInterceptorService', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideNgLock(),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controller.verify();
    // the lock state lives on the decorated method, shared by every Caller: reset it
    ngUnlockAll(new Caller(http));
  });

  it('unlocks the method carried by the request context when the response lands', async () => {
    const caller = new Caller(http);
    caller.load();
    expect(ngIsLock(caller.load)).toBe(true);

    controller.expectOne('/data').flush({ ok: true });
    await sleep(1);

    expect(ngIsLock(caller.load)).toBe(false);
  });

  it('unlocks on an error response too', async () => {
    const caller = new Caller(http);
    caller.load();

    controller.expectOne('/data').flush('nope', { status: 500, statusText: 'Server Error' });
    await sleep(1);

    expect(ngIsLock(caller.load)).toBe(false);
  });

  it('leaves a request without the context alone', async () => {
    const caller = new Caller(http);
    caller.loadWithoutContext();

    controller.expectOne('/data').flush({ ok: true });
    await sleep(1);

    // nothing to unlock: the method stays locked until the caller releases it
    expect(ngIsLock(caller.loadWithoutContext)).toBe(true);
  });

  it('waits for every parallel request of the method before unlocking', async () => {
    const caller = new Caller(http);
    caller.loadParallel();

    controller.expectOne('/a').flush({ ok: true });
    await sleep(1);
    expect(ngIsLock(caller.loadParallel)).toBe(true);

    controller.expectOne('/b').flush({ ok: true });
    await sleep(1);
    expect(ngIsLock(caller.loadParallel)).toBe(false);
  });

  it('stays locked across chained requests until the last one ends', async () => {
    const caller = new Caller(http);
    caller.loadChained();

    controller.expectOne('/save').flush({ ok: true });
    await sleep(1);
    expect(ngIsLock(caller.loadChained)).toBe(true);

    controller.expectOne('/data').flush('nope', { status: 500, statusText: 'Server Error' });
    await sleep(1);
    expect(ngIsLock(caller.loadChained)).toBe(false);
  });

  it('unlocks when the only request is unsubscribed', () => {
    const caller = new Caller(http);
    const subscription = caller.loadChained();
    expect(ngIsLock(caller.loadChained)).toBe(true);

    subscription.unsubscribe();
    expect(controller.expectOne('/save').cancelled).toBe(true);
    expect(ngIsLock(caller.loadChained)).toBe(false);
  });

  it('is registered by NgLockModule as well', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [NgLockModule],
      providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()],
    });

    const moduleHttp = TestBed.inject(HttpClient);
    const moduleController = TestBed.inject(HttpTestingController);
    const caller = new Caller(moduleHttp);

    caller.load();
    expect(ngIsLock(caller.load)).toBe(true);
    moduleController.expectOne('/data').flush({ ok: true });
    moduleController.verify();
  });
});

describe('ngLockInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([ngLockInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controller.verify();
    // the lock state lives on the decorated method, shared by every Caller: reset it
    ngUnlockAll(new Caller(http));
  });

  it('unlocks the method carried by the request context when the response lands', async () => {
    const caller = new Caller(http);
    caller.load();
    expect(ngIsLock(caller.load)).toBe(true);

    controller.expectOne('/data').flush({ ok: true });
    await sleep(1);

    expect(ngIsLock(caller.load)).toBe(false);
  });

  it('waits for every parallel request of the method before unlocking', async () => {
    const caller = new Caller(http);
    caller.loadParallel();

    controller.expectOne('/b').flush({ ok: true });
    await sleep(1);
    expect(ngIsLock(caller.loadParallel)).toBe(true);

    controller.expectOne('/a').flush({ ok: true });
    await sleep(1);
    expect(ngIsLock(caller.loadParallel)).toBe(false);
  });

  it('leaves a request without the context alone', async () => {
    const caller = new Caller(http);
    caller.loadWithoutContext();

    controller.expectOne('/data').flush({ ok: true });
    await sleep(1);

    expect(ngIsLock(caller.loadWithoutContext)).toBe(true);
  });
});

describe('withNgLockContext', () => {
  it('stores the method in a fresh context', () => {
    const method = () => undefined;
    expect(withNgLockContext(method).get(NG_LOCK_CONTEXT)).toBe(method);
  });

  it('keeps whatever the caller already put in the context', () => {
    const method = () => undefined;
    const context = withNgLockContext(method);
    expect(withNgLockContext(method, context).get(NG_LOCK_CONTEXT)).toBe(method);
  });

  it('defaults to a no-op function when nothing was set', () => {
    const method = () => undefined;
    const context = withNgLockContext(method);
    expect(typeof context.get(NG_LOCK_CONTEXT)).toBe('function');
  });
});
