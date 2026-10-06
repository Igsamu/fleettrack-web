import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideTransloco, getBrowserLang } from '@jsverse/transloco';

import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { TranslocoHttpLoader } from './core/transloco-loader';

const AVAILABLE_LANGS = ['es', 'en', 'de', 'fr', 'pt'];
const LANG_STORAGE_KEY = 'fleettrack_lang';

function getInitialLang(): string {
  const stored = localStorage.getItem(LANG_STORAGE_KEY);
  if (stored && AVAILABLE_LANGS.includes(stored)) {
    return stored;
  }

  const browserLang = getBrowserLang();
  if (browserLang && AVAILABLE_LANGS.includes(browserLang)) {
    return browserLang;
  }

  return 'es';
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    provideTransloco({
      config: {
        availableLangs: AVAILABLE_LANGS,
        defaultLang: getInitialLang(),
        fallbackLang: 'en',
        reRenderOnLangChange: true,
      },
      loader: TranslocoHttpLoader,
    }),
  ],
};