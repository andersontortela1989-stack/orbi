import { test, expect } from '@playwright/test';

const ESPERA_MS = 5_000;
const TIMEOUT_CANVAS_MS = 20_000;
const TEXTO_FALLBACK_CIDADE = 'A CIDADE AINDA NÃO CHEGOU.';

// O script de analytics da Vercel só existe na plataforma: no `vite preview`
// local ele dá 404 (confirmado em 05/12/2026). Em vez de filtrar console.error,
// respondemos 200 vazio só para essa URL. Qualquer outro 404 ou erro continua
// reprovando o teste.
const URL_SO_DA_PLATAFORMA = '**/_vercel/insights/script.js';

test.beforeEach(async ({ page }) => {
  await page.route(URL_SO_DA_PLATAFORMA, (rota) =>
    rota.fulfill({ status: 200, contentType: 'application/javascript', body: '' }),
  );
});

const VIEWPORTS_PAISAGEM = [
  { nome: 'desktop 1280x720', width: 1280, height: 720 },
  { nome: 'mobile paisagem 844x390', width: 844, height: 390 },
];

function monitorarErros(page) {
  const pageErrors = [];
  const consoleErrors = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err?.message || String(err));
  });

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const url = msg.location()?.url || '';
    consoleErrors.push(url ? `${msg.text()} @ ${url}` : msg.text());
  });

  return { pageErrors, consoleErrors };
}

async function sondarWebGL(page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  });
}

const botaoJogar = (page) => page.getByRole('button', { name: 'Jogar', exact: true });

for (const vp of VIEWPORTS_PAISAGEM) {
  test(`abertura (/) carrega limpa em ${vp.nome}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const { pageErrors, consoleErrors } = monitorarErros(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(ESPERA_MS);

    await expect(botaoJogar(page)).toBeVisible();
    expect(pageErrors, `pageerror em /: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(consoleErrors, `console.error em /: ${consoleErrors.join(' | ')}`).toEqual([]);
  });

  test(`fluxo /jogar sobe WebGL sem fallback em ${vp.nome}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    const webglOk = await sondarWebGL(page);
    if (!webglOk) {
      console.warn(`[smoke] AVISO: WebGL indisponível no headless em ${vp.nome}; pulando /jogar (fallback não é aprovado).`);
      test.skip(true, 'Navegador headless sem suporte a WebGL (webgl2/webgl).');
    }

    const { pageErrors, consoleErrors } = monitorarErros(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await botaoJogar(page).click();
    await page.getByRole('button', { name: /pular/i }).click();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: TIMEOUT_CANVAS_MS });
    await page.waitForTimeout(ESPERA_MS);

    await expect(canvas).toBeVisible();
    await expect(page.getByText(TEXTO_FALLBACK_CIDADE)).toHaveCount(0);

    expect(pageErrors, `pageerror em /jogar: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(consoleErrors, `console.error em /jogar: ${consoleErrors.join(' | ')}`).toEqual([]);
  });
}

test.describe('mobile retrato 390x844 (toque)', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  test('exibe OrientationGuard na abertura sem clicar em Jogar', async ({ page }) => {
    const { pageErrors, consoleErrors } = monitorarErros(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('alertdialog', { name: 'vire o celular' })).toBeVisible();
    await page.waitForTimeout(ESPERA_MS);

    expect(pageErrors, `pageerror em retrato: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(consoleErrors, `console.error em retrato: ${consoleErrors.join(' | ')}`).toEqual([]);
  });
});

test.describe('rotação paisagem -> retrato em toque', () => {
  test.use({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });

  test('mantém canvas presente e exibe aviso de girar ao virar para retrato', async ({ page }) => {
    const webglOk = await sondarWebGL(page);
    if (!webglOk) {
      console.warn('[smoke] AVISO: WebGL indisponível no headless em rotação toque; pulando teste.');
      test.skip(true, 'Navegador headless sem suporte a WebGL (webgl2/webgl).');
    }

    const { pageErrors, consoleErrors } = monitorarErros(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await botaoJogar(page).click();
    await page.getByRole('button', { name: /pular/i }).click();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: TIMEOUT_CANVAS_MS });

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole('alertdialog', { name: 'vire o celular' })).toBeVisible();
    await expect(canvas).toBeAttached();
    await expect(page.getByText(TEXTO_FALLBACK_CIDADE)).toHaveCount(0);

    expect(pageErrors, `pageerror em rotação: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(consoleErrors, `console.error em rotação: ${consoleErrors.join(' | ')}`).toEqual([]);
  });
});
