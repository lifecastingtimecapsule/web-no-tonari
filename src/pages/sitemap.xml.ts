// 変更履歴: 2026-11-15 公開したプライバシーポリシーを追加。
// 変更履歴: 2026-11-14 非公開へ切り替えた電話受付ページを除外。
// 変更履歴: 2026-11-13 受付会話サンプル集の正規URLを追加。
// 変更履歴: 2026-11-13 AI電話受付の公開案内を追加。
// 変更履歴: 2026-11-11 問い合わせ中心の営業導線に合わせ、検索除外する補足教材をサイトマップから外す。
// 変更履歴: 2026-11-11 教材を補足3ページへ分離し、公開URLを追加。
// 変更履歴: 2026-11-11 公開した無料メール照会ページを追加。
// 変更履歴: 2026-11-11 公開ページをクロールへ案内するサイトマップを追加。試作・404・フォームAPIは除外。
// 変更履歴: 2026-11-11 公開確定したコラムだけをサイトマップに追加。
// 変更履歴: 2026-11-15 公開したサービス仕様をサイトマップへ追加。
// 変更履歴: 2026-11-15 公開した利用規約をサイトマップへ追加。
import {columns} from '../data/columns';
import type {APIRoute} from 'astro';
import {servicePages} from '../data/services';
/** 公開サービスと案内ページだけを正規URLで列挙する。更新日が確定しているコラムにはlastmodを付与する。 */
export const GET: APIRoute = ({site}) => {
  const root = new URL(import.meta.env.BASE_URL, site ?? 'https://site-veil.com');
  const columnEntries = columns.map(article => `<url><loc>${new URL(`columns/${article.slug}/`, root).href}</loc><lastmod>${article.updatedAt.slice(0, 10)}</lastmod></url>`);
  const staticPaths = ['columns/', '', 'services/', ...servicePages.map(service => `services/${service.slug}/`), 'services/security/php/', 'pricing/', 'service-specification/', 'terms/', 'privacy/', 'company/', 'philosophy/', 'security/'];
  const staticEntries = staticPaths.map(path => `<url><loc>${new URL(path, root).href}</loc></url>`);
  const entries = [...columnEntries, ...staticEntries].join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`, {headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
