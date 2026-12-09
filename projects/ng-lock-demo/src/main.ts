import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideNgLock } from 'ng-lock';
import { AppComponent } from './app/app.component';

void bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    // application-wide defaults: a decorator's own options win over them
    provideNgLock({ unlockTimeout: 10000 }),
    // provideNgLock() registers the interceptor through HTTP_INTERCEPTORS, so the
    // HttpClient has to be told to pick up the DI-registered interceptors
    provideHttpClient(withInterceptorsFromDi()),
  ],
});
