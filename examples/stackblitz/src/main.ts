import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ngLockInterceptor } from 'ng-lock';

bootstrapApplication(AppComponent, {
  providers: [
    // functional interceptor: unlocks the methods passed to withNgLockContext()
    provideHttpClient(withInterceptors([ngLockInterceptor])),
    provideZonelessChangeDetection(),
  ],
});
