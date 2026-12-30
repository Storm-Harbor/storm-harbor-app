'use client';

import {useRef, useState, useSyncExternalStore} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {allowsImpactPreview, calculateBusinessImpact, impactCurrencies, readImpactNumber, suggestedImpactCurrency, type ImpactCurrency, type ImpactResult} from '@/lib/business-impact';
import {publicLinks} from '@/lib/public-links';

/**
 * The public email gate fails closed until the existing lead-service producers
 * expose the reviewed attribution/consent contract. Local preview is explicit:
 * it neither requests an email nor simulates server validation or CRM delivery.
 */
const subscribePreview = () => () => {};

export function BusinessImpactCalculator() {
  const t = useTranslations('impact');
  const locale = useLocale();
  const previewAvailable = useSyncExternalStore(subscribePreview, () => allowsImpactPreview(process.env.NEXT_PUBLIC_IMPACT_PREVIEW === 'true', window.location.hostname), () => false);
  const [preview, setPreview] = useState(false);
  const [mode, setMode] = useState<'transactions' | 'revenue'>('transactions');
  const [transactions, setTransactions] = useState('');
  const [ticket, setTicket] = useState('');
  const [revenue, setRevenue] = useState('');
  const [hours, setHours] = useState('8');
  const [customHours, setCustomHours] = useState('');
  const [currency, setCurrency] = useState<ImpactCurrency>(() => suggestedImpactCurrency(locale));
  const [result, setResult] = useState<ImpactResult | null>(null);
  const [error, setError] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const money = (value: number) => new Intl.NumberFormat(locale, {style: 'currency', currency}).format(value);
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const invalidate = () => {setResult(null); setError(false);};
  const selectMode = (next: 'transactions' | 'revenue') => {setMode(next); invalidate();};
  function calculate(event: React.FormEvent) {
    event.preventDefault();
    if (!preview) return;
    const operatingHours = readImpactNumber(hours === 'custom' ? customHours : hours);
    const next = calculateBusinessImpact(mode === 'transactions'
      ? {mode, operatingHours, transactions: readImpactNumber(transactions), ticket: readImpactNumber(ticket)}
      : {mode, operatingHours, monthlyRevenue: readImpactNumber(revenue)});
    setResult(next); setError(!next);
    if (next) requestAnimationFrame(() => resultRef.current?.focus());
  }
  function reset() {
    setTransactions(''); setTicket(''); setRevenue(''); setCustomHours('');
    setHours('8'); invalidate();
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('input')?.focus());
  }
  return (
    <section id="business-impact" className="impact-section" aria-labelledby="impact-title">
      <div className="impact-shell">
        <header className="impact-heading">
          <span className="impact-eyebrow">{t('eyebrow')}</span>
          <h2 id="impact-title">{t('title')}</h2>
          <p>{t('intro')}</p>
        </header>
        {!preview ? (
          <div className="impact-gate">
            <div className="impact-gate-copy">
              <span className="impact-gate-icon" aria-hidden="true">↗</span>
              <h3>{t('gateTitle')}</h3>
              <p>{t('gateBody')}</p>
              <p className="impact-privacy">{t('privacy')}</p>
            </div>
            <div className="impact-gate-action">
              <label htmlFor="impact-email">{t('email')}</label>
              <input id="impact-email" type="email" autoComplete="off" placeholder="you@company.com" disabled />
              <button type="button" className="impact-primary" disabled>{t('gateCta')}</button>
              <p role="status" className="impact-status">{t('unavailable')}</p>
              {previewAvailable && <div className="impact-preview-option">
                <p>{t('previewNotice')}</p>
                <button type="button" className="impact-secondary" onClick={() => {setPreview(true); requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('input')?.focus());}}>{t('previewCta')}</button>
              </div>}
            </div>
          </div>
        ) : (
          <>
            <p className="impact-preview-banner" role="status">{t('previewNotice')}</p>
            <div className="impact-workspace">
              <form ref={formRef} className="impact-inputs" onSubmit={calculate} noValidate aria-label={t('formTitle')}>
                <h3>{t('formTitle')}</h3>
                <fieldset className="impact-mode">
                  <legend>{t('modeLabel')}</legend>
                  <label><input type="radio" name="impact-mode" checked={mode === 'transactions'} onChange={() => selectMode('transactions')} />{t('transactions')}</label>
                  <label><input type="radio" name="impact-mode" checked={mode === 'revenue'} onChange={() => selectMode('revenue')} />{t('revenue')}</label>
                </fieldset>
                {mode === 'transactions' ? <>
                  <label htmlFor="impact-transactions">{t('dailyTransactions')}</label>
                  <input id="impact-transactions" type="number" inputMode="numeric" min="1" step="1" value={transactions} onChange={e => {setTransactions(e.target.value); invalidate();}} required />
                  <label htmlFor="impact-ticket">{t('averageTicket')}</label>
                  <div className="impact-money-input"><input id="impact-ticket" type="number" inputMode="decimal" min="0" step="any" value={ticket} onChange={e => {setTicket(e.target.value); invalidate();}} required /><span>{currency}</span></div>
                </> : <>
                  <label htmlFor="impact-revenue">{t('monthlyRevenue')}</label>
                  <div className="impact-money-input"><input id="impact-revenue" type="number" inputMode="decimal" min="0" step="any" value={revenue} onChange={e => {setRevenue(e.target.value); invalidate();}} required /><span>{currency}</span></div>
                </>}
                <label htmlFor="impact-hours">{t('operatingHours')}</label>
                <select id="impact-hours" value={hours} onChange={e => {setHours(e.target.value); invalidate();}}>
                  {['8', '12', '24'].map(h => <option key={h} value={h}>{t('hours', {value: number(Number(h))})}</option>)}
                  <option value="custom">{t('custom')}</option>
                </select>
                {hours === 'custom' && <><label htmlFor="impact-custom-hours">{t('customHours')}</label><input id="impact-custom-hours" type="number" inputMode="decimal" min="0" max="24" step="any" value={customHours} onChange={e => {setCustomHours(e.target.value); invalidate();}} required /></>}
                <label htmlFor="impact-currency">{t('currency')}</label>
                <select id="impact-currency" value={currency} onChange={e => {setCurrency(e.target.value as ImpactCurrency); invalidate();}}>
                  {impactCurrencies.map(code => <option key={code} value={code}>{code}</option>)}
                </select>
                <p className="impact-helper">{t('noExchange')}</p>
                {error && <p className="impact-error" role="alert">{t('invalid')}</p>}
                <button type="submit" className="impact-primary">{t('calculate')}</button>
                <p className="impact-privacy">{t('localOnly')}</p>
              </form>
              <div className="impact-results" ref={resultRef} tabIndex={-1} aria-label={t('resultsTitle')} aria-live="polite">
                {result ? <div className="impact-report" id="impact-report">
                  <div className="impact-report-brand">Storm Harbor · {t('eyebrow')}</div>
                  <h3>{t('resultsTitle')}</h3>
                  <div className="impact-hourly"><span>{t('hourly')}</span><strong data-testid="impact-hourly" dir="auto">{money(result.hourly)}</strong></div>
                  <h4>{t('exposure')}</h4>
                  <p className="impact-helper">{t('affectedHours')}</p>
                  <ul className="impact-bars">
                    {result.scenarios.map((scenario, i) => <li key={scenario.hours}>
                      <div><span>{scenario.hours === .5 ? t('halfHour') : t('hours', {value: number(scenario.hours)})}</span><strong dir="auto" data-testid={`impact-exposure-${scenario.hours}`}>{money(scenario.exposure)}</strong></div>
                      <div className="impact-bar-track" aria-hidden="true"><div className={`impact-bar impact-bar-${i}`} style={{width: `${scenario.hours / 24 * 100}%`}} /></div>
                    </li>)}
                  </ul>
                  <aside className="impact-comparison">
                    <h4>{t('comparison')}</h4>
                    <div className="impact-comparison-values"><span>{t('hours', {value: number(8)})}<b dir="auto">{money(result.hourly * 8)}</b></span><span className="impact-comparison-arrow" aria-hidden="true">→</span><span>{t('hours', {value: number(1)})}<b dir="auto">{money(result.hourly)}</b></span></div>
                    <p>{t('difference')} <strong dir="auto">{money(result.difference)}</strong></p>
                    <p className="impact-helper">{t('hypothetical')}</p>
                  </aside>
                  <p className="impact-assumptions">{t('assumptions')}</p>
                  <p className="impact-assumptions">{t('disclaimer')}</p>
                  <div className="impact-report-actions"><button type="button" onClick={() => window.print()}>{t('print')}</button><button type="button" onClick={reset}>{t('reset')}</button></div>
                </div> : <div className="impact-empty">
                  <span aria-hidden="true" className="impact-empty-icon">↗</span><h3>{t('emptyTitle')}</h3><p>{t('emptyBody')}</p>
                  <div className="impact-empty-bars" aria-hidden="true">{[10, 25, 45, 70, 100].map(width => <i key={width} style={{width: `${width}%`}} />)}</div>
                  <p className="impact-helper">{t('disclaimer')}</p>
                </div>}
              </div>
            </div>
            {result && <div className="impact-conversion"><div><h3>{t('conversionTitle')}</h3><p>{t('product')}</p></div><div className="impact-conversion-actions">
              <a className="impact-primary" href={publicLinks.lens} target="_blank" rel="noreferrer">{t('lens')} ↗</a>
              <a className="impact-secondary" href={`${publicLinks.mailto}?subject=${encodeURIComponent(t('demo'))}`}>{t('demo')}</a>
              <a href={`${publicLinks.mailto}?subject=${encodeURIComponent(t('pilot'))}`}>{t('pilot')} ↗</a>
            </div></div>}
          </>
        )}
      </div>
    </section>
  );
}
