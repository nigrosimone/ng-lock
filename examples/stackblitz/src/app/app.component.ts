import { Component, Signal } from '@angular/core';
import { ngLock, ngLockSignal, NgLockDirective } from 'ng-lock';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-root',
  imports: [NgLockDirective],
  template: `
    <!-- click it twice in a row: the second click does nothing, and the button
         carries the ng-lock-locked class plus disabled/aria-disabled until save()
         settles. the decorator finds the button through the event argument -->
    <button (click)="save($event)">{{ saving() ? 'saving…' : 'save' }}</button>

    <!-- any other element can follow the same method through the directive -->
    <input [ngLock]="save" placeholder="locked while saving" />
  `,
})
export class AppComponent {
  // the lock state of save(), as a signal
  saving: Signal<boolean> = ngLockSignal(this.save);

  @ngLock()
  async save(_event: MouseEvent) {
    await sleep(3000);
    // the promise settling unlocks the method: no ngUnlock() call needed
  }
}
