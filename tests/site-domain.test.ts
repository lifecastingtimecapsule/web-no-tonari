// 変更履歴: 2026-12-02 workers.dev の301正規化、CSPとGA4の整合、llms.txt / llms-full.txt のSEO・AIO回帰検査を追加。
// 変更履歴: 2026-11-11 正規ドメインの転送と既存のHTTPS保護を検証。
import { describe, expect, it, vi } from 'vitest';
import siteWorker from '../deploy/site/src/index';
import headersSource from '../public/_headers?raw';
import layoutSource from '../src/layouts/SiteLayout.astro?raw';
import safetyCheckSource from '../src/components/SafetyCheck.astro?raw';
import { GET as getLlms } from '../src/pages/llms.txt';
import { GET as getLlmsFull } from '../src/pages/llms-full.txt';
import { GET as getSitemap } from '../src/pages/sitemap.xml';

describe('SITEVEIL public domain', () => {
  it('wwwをHTTPSの正規ドメインへ、パスとクエリを維持して転送する', async () => {
    const assets = {fetch: vi.fn()};
    const response = await siteWorker.fetch(new Request('http://www.site-veil.com/security/?service=mail'), {ASSETS: assets});
    expect(response.status).toBe(301);
    expect(response.headers.get('Location')).toBe('https://site-veil.com/security/?service=mail');
    expect(assets.fetch).not.toHaveBeenCalled();
  });
  it('workers.devへのアクセスをHTTPSの正規ドメインへ301転送し重複公開を防ぐ', async () => {
    const assets = {fetch: vi.fn()};
    const response = await siteWorker.fetch(new Request('https://web-no-tonari.amaretto.workers.dev/pricing/?from=old'), {ASSETS: assets});
    expect(response.status).toBe(301);
    expect(response.headers.get('Location')).toBe('https://site-veil.com/pricing/?from=old');
    expect(assets.fetch).not.toHaveBeenCalled();
  });
  it('正規ドメインは静的アセットへ渡し、HTTPではHTTPSへ転送する', async () => {
    const assets = {fetch: vi.fn(async () => new Response('SITEVEIL'))};
    expect((await siteWorker.fetch(new Request('https://site-veil.com/'), {ASSETS: assets})).status).toBe(200);
    expect(assets.fetch).toHaveBeenCalledTimes(1);
    const response = await siteWorker.fetch(new Request('http://site-veil.com/'), {ASSETS: assets});
    expect(response.headers.get('Location')).toBe('https://site-veil.com/');
  });
});

describe('SEO・AIO基盤の整合性', () => {
  it('CSPにunsafe-inlineを入れずGA4スクリプトと送信先を許可する', () => {
    const cspLine = headersSource.split('\n').find((line) => line.includes('Content-Security-Policy:')) ?? '';
    expect(cspLine).not.toContain('unsafe-inline');
    expect(cspLine).toContain('https://www.googletagmanager.com');
    expect(cspLine).toContain('https://www.google-analytics.com');
    expect(layoutSource).not.toContain('<script is:inline>');
    expect(layoutSource).toContain("import '../scripts/analytics'");
  });

  it('装飾カード内に見出しタグh2を混入させない', () => {
    expect(safetyCheckSource).not.toMatch(/<div class="check-browser-content">[\s\S]*<h2/);
  });

  it('llms.txt と llms-full.txt が相互連携し主要情報とFAQ・事例・全国対応を含む', async () => {
    const site = new URL('https://site-veil.com');
    const llmsText = await (await getLlms({ site } as Parameters<typeof getLlms>[0])).text();
    const llmsFullText = await (await getLlmsFull({ site } as Parameters<typeof getLlmsFull>[0])).text();

    expect(llmsText).toContain('https://site-veil.com/llms-full.txt');
    expect(llmsText).toContain('https://site-veil.com/service-specification/');
    expect(llmsText).toContain('日本全国対応');
    expect(llmsText).toContain('3180001172553');
    expect(llmsText).toContain('¥99,000');

    expect(llmsFullText).toContain('https://site-veil.com/llms.txt');
    expect(llmsFullText).toContain('対応エリア: 日本全国');
    expect(llmsFullText).toContain('## よくある質問（FAQ）');
    expect(llmsFullText).toContain('## 予約・決済システムの匿名改善事例');
    expect(llmsFullText).toContain('PHP・WordPress更新');
    expect(llmsFullText).toContain('複製環境');
  });

  it('sitemap.xml にコラムのlastmodを出力する', async () => {
    const xml = await (await getSitemap({ site: new URL('https://site-veil.com') } as Parameters<typeof getSitemap>[0])).text();
    expect(xml).toContain('<lastmod>2026-11-25</lastmod>');
    expect(xml).toContain('https://site-veil.com/security/');
  });
});

// 変更履歴: 2026-11-14 直接URLから音声と受付案内を取得できないことを保証する。
it.each(['/services/phone-reception/', '/services/phone-reception/samples/', '/audio/reception/industry-1-1.mp3'])('keeps paused reception resources private: %s', async path => {
  const assets = {fetch: vi.fn().mockResolvedValue(new Response('should not be served'))};
  const response = await siteWorker.fetch(new Request('https://site-veil.com'+path), {ASSETS:assets});
  expect(response.status).toBe(404);
  expect(response.headers.get('X-Robots-Tag')).toContain('noindex');
  expect(assets.fetch).not.toHaveBeenCalled();
});

// 変更履歴: 2026-11-15 終了した制作系の旧URLは、現行サービスへ案内する。
it.each(['/services/websites/','/services/seo/','/services/ai-apps/examples/'])('redirects retired services: %s',async path=>{
  const assets={fetch:vi.fn()};
  const response=await siteWorker.fetch(new Request('https://site-veil.com'+path),{ASSETS:assets});
  expect(response.status).toBe(301);
  expect(response.headers.get('Location')).toBe('https://site-veil.com/services/');
  expect(assets.fetch).not.toHaveBeenCalled();
});
