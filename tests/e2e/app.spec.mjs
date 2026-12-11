import {test,expect} from '@playwright/test';
async function ask(page,text='Dime animales mamíferos'){await page.locator('#ae-question').fill(text);await page.locator('[data-act="submit"]').click();}
async function solve(page){for(const answer of [1,0,2]){await page.locator(`[data-act="choose"][data-i="${answer}"]`).click();await page.locator('[data-act="check"]').click();await page.locator('[data-act="next"]').click();}}
test('Consulta → aviso → repaso → canje, con persistencia y seguimiento docente',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('./');
  await ask(page);await expect(page.locator('.ae-answer')).toContainText('Primero, entendamos');await expect(page.locator('.ae-animals')).toContainText('Delfín');
  await page.locator('[data-act="notice"]').click();await page.locator('.ae-notice [data-act="repasar"]').click();await page.locator('[data-act="start"]').click();
  await page.locator('[data-act="choose"][data-i="0"]').click();await page.locator('[data-act="check"]').click();await expect(page.locator('.ae-feedback')).toContainText('volver a intentarlo');
  await solve(page);await expect(page.locator('.ae-win-value')).toHaveText('30 puntos');await page.reload();await expect(page.locator('.ae-points')).toContainText('30 puntos');
  const stored=await page.evaluate(()=>JSON.stringify(localStorage));expect(stored).not.toContain('Dime animales');
  await page.locator('.ae-points').click();await page.locator('[data-act="request"]').first().click();await expect(page.locator('.ae-points')).toContainText('0 puntos');
  await page.locator('#ae-role').selectOption('docente');await expect(page.locator('.ae-report-row').nth(1)).toContainText('3 de 3');await page.locator('[data-act="redeem"]').click();await expect(page.locator('[data-act="redeem"]')).toBeDisabled();
  await page.reload();await expect(page.locator('[data-act="redeem"]')).toBeDisabled();expect(errors).toEqual([]);
});
test('Entrada desconocida, accesibilidad básica, pantallas estrechas y reinicio',async({page})=>{
  await page.goto('./');await ask(page,'<img src=x onerror=alert(1)> ¿Cuál es la capital de Ecuador?');await expect(page.locator('main')).toContainText('todavía no está conectada');await expect(page.locator('.ae-query img')).toHaveCount(0);
  for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  await page.locator('[data-act="privacy"]').click();await expect(page.getByRole('dialog')).toBeVisible();await page.locator('[data-act="confirm-reset"]').click();await expect(page.locator('h1')).toHaveText('¿Qué quieres aprender hoy?');await expect(page.locator('.ae-points')).toContainText('0 puntos');
});
test('La aplicación y los ejemplos funcionan sin conexión después de cargar',async({page,context})=>{
  await page.goto('./');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await context.setOffline(true);await page.reload();await expect(page.locator('h1')).toHaveText('¿Qué quieres aprender hoy?');await ask(page);await expect(page.locator('.ae-animals')).toContainText('Conejo');
});
