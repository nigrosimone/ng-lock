import { HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ngLock } from './ng-lock.decorator';
import { provideNgLock } from './ng-lock-provider';
import { NgLockModule } from './ng-lock.module';
import { NG_LOCK_CONTEXT, withNgLockContext } from './ng-lock-token';
import { ngIsLock } from './ng-lock-utils';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class Caller {
  constructor(private http: HttpClient) {}

  @ngLock({ lockElementFunction: null as never })
  load() {
    return this.http
      .get('/data', { context: withNgLockContext(this.load) })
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

  afterEach(() => controller.verify());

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
