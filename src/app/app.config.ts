
import {
  ApplicationConfig,
  inject,
  provideBrowserGlobalErrorListeners
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import {
  HttpClient,
  provideHttpClient, withInterceptors
} from '@angular/common/http';
import {
  provideTranslateLoader,
  provideTranslateService
} from '@ngx-translate/core';

import { routes } from './app.routes';
import { TranslationLoader } from '@shared/i18n/translation-loader';
import { basicAuthInterceptor } from '@core/interceptors/basic-auth.interceptor';
import { languageInterceptor } from '@core/interceptors/language.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    //provideRouter(routes),
    provideRouter(routes, withComponentInputBinding()),
    //provideHttpClient(),
    provideHttpClient(
      withInterceptors([
        languageInterceptor,
        basicAuthInterceptor
      ])
    ),
    provideTranslateService({
      loader: provideTranslateLoader(
        () => new TranslationLoader(inject(HttpClient))
      ),
      lang: 'es',
      fallbackLang: 'es'
    })
  ]
};
