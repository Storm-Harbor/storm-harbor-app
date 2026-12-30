import {test, expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {locales, localeDirection} from '../../i18n/config';
const isPreview = process.env.NEXT_PUBLIC_IMPACT_PREVIEW === 'true';
for(const locale of locales){
  test(`${locale}: calculator gating, local arithmetic, formatting and no overflow`,async({page})=>{
    const catalog=JSON.parse(await readFile(`messages/${locale}.json`,'utf8')).impact;
    await page.goto(`${locale}/#business-impact`);
    const calculator=page.locator('#business-impact');
    await expect(calculator.locator('h2')).toHaveText(catalog.title);
    await expect(page.locator('html')).toHaveAttribute('dir',localeDirection(locale));
    await expect(page.locator('#impact-email')).toBeDisabled();
    await expect(calculator.getByRole('button',{name:catalog.gateCta,exact:true})).toBeDisabled();
    if(!isPreview){await expect(calculator.getByRole('button',{name:catalog.previewCta,exact:true})).toHaveCount(0);return;}
    await calculator.getByRole('button',{name:catalog.previewCta,exact:true}).click();
    await expect(page.locator('#impact-transactions')).toHaveValue('');
    await expect(page.getByTestId('impact-hourly')).toHaveCount(0);
    await page.locator('#impact-transactions').fill('100');
    await page.locator('#impact-ticket').fill('40');
    await page.locator('#impact-currency').selectOption('EUR');
    await calculator.getByRole('button',{name:catalog.calculate,exact:true}).click();
    const money=(value:number)=>new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}).format(value);
    await expect(page.getByTestId('impact-hourly')).toHaveText(money(500));
    await expect(page.getByTestId('impact-exposure-24')).toHaveText(money(12000));
    await expect(page.locator('.impact-results')).toBeFocused();
    const widths=await page.locator('.impact-bar').evaluateAll(nodes=>nodes.map(n=>parseFloat((n as HTMLElement).style.width)));
    expect(widths).toHaveLength(5);
    [.5,1,4,8,24].forEach((hours,index)=>expect(widths[index]).toBeCloseTo(hours/24*100,3));
    await page.setViewportSize({width:390,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
    await expect(calculator.getByRole('link',{name:catalog.lens,exact:false})).toHaveAttribute('href','https://lens.stormharbor.io');
  });
}
test('monthly mode, invalid input, custom hours, clearing, print and financial privacy',async({page}, testInfo)=>{
  test.skip(!isPreview,'Independent local preview acceptance; not a live lead-service test.');
  await page.goto('pt-BR/#business-impact');
  await page.getByRole('button',{name:'Testar a prévia da calculadora'}).click();
  const requests:string[]=[];
  page.on('request',req=>{if(['fetch','xhr'].includes(req.resourceType()))requests.push(req.url()+' '+(req.postData()??''));});
  const before=await page.evaluate(()=>({local:{...localStorage},session:{...sessionStorage}}));
  await page.getByLabel('Faturamento mensal',{exact:true}).check();
  await page.getByRole('button',{name:'Calcular exposição',exact:true}).click();
  await expect(page.locator('#business-impact').getByRole('alert')).toBeVisible();
  await page.locator('#impact-revenue').fill('72000');
  await page.locator('#impact-hours').selectOption('custom');
  await page.locator('#impact-custom-hours').fill('25');
  await page.getByRole('button',{name:'Calcular exposição',exact:true}).click();
  await expect(page.locator('#business-impact').getByRole('alert')).toBeVisible();
  await page.locator('#impact-custom-hours').fill('12');
  await page.getByRole('button',{name:'Calcular exposição',exact:true}).click();
  await expect(page.getByTestId('impact-hourly')).toHaveText(new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(200));
  const after=await page.evaluate(()=>({local:{...localStorage},session:{...sessionStorage}}));
  expect(after).toEqual(before);expect(requests).toEqual([]);
  await page.locator('#business-impact').screenshot({path:testInfo.outputPath('calculator-desktop.png')});
  await page.pdf({path:testInfo.outputPath('calculator-report.pdf'),format:'A4',printBackground:true});
  await page.setViewportSize({width:390,height:844});
  await page.locator('#business-impact').screenshot({path:testInfo.outputPath('calculator-mobile.png')});
  await page.evaluate(()=>{window.print=()=>{document.documentElement.dataset.printRequested='true';};});
  await page.getByRole('button',{name:'Imprimir / salvar PDF'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-print-requested','true');
  for(const link of await page.locator('.impact-conversion a').evaluateAll(nodes=>nodes.map(n=>(n as HTMLAnchorElement).href))){expect(link).not.toContain('72000');expect(link).not.toContain('200');}
  await page.getByRole('button',{name:'Limpar valores'}).click();
  await expect(page.getByTestId('impact-hourly')).toHaveCount(0);await expect(page.locator('#impact-revenue')).toHaveValue('');
  await page.getByLabel('Transações',{exact:true}).check();
  await page.locator('#impact-transactions').fill('1.5');await page.locator('#impact-ticket').fill('40');
  await page.getByRole('button',{name:'Calcular exposição',exact:true}).click();await expect(page.locator('#business-impact').getByRole('alert')).toBeVisible();
  await page.reload();await expect(page.locator('#impact-email')).toBeDisabled();await expect(page.locator('#impact-revenue')).toHaveCount(0);
});
