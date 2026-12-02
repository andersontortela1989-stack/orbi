import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { podeRegistrarSW } from '../src/pwa/registrar-sw.js';

test('Bloco 4: manifest.webmanifest é válido e configurado para tela cheia horizontal', () => {
  const raw = fs.readFileSync('public/manifest.webmanifest', 'utf8');
  const manifest = JSON.parse(raw);
  assert.equal(manifest.short_name, 'Órbi');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.orientation, 'landscape');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.theme_color, '#1C2746');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 1);
});

test('Bloco 4: index.html inclui manifest e meta tags mobile (Android + iOS)', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('viewport-fit=cover'));
  assert.ok(html.includes('href="/manifest.webmanifest"'));
  assert.ok(html.includes('name="theme-color"'));
  assert.ok(html.includes('name="apple-mobile-web-app-capable"'));
});

test('Bloco 4: Service Worker faz cache dos chunks /assets/, preserva /_vercel/ e suporta offline', () => {
  const sw = fs.readFileSync('public/sw.js', 'utf8');
  assert.ok(sw.includes("'/assets/'"));
  assert.ok(sw.includes("'/_vercel/'"));
  assert.ok(sw.includes("request.mode === 'navigate'"));
  assert.ok(sw.includes('caches.delete'));

  assert.equal(podeRegistrarSW({ prod: false, temNavigator: true, temSW: true }), false);
  assert.equal(podeRegistrarSW({ prod: true, temNavigator: true, temSW: true }), true);
  assert.equal(podeRegistrarSW({ prod: true, temNavigator: true, temSW: false }), false);
});

test('Bloco 4: vercel.json protege atualização do sw.js e CSS aplica travas de toque mobile', () => {
  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert.ok(vercel.rewrites?.some((r) => r.destination === '/index.html'));
  const swHeader = vercel.headers?.find((h) => h.source === '/sw.js');
  const assetsHeader = vercel.headers?.find((h) => h.source === '/assets/(.*)');
  assert.ok(swHeader);
  assert.ok(assetsHeader);

  const css = fs.readFileSync('src/styles.css', 'utf8');
  assert.ok(css.includes('overscroll-behavior: none'));
  assert.ok(css.includes('touch-action: manipulation'));
});
