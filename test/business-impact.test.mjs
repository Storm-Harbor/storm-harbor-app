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

test('itemised outage costs separate idle payroll from revenue and cancel fixed costs in comparisons',()=>{
  const r=calculate({mode:'transactions',transactions:100,ticket:40,operatingHours:8,costs:{employees:20,employeeRate:30,productivity:50,recoveryRate:100,overtimeRate:50,incidentFixed:1000}});
  assert.equal(r.workforceHourly,300);assert.equal(r.extraHourly,150);assert.equal(r.fixedCosts,1000);
  assert.equal(r.hasWorkforce,true);assert.equal(r.hasExtras,true);
  assert.deepEqual(r.scenarios[3],{hours:8,exposure:4000,workforce:2400,extraCosts:2200,total:6200});
  assert.equal(r.scenarios[1].total,1650);assert.equal(r.difference,4550);
  assert.equal(r.difference,r.scenarios[3].total-r.scenarios[1].total);
  assert.notEqual(r.scenarios[3].total,4000+2200+2400);
  assert.equal(r.scenarios[0].total,1325);
});
test('unknown additional costs differ from explicit zero and fixed costs apply once per scenario',()=>{
  const base={mode:'revenue',monthlyRevenue:120000,operatingHours:8};
  const missing=calculate(base);assert.equal(missing.hasWorkforce,false);assert.equal(missing.hasExtras,false);
  const zero=calculate({...base,costs:{employees:0,employeeRate:0,productivity:0,recoveryRate:0,overtimeRate:0,incidentFixed:0}});
  assert.equal(zero.hasWorkforce,true);assert.equal(zero.hasExtras,true);assert.deepEqual(zero.scenarios,missing.scenarios);
  const fixed=calculate({...base,costs:{incidentFixed:1000,recoveryRate:undefined}});
  assert.equal(fixed.scenarios[0].extraCosts,1000);assert.equal(fixed.scenarios[4].extraCosts,1000);assert.equal(fixed.difference,missing.difference);assert.equal(fixed.hasHourlyExtras,false);
  assert.equal(calculate({...base,costs:{overtimeRate:25}}).hasHourlyExtras,true);
});
test('cost validation rejects partial workforce estimates, invalid percentages, fractional headcounts and overflow',()=>{
  const base={mode:'transactions',transactions:100,ticket:40,operatingHours:8};
  for(const key of ['employees','employeeRate','productivity','recoveryRate','overtimeRate','incidentFixed']){
    for(const n of [-1,NaN,Infinity,Number.MAX_SAFE_INTEGER+1])assert.equal(calculate({...base,costs:{[key]:n}}),null);
  }
  for(const costs of [{employees:1},{employeeRate:1},{productivity:20},{employees:1,employeeRate:1},{employees:1,productivity:10},{employeeRate:1,productivity:10},{employees:1.5,employeeRate:1,productivity:50},{employees:1,employeeRate:1,productivity:101},{employees:Number.MAX_SAFE_INTEGER,employeeRate:2,productivity:100},{recoveryRate:Number.MAX_SAFE_INTEGER,overtimeRate:Number.MAX_SAFE_INTEGER},{incidentFixed:Number.MAX_SAFE_INTEGER}]){
    assert.equal(calculate({...base,costs}),null,JSON.stringify(costs));
  }
});
