import { ChangeDetectionStrategy, Component, inject, isDevMode, Signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { delay, Observable, of, switchMap } from 'rxjs';
import {
  ngLock,
  ngUnlock,
  withNgLockContext,
  ngLockChanges,
  NgLockDirective,
  ngLockSignal,
  ngLockObservable,
  NgLockStrategy,
  ngLockStrategyAriaDisabled,
  ngLockStrategyDisabled,
} from 'ng-lock';
import { AsyncPipe } from '@angular/common';

const sleep = (time: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, time));

const WAIT_TIME = 1500;

const API = 'https://my-json-server.typicode.com/typicode/demo';

/** Custom lock strategy: the default one, plus a spinner appended to the element. */
const withSpinner: NgLockStrategy = {
  lock: (element, options) => {
    ngLockStrategyDisabled.lock(element, options);
    element.insertAdjacentHTML('beforeend', '<span class="spinner" aria-hidden="true"></span>');
  },
  unlock: (element, options) => {
    ngLockStrategyDisabled.unlock(element, options);
    element.querySelector('.spinner')?.remove();
  },
};

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, NgLockDirective],
  template: `
    <h2>Examples</h2>
    <p>Sometime there is a need to lock the user interface while a task is running.</p>
    <hr />
    Disable the button on click and enable when <b>ngUnlock</b> is called<br />
    <button (click)="onClick($event)">Click me</button>
    <hr />
    Disable the button on click and enable when <b>HTTP</b> request is completed<br />
    <button (click)="onHttpRequest($event)">Click me</button>
    <hr />
    Disable the button on click and enable when the <b>last of the chained HTTP requests</b> is
    completed<br />
    <button (click)="onHttpChained($event)">Click me</button>
    <hr />
    Disable the button on click and enable when <b>Observable</b> changes<br />
    <button (click)="onObservable($event)">Click me</button>
    <hr />
    Disable the button on click and enable when <b>Promise</b> is resolved<br />
    <button (click)="onAsync($event)">Click me</button><br />
    <em>Signal: {{ sigAsyncMethod() }}, Observable: {{ asyncMethod$ | async }}</em>
    <hr />
    Disable the button on click and enable when <b>Subscription</b> changes<br />
    <button (click)="onSubscription($event)">Click me</button>
    <hr />
    Disable the button on click and enable when <b>unlockTimeout</b> expire<br />
    <button (click)="onTimeout($event)">Click me</button><br />
    This input also depends on the lock state, see <b>ngLock</b> directive <br />
    <input type="text" [ngLock]="onTimeout" value="test" />
    <hr />
    Lock with <b>ngLockStrategyAriaDisabled</b>: no native <code>disabled</code>, the button keeps
    the focus<br />
    <button (click)="onAriaDisabled($event)">Click me</button>
    <hr />
    Lock with a <b>custom strategy</b> that shows a spinner<br />
    <button (click)="onSpinner($event)">Click me</button>
    <hr />
  `,
  styles: [
    `
      .ng-lock-locked {
        pointer-events: none;
        user-select: none;
        opacity: 0.6;
      }
      .spinner {
        display: inline-block;
        width: 0.8em;
        height: 0.8em;
        margin-left: 0.4em;
        border: 2px solid currentColor;
        border-right-color: transparent;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly http = inject(HttpClient);

  // if you want more control over the lock status of a decorated method,
  // you can get a Signal and/or an Observable of a given method,
  // the status: when true is locked; when false is unlocked.
  public readonly sigAsyncMethod: Signal<boolean> = ngLockSignal(this.onAsync);
  public readonly asyncMethod$: Observable<boolean> = ngLockObservable(this.onAsync);

  /**
   * @ngLock() apply "ng-lock-locked" class on first call and remove it on `ngUnlock(this.onClick)`
   */
  @ngLock({ debug: isDevMode() })
  onClick(e: MouseEvent) {
    setTimeout(() => {
      ngUnlock(this.onClick);
      console.log('onClick', 'done');
    }, WAIT_TIME);
  }

  /**
   * @ngLock() apply "ng-lock-locked" class on first call and remove it on HTTP response (@see withNgLockContext)
   */
  @ngLock({ debug: isDevMode() })
  onHttpRequest(e: MouseEvent) {
    this.http
      .get('https://my-json-server.typicode.com/typicode/demo/db', {
        context: withNgLockContext(this.onHttpRequest),
      })
      .subscribe((response) => console.log('onHttpRequest', response));
  }

  /**
   * @ngLock() stays locked across chained requests: the interceptor counts the requests
   * that carry the context and unlocks when the last one ends
   */
  @ngLock({ debug: isDevMode() })
  onHttpChained(e: MouseEvent) {
    const context = withNgLockContext(this.onHttpChained);
    this.http
      .get(`${API}/posts/1`, { context })
      .pipe(switchMap(() => this.http.get(`${API}/comments`, { context })))
      .subscribe((response) => console.log('onHttpChained', response));
  }

  /**
   * @ngLock() apply "ng-lock-locked" class on first call and remove it on observable changes (@see ngLockChanges)
   */
  @ngLock({ debug: isDevMode() })
  onObservable(e: MouseEvent) {
    of('done')
      .pipe(delay(WAIT_TIME), ngLockChanges(this.onObservable))
      .subscribe((response) => console.log('onObservable', response));
  }

  /**
   * @ngLock() apply "ng-lock-locked" class on first call and remove it on promise resolve
   */
  @ngLock({ debug: isDevMode() })
  async onAsync(e: MouseEvent) {
    // async method or that return a Promise is handled, automatic unlock when resolve
    await sleep(WAIT_TIME);
    console.log('onAsync', 'done');
  }

  /**
   * @ngLock() apply "ng-lock-locked" class on first call and remove on subscription changes
   */
  @ngLock({ debug: isDevMode() })
  onSubscription(e: MouseEvent) {
    // method that return a Subscription is handled, automatic unlock when changes
    return of('done')
      .pipe(delay(WAIT_TIME))
      .subscribe((response) => console.log('onSubscription', response));
  }

  /**
   * @ngLock() apply "ng-lock-locked" class on first call and remove it after unlockTimeout milliseconds
   */
  @ngLock({ debug: isDevMode(), unlockTimeout: WAIT_TIME })
  onTimeout(e: MouseEvent) {
    console.log('onTimeout', 'done');
  }

  /**
   * @ngLock() with ngLockStrategyAriaDisabled sets aria-disabled and aria-busy, but not disabled
   */
  @ngLock({ debug: isDevMode(), lockStrategy: ngLockStrategyAriaDisabled })
  async onAriaDisabled(e: MouseEvent) {
    await sleep(WAIT_TIME);
    console.log('onAriaDisabled', 'done');
  }

  /**
   * @ngLock() with a custom lockStrategy that appends a spinner to the button
   */
  @ngLock({ debug: isDevMode(), lockStrategy: withSpinner })
  async onSpinner(e: MouseEvent) {
    await sleep(WAIT_TIME);
    console.log('onSpinner', 'done');
  }
}

/**
 * Angular decorator for lock a function and user interface while a task running.
 * https://www.npmjs.com/package/ng-lock
 */
