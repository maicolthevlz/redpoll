import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { SiteApiService } from './core/site-api.service';
import { SITE_REMOTE_STORE } from './core/site-remote-store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes),
    SiteApiService,
    { provide: SITE_REMOTE_STORE, useExisting: SiteApiService },
  ]
};
