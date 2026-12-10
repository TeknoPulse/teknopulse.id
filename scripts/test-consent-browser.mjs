import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const privacyUrl = new URL('/privacy-policy/', 'http://127.0.0.1:4321');
const analyticsHosts =
  /\.(?:googletagmanager\.com|google-analytics\.com|analytics\.google\.com|cloudflareinsights\.com)$/;
const disableKey = 'ga-disable-G-79X7QWV977';
const revocationTimeoutMs = 5000;

test('privacy policy separates advertising consent and provides opt-out links', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route(
    (url) => analyticsHosts.test(`.${url.hostname}`),
    (route) => route.abort()
  );
  await page.goto(privacyUrl.href);

  assert.ok(
    await page.getByRole('heading', { name: /Cookie iklan dan Google AdSense/i }).isVisible()
  );
  for (const [label, href] of [
    ['Setelan Iklan Google', 'https://adssettings.google.com'],
    ['AboutAds', 'https://www.aboutads.info'],
    [
      'cara Google menggunakan data saat Anda menggunakan situs mitranya',
      'https://policies.google.com/technologies/partner-sites?hl=id',
    ],
  ]) {
    assert.equal(await page.getByRole('link', { name: label }).getAttribute('href'), href);
  }
  assert.ok(await page.getByText(/pesan persetujuan iklan yang terpisah/i).isVisible());
});

test('re-enabling GA4 on the same page resumes it without reinjecting the script', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: 'light',
  });
  await page.route(
    (url) => analyticsHosts.test(`.${url.hostname}`),
    (route) => route.abort()
  );
  await page.goto(privacyUrl.href);

  const toggle = page.getByRole('switch', { name: 'Aktifkan Google Analytics' });
  const status = page.locator('#ga4-status-text');
  const notice = page.locator('#ga4-reload-notice');
  const scripts = page.locator('script[src^="https://www.googletagmanager.com/gtag/js?"]');
  const isGaDisabled = () => page.evaluate((key) => globalThis[key], disableKey);

  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  assert.equal(await status.textContent(), 'Nonaktif');
  assert.equal(await scripts.count(), 0);

  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  assert.equal(await scripts.count(), 1);

  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  assert.equal(await isGaDisabled(), true);
  assert.equal(await notice.isVisible(), true);

  await toggle.click();
  if (process.env.CONSENT_SCREENSHOT) {
    await page.screenshot({ path: process.env.CONSENT_SCREENSHOT, animations: 'disabled' });
  }
  const disabled = await isGaDisabled();
  const noticeVisible = await notice.isVisible();
  const scriptCount = await scripts.count();
  const statusText = await status.textContent();
  t.diagnostic(
    `off → on → off → on: ${disableKey}=${disabled}, notice visible=${noticeVisible}, gtag scripts=${scriptCount}, status=${statusText}`
  );

  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  assert.equal(statusText, 'Aktif');
  assert.equal(scriptCount, 1);
  assert.deepEqual(
    { gaDisabled: disabled ?? false, noticeVisible },
    { gaDisabled: false, noticeVisible: false }
  );
});

test('revoking GA4 disables it in other tabs without reloading or showing the banner', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const context = await browser.newContext();
  await context.route(
    (url) => analyticsHosts.test(`.${url.hostname}`),
    (route) => route.abort()
  );

  const homeUrl = new URL('/', privacyUrl).href;
  const acceptingTab = await context.newPage();
  await acceptingTab.goto(homeUrl);
  await acceptingTab.getByRole('button', { name: 'Setuju' }).click();

  const grantedTab = await context.newPage();
  await grantedTab.goto(homeUrl);
  const openTabs = [acceptingTab, grantedTab];
  for (const tab of openTabs) {
    assert.equal(await tab.locator('script[data-ga4]').count(), 1);
    assert.notEqual(await tab.evaluate((key) => globalThis[key], disableKey), true);
    await tab.evaluate(() => {
      globalThis.revocation = new Promise((resolve) => {
        globalThis.addEventListener('storage', (event) => {
          if (event.key === 'teknopulse-consent-ga4') {
            resolve(JSON.parse(event.newValue).decision);
          }
        });
      });
    });
  }

  const privacyTab = await context.newPage();
  await privacyTab.goto(privacyUrl.href);
  const toggle = privacyTab.getByRole('switch', { name: 'Aktifkan Google Analytics' });
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  await toggle.click();
  assert.equal(await privacyTab.evaluate((key) => globalThis[key], disableKey), true);

  const results = await Promise.all(
    openTabs.map(async (tab) => ({
      decision: await tab.evaluate(
        (timeoutMs) =>
          Promise.race([
            globalThis.revocation,
            new Promise((_, reject) =>
              setTimeout(
                () => reject(new Error(`No consent storage event within ${timeoutMs}ms`)),
                timeoutMs
              )
            ),
          ]),
        revocationTimeoutMs
      ),
      disabled: (await tab.evaluate((key) => globalThis[key], disableKey)) ?? 'unset',
      scriptCount: await tab.locator('script[data-ga4]').count(),
      bannerVisible: await tab.locator('#cookie-consent').isVisible(),
    }))
  );
  t.diagnostic(
    `accepting tab and already-granted tab after storage event: ${JSON.stringify(results)}`
  );
  const expected = { decision: 'denied', disabled: true, scriptCount: 1, bannerVisible: false };
  assert.deepEqual(results, [expected, expected]);
});
