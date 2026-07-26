import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import {
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { provideNgLock } from 'ng-lock';

bootstrapApplication(AppComponent, {
  providers: [
    provideNgLock(),
    provideHttpClient(withInterceptorsFromDi()),
    provideZonelessChangeDetection(),
  ],
});
