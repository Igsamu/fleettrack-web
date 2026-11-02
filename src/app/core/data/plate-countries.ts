export type PlateCountry = 'ES' | 'PT' | 'DE' | 'FR' | 'GB' | 'IE';

export interface PlateCountryConfig {
  code: PlateCountry;
  flag: string;
  example: string;
  patterns: RegExp[];
}

export const PLATE_COUNTRIES: PlateCountryConfig[] = [
  {
    code: 'ES',
    flag: 'es',
    example: '1234BCD',
    patterns: [/^[RCH]?\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/, /^[A-Z]{1,2}\d{4}[A-Z]{1,2}$/],
  },
  {
    code: 'PT',
    flag: 'pt',
    example: 'AB12CD',
    patterns: [/^[A-Z]{2}\d{4}$/, /^\d{4}[A-Z]{2}$/, /^\d{2}[A-Z]{2}\d{2}$/, /^[A-Z]{2}\d{2}[A-Z]{2}$/],
  },
  {
    code: 'DE',
    flag: 'de',
    example: 'MAB1234',
    patterns: [/^[A-ZÄÖÜ]{1,3}[A-Z]{1,2}[1-9]\d{0,3}[EH]?$/],
  },
  {
    code: 'FR',
    flag: 'fr',
    example: 'AB123CD',
    patterns: [/^[A-HJ-NP-TV-Z]{2}\d{3}[A-HJ-NP-TV-Z]{2}$/, /^\d{1,4}[A-Z]{1,3}(\d{2,3}|2A|2B)$/],
  },
  {
    code: 'GB',
    flag: 'gb',
    example: 'AB12CDE',
    patterns: [
      /^[A-Z]{2}\d{2}[A-Z]{3}$/,
      /^[A-Z]\d{1,3}[A-Z]{3}$/,
      /^[A-Z]{3}\d{1,3}[A-Z]$/,
      /^[A-Z]{1,3}\d{1,4}$/,
      /^\d{1,4}[A-Z]{1,3}$/,
    ],
  },
  {
    code: 'IE',
    flag: 'ie',
    example: '191D12345',
    patterns: [/^\d{2,3}[A-Z]{1,2}\d{1,6}$/],
  },
];

export const getCountryConfig = (code: PlateCountry): PlateCountryConfig =>
  PLATE_COUNTRIES.find((country) => country.code === code) ?? PLATE_COUNTRIES[0];

export const normalizePlate = (value: string): string => value.toUpperCase().replace(/[\s-]/g, '');

export const isValidPlate = (code: PlateCountry, plate: string): boolean =>
  getCountryConfig(code).patterns.some((pattern) => pattern.test(plate));