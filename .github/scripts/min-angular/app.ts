/**
 * Compiled by check-min-angular.mjs with `ngc` of the oldest supported Angular, under
 * `strictTemplates`: it must compile cleanly. Use every public API here.
 */
import { HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {
  Component,
  ElementRef,
  EnvironmentProviders,
  Provider,
  Signal,
  ViewChild,
  inject,
} from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  NG_CALLBACKS,
  NG_IS_LOCK_CALLBACK,
  NG_LOCK_CONTEXT,
  NG_LOCK_LOCKED_CLASS,
  NG_LOCK_OPTION,
  NG_LOCK_SIGNAL,
  NG_LOCK_SUBJECT,
  NG_UNLOCK_CALLBACK,
  NgLockAllOption,
  NgLockDefaultOption,
  NgLockDirective,
  NgLockElementFinder,
  NgLockElementFunction,
  NgLockFunction,
  NgLockInterceptorService,
  NgLockModule,
  NgLockOption,
  isNgLockFunction,
  isObserver,
  isPromise,
  ngCallbacks,
  ngIsLock,
  ngLock,
  ngLockChanges,
  ngLockElementByComponentProperty,
  ngLockElementByQuerySelector,
  ngLockElementByTargetEventArgument,
  ngLockHtmlElement,
  ngLockObservable,
  ngLockOption,
  ngLockSignal,
  ngUnLockHtmlElement,
  ngUnlock,
  ngUnlockAll,
  provideNgLock,
  withNgLockContext,
} from 'ng-lock';

const options: NgLockOption = { maxCall: 2, unlockTimeout: 1000, lockClass: NG_LOCK_LOCKED_CLASS };
const all: NgLockAllOption = { ...NgLockDefaultOption, ...options };
const byIndex: NgLockElementFunction = ngLockElementByTargetEventArgument;
const finder: NgLockElementFinder = byIndex(0);
const callbacks: NG_CALLBACKS[] = [
  NG_UNLOCK_CALLBACK,
  NG_IS_LOCK_CALLBACK,
  NG_LOCK_SIGNAL,
  NG_LOCK_SUBJECT,
  NG_LOCK_OPTION,
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgLockDirective],
  template: `
    <input #input [ngLock]="save" />
    <button [ngLock]="save" (click)="save($event)">Save</button>
    <button [ngLock]="load" (click)="load()">{{ locked() ? 'loading' : 'load' }}</button>
  `,
})
export class AppComponent {
  @ViewChild('input') input?: ElementRef<HTMLInputElement>;
  private readonly http = inject(HttpClient);
  readonly locked: Signal<boolean>;
  readonly locked$: Observable<boolean>;
  readonly option: NgLockAllOption;

  constructor() {
    this.locked = ngLockSignal(this.load);
    this.locked$ = ngLockObservable(this.load);
    this.option = ngLockOption(this.load);
  }

  @ngLock()
  save(event: MouseEvent): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, event.detail));
  }

  @ngLock({ ...all, lockElementFunction: ngLockElementByComponentProperty('input') })
  load(): void {
    this.http
      .get<string[]>('/api', { context: withNgLockContext(this.load) })
      .pipe(ngLockChanges(this.load))
      .subscribe();
  }

  @ngLock({ lockElementFunction: ngLockElementByQuerySelector('button'), debug: true })
  other(): Observable<number> {
    return of(1);
  }

  @ngLock({ lockElementFunction: finder })
  reset(): void {
    if (ngIsLock(this.load)) {
      ngUnlock(this.load, 'reset');
    }
    ngUnlockAll(this);
    const method: NgLockFunction = this.save;
    if (isNgLockFunction(method)) {
      callbacks.forEach((callback) => ngCallbacks(method, callback));
    }
    const element = this.input?.nativeElement ?? null;
    ngLockHtmlElement(element, options);
    ngUnLockHtmlElement(element, options);
    const value: unknown = this.other();
    if (isPromise(value) || isObserver(value)) {
      console.log(NG_LOCK_CONTEXT, value);
    }
  }
}

@Component({
  selector: 'app-module',
  standalone: true,
  imports: [NgLockModule],
  template: `<button [ngLock]="save" (click)="save($event)">Save</button>`,
})
export class ModuleComponent {
  @ngLock()
  save(event: Event): void {
    console.log(event);
  }
}

export const providers: (Provider | EnvironmentProviders)[] = [
  provideHttpClient(withInterceptorsFromDi()),
  provideNgLock(),
  NgLockInterceptorService,
];
