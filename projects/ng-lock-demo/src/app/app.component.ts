import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, Signal, ViewChild } from '@angular/core';
import {
  ngLock,
  ngLockElementByComponentProperty,
  ngLockElementByQuerySelector,
  ngUnlock,
  withNgLockContext,
  ngLockChanges,
  ngLockSignal,
  ngLockObservable,
  ngUnlockAll,
  NgLockModule,
  NgLockStrategy,
  ngLockStrategyAriaDisabled,
  ngLockStrategyDisabled,
} from 'ng-lock';
import { delay, forkJoin, Observable, switchMap } from 'rxjs';

const sleep = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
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
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  imports: [NgLockModule, CommonModule],
})
export class AppComponent {
  @ViewChild('button3') button3 = null;

  private http = inject(HttpClient);
  public sigPromiseMethod: Signal<boolean> = ngLockSignal(this.promiseMethod);
  public promiseMethod$: Observable<boolean> = ngLockObservable(this.promiseMethod);

  @ngLock({ debug: true })
  async test1(_: MouseEvent) {
    try {
      await sleep(1000);
      console.log('test1');
    } finally {
      ngUnlock(this.test1);
    }
  }

  @ngLock({ unlockTimeout: 3000, debug: true })
  test2(_: MouseEvent) {
    setTimeout(() => {
      console.log('test2');
    }, 1000);
  }

  @ngLock({
    unlockTimeout: 3000,
    lockElementFunction: ngLockElementByComponentProperty('button3'),
    debug: true,
  })
  test3() {
    setTimeout(() => {
      console.log('test3');
    }, 1000);
  }

  @ngLock({
    unlockTimeout: 3000,
    lockElementFunction: ngLockElementByQuerySelector('#button4'),
    debug: true,
  })
  test4() {
    setTimeout(() => {
      console.log('test4');
    }, 1000);
  }

  @ngLock({
    unlockTimeout: 3000,
    maxCall: 3,
    lockElementFunction: ngLockElementByQuerySelector('.button5'),
    debug: true,
  })
  test5() {
    setTimeout(() => {
      console.log('test5');
    }, 1000);
  }

  @ngLock({
    lockElementFunction: null as any,
    debug: true,
  })
  test6(): void {
    (this.test6 as any).ngUnlockCallback();
    console.log('test6');
  }

  test7() {
    setTimeout(() => {
      console.log('test7');
      ngUnlock(this.test7);
    }, 1000);
  }

  @ngLock({
    lockElementFunction: ngLockElementByQuerySelector('.button8'),
    debug: true,
  })
  async test8(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('test8');
        ngUnlock(this.test8);
        resolve(true);
      }, 1000);
    });
  }

  @ngLock({
    maxCall: 3,
    lockElementFunction: null as any,
    returnLastResultWhenLocked: true,
    debug: true,
  })
  test9(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('test9');
        ngUnlock(this.test9);
        resolve(true);
      }, 3000);
    });
  }

  @ngLock({ debug: true })
  httpContext(_: MouseEvent) {
    this.http
      .get('https://my-json-server.typicode.com/typicode/demo/db', {
        context: withNgLockContext(this.httpContext),
      })
      .pipe(delay(1000))
      .subscribe((response) => console.log(this.httpContext.name, response));
  }

  @ngLock({ debug: true })
  observableChanges(_: MouseEvent) {
    this.http
      .get('https://my-json-server.typicode.com/typicode/demo/db')
      .pipe(delay(1000), ngLockChanges(this.observableChanges))
      .subscribe((response) => console.log(this.observableChanges.name, response));
  }

  @ngLock({ debug: true })
  async asyncMethod(_: MouseEvent) {
    await sleep(1000);
    console.log(this.asyncMethod.name, 'done');
  }

  @ngLock({ debug: true })
  promiseMethod(_: MouseEvent) {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(this.promiseMethod.name, 'done');
        resolve(true);
      }, 1000);
    });
  }

  @ngLock({ debug: true })
  subscriptionCompleted(_: MouseEvent) {
    return this.http
      .get('https://my-json-server.typicode.com/typicode/demo/db')
      .pipe(delay(1000))
      .subscribe((response) => console.log(this.subscriptionCompleted.name, response));
  }

  // unlocks when both requests are done, not when the first one is
  @ngLock({ debug: true })
  httpParallel(_: MouseEvent) {
    const context = withNgLockContext(this.httpParallel);
    forkJoin([
      this.http.get(`${API}/posts`, { context }),
      this.http.get(`${API}/comments`, { context }),
    ]).subscribe((response) => console.log(this.httpParallel.name, response));
  }

  // stays locked across the chained requests, until the last one ends
  @ngLock({ debug: true })
  httpChained(_: MouseEvent) {
    const context = withNgLockContext(this.httpChained);
    this.http
      .get(`${API}/posts/1`, { context })
      .pipe(switchMap(() => this.http.get(`${API}/comments`, { context })))
      .subscribe((response) => console.log(this.httpChained.name, response));
  }

  // no native `disabled`: the button keeps the focus while locked
  @ngLock({ lockStrategy: ngLockStrategyAriaDisabled, debug: true })
  async ariaDisabled(_: MouseEvent) {
    await sleep(1500);
    console.log(this.ariaDisabled.name, 'done');
  }

  @ngLock({ lockStrategy: withSpinner, debug: true })
  async spinner(_: MouseEvent) {
    await sleep(1500);
    console.log(this.spinner.name, 'done');
  }

  // opts out of the application-wide unlockTimeout set in main.ts
  @ngLock({ unlockTimeout: null, debug: true })
  onNoUnlock(_: MouseEvent) {}

  onNgUnlockAll() {
    ngUnlockAll(this);
  }
}
