// 変更履歴: 2026-12-02 ミラービルド時は重複クロールを避けるためSitemap行を出力しない。
// 変更履歴: 2026-11-11 公開SEO点検により、実内容に合う検索向け情報へ更新。
// 変更履歴: 2026-11-11 公開ページの検索クロールとサイトマップの場所を明示。試作は検索対象から除外。
import type {APIRoute} from 'astro';
/** サイトマップとクロール許可を案内する。検索除外ページもクロール可能にし、HTMLのnoindexを読ませる。 */
export const GET: APIRoute = ({site}) => {
  const root = new URL(import.meta.env.BASE_URL, site ?? 'https://site-veil.com');
  const lines = ['User-agent: *', `Allow: ${root.pathname}`];
  if (import.meta.env.NOINDEX_MIRROR !== '1') {
    lines.push(`Sitemap: ${new URL('sitemap.xml', root).href}`);
  }
  return new Response(`${lines.join('\n')}\n`, {headers:{'Content-Type':'text/plain; charset=utf-8'}});
};
