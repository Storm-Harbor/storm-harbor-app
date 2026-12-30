import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateBusinessImpact as calculate, readImpactNumber, suggestedImpactCurrency, impactCurrencies, allowsImpactPreview} from '../lib/business-impact.ts';
import {locales} from '../i18n/config.ts';

test('transaction and revenue modes agree; scenarios represent operating hours', () => {
  const a=calculate({mode:'transactions', transactions:100, ticket:40, operatingHours:8});
  const b=calculate({mode:'revenue',monthlyRevenue:120000,operatingHours:8});
  assert.deepEqual(a,b);
  assert.equal(a.daily,4000);assert.equal(a.hourly,500);
  assert.deepEqual(a.scenarios.map(s=>s.exposure),[250,500,2000,4000,12000]);
  assert.equal(a.difference,3500);
  // 24 affected operating hours can span three 8-hour working days. No cap at a single day's revenue.
  assert.equal(a.scenarios.at(-1).exposure,a.daily*3);
});
test('different and fractional operating schedules; small values are not rounded prematurely',()=>{
  for(const hours of [1,8,12,24,7.5]){
    const r=calculate({mode:'transactions',transactions:3,ticket:.01,operatingHours:hours});
    assert.equal(r.hourly,.03/hours);assert.equal(r.difference,r.hourly*7);
  }
});
test('reject incomplete, impossible and overflowing data in either mode',()=>{
  for(const n of [0,-1,NaN,Infinity,-Infinity,Number.MAX_SAFE_INTEGER+1]){
    assert.equal(calculate({mode:'transactions',transactions:n,ticket:1,operatingHours:8}),null);
    assert.equal(calculate({mode:'transactions',transactions:1,ticket:n,operatingHours:8}),null);
    assert.equal(calculate({mode:'revenue',monthlyRevenue:n,operatingHours:8}),null);
    assert.equal(calculate({mode:'revenue',monthlyRevenue:100,operatingHours:n}),null);
  }
  assert.equal(calculate({mode:'transactions',transactions:1.5,ticket:1,operatingHours:8}),null);
  assert.equal(calculate({mode:'revenue',monthlyRevenue:100,operatingHours:25}),null);
  assert.equal(calculate({mode:'transactions',transactions:Number.MAX_SAFE_INTEGER,ticket:10,operatingHours:8}),null);
  assert.equal(calculate({mode:'revenue',monthlyRevenue:100,operatingHours:Number.MIN_VALUE}),null);
  assert.equal(calculate({mode:'revenue',monthlyRevenue:Number.MIN_VALUE,operatingHours:8}),null);
  assert.equal(calculate({mode:'transactions',transactions:1,ticket:Number.MAX_SAFE_INTEGER,operatingHours:1}),null);
  assert.equal(calculate({mode:'other',monthlyRevenue:100,operatingHours:8}),null);
});
test('number fields reject permissive parsing, grouping ambiguity and exponent notation',()=>{
  for(const s of ['', ' ', '-1', '+1', '12abc', '1,000','1,5','1e9','Infinity','.5','1.'])assert.ok(Number.isNaN(readImpactNumber(s)),s);
  assert.equal(readImpactNumber('0'),0);assert.equal(readImpactNumber('12.50'),12.5);
});
test('currency suggestions are supported in every locale and never exchange rates',()=>{
  for(const locale of locales)assert.ok(impactCurrencies.includes(suggestedImpactCurrency(locale)));
  assert.equal(suggestedImpactCurrency('pt-BR'),'BRL');assert.equal(suggestedImpactCurrency('en-GB'),'GBP');assert.equal(suggestedImpactCurrency('es-ES'),'EUR');
});
test('preview requires both an explicit build flag and a loopback host',()=>{
  for(const h of ['localhost','127.0.0.1','[::1]']){assert.equal(allowsImpactPreview(true,h),true);assert.equal(allowsImpactPreview(false,h),false);}
  for(const h of ['stormharbor.io','localhost.evil.test','127.0.0.1.evil.test',''])assert.equal(allowsImpactPreview(true,h),false);
});
