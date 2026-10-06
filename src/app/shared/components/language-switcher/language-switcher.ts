import { Component, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

const LANG_STORAGE_KEY = 'fleettrack_lang';

interface LangOption {
  code: string;
  flag: string;
}

const LANG_OPTIONS: LangOption[] = [
  { code: 'es', flag: 'es' },
  { code: 'en', flag: 'gb' },
  { code: 'de', flag: 'de' },
  { code: 'fr', flag: 'fr' },
  { code: 'pt', flag: 'pt' },
];

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  templateUrl: './language-switcher.html',
  styleUrl: './language-switcher.scss',
})
export class LanguageSwitcher {
  private readonly translocoService = inject(TranslocoService);

  readonly options = LANG_OPTIONS;

  get activeLang(): string {
    return this.translocoService.getActiveLang();
  }

  select(lang: string): void {
    this.translocoService.setActiveLang(lang);
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  }
}