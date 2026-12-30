/** Browser-only arithmetic. Never persist or transmit the inputs or result. */
export const impactHours = [0.5, 1, 4, 8, 24] as const;
export const impactCurrencies = ['EUR', 'USD', 'GBP', 'BRL', 'RUB', 'UAH', 'PLN', 'CNY', 'INR', 'JPY', 'ILS', 'PKR', 'ZAR', 'KRW', 'TRY', 'IDR', 'VND'] as const;
export type ImpactCurrency = typeof impactCurrencies[number];
export type ImpactInput = {operatingHours: number} & (
  {mode: 'transactions'; transactions: number; ticket: number} |
  {mode: 'revenue'; monthlyRevenue: number}
);
export type ImpactResult = {daily: number; hourly: number; scenarios: {hours: number; exposure: number}[]; difference: number};

export function calculateBusinessImpact(input: ImpactInput): ImpactResult | null {
  const positive = (n: number) => Number.isFinite(n) && n > 0 && n <= Number.MAX_SAFE_INTEGER;
  if (!positive(input.operatingHours) || input.operatingHours > 24) return null;
  let daily: number;
  if (input.mode === 'transactions') {
    if (!Number.isSafeInteger(input.transactions) || !positive(input.transactions) || !positive(input.ticket)) return null;
    daily = input.transactions * input.ticket;
  } else if (input.mode === 'revenue') {
    if (!positive(input.monthlyRevenue)) return null;
    daily = input.monthlyRevenue / 30;
  } else return null;
  const hourly = daily / input.operatingHours;
  if (!positive(daily) || !positive(hourly) || !positive(hourly * 24)) return null;
  return {daily, hourly, scenarios: impactHours.map(hours => ({hours, exposure: hourly * hours})), difference: hourly * 7};
}

/** Number-input values are machine decimal strings, never permissive parseFloat. */
export function readImpactNumber(value: string): number {
  if (!/^\d+(?:\.\d+)?$/.test(value)) return NaN;
  return Number(value);
}

export function suggestedImpactCurrency(locale: string): ImpactCurrency {
  const byLocale: Record<string, ImpactCurrency> = {
    'en-GB': 'GBP', 'en-US': 'USD', 'pt-BR': 'BRL', 'ru-RU': 'RUB', 'uk-UA': 'UAH',
    'pl-PL': 'PLN', 'zh-Hans': 'CNY', 'hi-IN': 'INR', 'ja-JP': 'JPY', 'he-IL': 'ILS',
    'ur-PK': 'PKR', 'af-ZA': 'ZAR', 'ko-KR': 'KRW', 'tr-TR': 'TRY', 'id-ID': 'IDR',
    'vi-VN': 'VND', ar: 'USD',
  };
  return byLocale[locale] ?? 'EUR';
}

/** A local preview is explicit and cannot become an access grant on a hosted site. */
export function allowsImpactPreview(enabled: boolean, hostname: string): boolean {
  return enabled && ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
}
