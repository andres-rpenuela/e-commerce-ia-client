import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

import { LanguageService } from '@shared/servicies/language/language.service';
import { SKIP_LANGUAGE_INTERCEPTOR } from '@shared/tokens/skip-language-interceptor.token';

export const languageInterceptor: HttpInterceptorFn = (req, next) => {

  if (req.context.get(SKIP_LANGUAGE_INTERCEPTOR)) {
    return next(req);
  }

  const languageService = inject(LanguageService);

  return next(
    req.clone({
      setHeaders: {
        'Accept-Language': languageService.currentLanguage(),
      },
    }),
  );
};
