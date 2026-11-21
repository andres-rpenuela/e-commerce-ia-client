
import { HttpClient, HttpContext } from '@angular/common/http';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of, tap } from 'rxjs';

import { Language } from '@shared/models/language.model';
import { SKIP_LANGUAGE_INTERCEPTOR } from '@shared/tokens/skip-language-interceptor.token';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {

  private readonly _http = inject(HttpClient);
  private readonly _destroyRef = inject(DestroyRef);

  private readonly API_URL = '/api/v1/languages';
  private readonly STORAGE_KEY = 'lang';

  private readonly DEFAULT_LANGUAGE = 'es-ES';

  readonly currentLanguage = signal<string>(
    localStorage.getItem(this.STORAGE_KEY) ?? this.DEFAULT_LANGUAGE,
  );

  private readonly DEFAULT_LANGUAGES: Language[] = [
    { id: 1, code: 'es', country: 'es', enabled: true },
    { id: 2, code: 'en', country: 'us', enabled: true },
  ];

  private readonly _languages = signal<Language[]>(this.DEFAULT_LANGUAGES);
  readonly languages = this._languages.asReadonly();

  private readonly _languagesLoaded = signal(false);
  readonly languagesLoaded = this._languagesLoaded.asReadonly();

  constructor() {
    this.loadLanguages();
  }

  private loadLanguages(): void {
    this._http.get<Language[]>(this.API_URL,{
      context: new HttpContext().set(
        SKIP_LANGUAGE_INTERCEPTOR,
        true,
      ),
    }).pipe(
      takeUntilDestroyed(this._destroyRef),
      tap(languages => this._languages.set(languages)),
      catchError(error => {
        console.error('Error al cargar los idiomas:', error);
        this._languages.set(this.DEFAULT_LANGUAGES);
        return of(this.DEFAULT_LANGUAGES);
      }),
      finalize(() => this._languagesLoaded.set(true)),
    ).subscribe();
  }

  changeLanguage(language: string): void {
    const supportedLanguage = this._languages().find(
      item => `${item.code}-${item.country}`.toLowerCase() === language.toLowerCase()
        && item.enabled,
    );

    if (!supportedLanguage) {
      return;
    }

    this.currentLanguage.set(language);
    localStorage.setItem(this.STORAGE_KEY, language);
  }
}
