import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideNgLock } from 'ng-lock';
import { AppComponent } from './app/app.component';

void bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideNgLock(),
    // provideNgLock() registers the interceptor through HTTP_INTERCEPTORS, so the
    // HttpClient has to be told to pick up the DI-registered interceptors
    provideHttpClient(withInterceptorsFromDi()),
  ],
});
