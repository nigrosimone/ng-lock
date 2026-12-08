/**
 * Compiled by check-min-angular.mjs with `ngc` of the oldest supported Angular, under
 * `strictTemplates`: every template line that ends with an `expect-error` HTML comment must be
 * reported, and nothing else. It proves that the template type checker still sees the type of the
 * directive input. Kept out of Prettier: it would move the comments to a line of their own.
 */
import { Component } from '@angular/core';
import { NgLockDirective, ngLock } from 'ng-lock';

@Component({
  selector: 'app-type-errors',
  standalone: true,
  imports: [NgLockDirective],
  template: `
    <button [ngLock]="label">{{ label }}</button> <!-- expect-error -->
    <button [ngLock]="count">{{ count }}</button> <!-- expect-error -->
    <button ngLock (click)="save()">Save</button> <!-- expect-error -->
    <button [ngLock]="save" (click)="save()">Save</button>
  `,
})
export class TypeErrorsComponent {
  label = 'save';
  count = 5;

  @ngLock()
  save(): void {
    console.log(this.label);
  }
}
