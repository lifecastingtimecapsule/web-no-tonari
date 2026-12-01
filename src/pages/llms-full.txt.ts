// 変更履歴: 2026-12-02 サービス詳細・境界仕様・匿名改善事例・FAQ 11問・全国対応表記・出典URLを自動集約するよう拡充。
// 変更履歴: 2026-11-26 AI検索向けに llms-full.txt を追加（公開コラム全文を1ファイルに集約）。
import type { APIRoute } from 'astro';
import { columns } from '../data/columns';
import { homeFaqs } from '../data/faq';
import { emergencyMaintenancePlans, formatPrice, pricingPlans, securityInvestigationPlans } from '../data/pricing';
import { securityCaseImprovements, securityCaseNote } from '../data/security-case';
import { cloneTestBoundary, serviceModes, updateBoundary } from '../data/security-service-policy';

export const GET: APIRoute = ({ site }) => {
  const root = new URL(import.meta.env.BASE_URL, site ?? 'https://site-veil.com');
  const fullUrl = (path: string) => new URL(path, root).href;
  const security = pricingPlans.find((plan) => plan.id === 'security')!;
  const maintenance = pricingPlans.find((plan) => plan.id === 'maintenance')!;
  const emailCheck = pricingPlans.find((plan) => plan.id === 'email-breach-check')!;
  const [detail, penetration] = securityInvestigationPlans;
  const phpUpdate = emergencyMaintenancePlans[0];

  const lines: string[] = [
    '# SITEVEIL — 中小企業・小さな会社のセキュリティ診断・検査・保守（全文情報）',
    '',
    '> 中小企業・小さな会社向けに、セキュリティ診断・検査・保守・漏えいチェックを提供するSITEVEILの公開情報全文です（対応エリア: 日本全国／拠点: 愛知県大府市）。',
    '',
    '## 運営者情報',
    '- サービス名: SITEVEIL',
    '- 運営会社: 株式会社ライフキャスティングジャパン',
    '- 所在地: 愛知県大府市',
    '- 資本金: 100万円',
    '- 法人番号: 3180001172553',
    '- 対応エリア: 日本全国（オンライン確認・報告書は国内郵送）',
    `- 公式サイト: ${fullUrl('')}`,
    `- 要約インデックス（llms.txt）: ${fullUrl('llms.txt')}`,
    `- 会社概要: ${fullUrl('company/')}`,
    `- お問い合わせフォーム: ${fullUrl('#contact')}`,
    '',
    '## サービスと公開料金（すべて税込）',
    '',
    '### 無料のサイト・メール安全チェック（登録不要）',
    `- URL: ${fullUrl('security/')}`,
    '- サイトの安全チェック: 公開情報のみで通信の暗号化、ブラウザ保護設定、なりすましメール対策（SPF/DMARC）、公開ファイル、WordPress状態、ドメインの漏えい履歴を確認。攻撃や侵入は行いません。',
    `- メールアドレスの漏えいチェック: ${emailCheck.summary}（パスワード不要・結果非保存。郵送報告書 ${formatPrice(emailCheck.amount)} は準備中）。`,
    '',
    `### ${security.name}（${formatPrice(security.amount)}／${security.unit}）`,
    `- URL: ${fullUrl('pricing/#security')}`,
    `- 概要: ${security.lead}`,
    `- 含む内容: ${security.included.join('／')}`,
    `- 対象外・注意: ${security.excluded}`,
    '',
    `### ${detail.name}（${formatPrice(detail.amount)}〜／1回）`,
    `- URL: ${fullUrl('pricing/#system-review')}`,
    `- 概要: ${detail.summary}（目安: ${detail.scope}）`,
    `- 含む内容: ${detail.included.join('／')}`,
    `- 対象外・注意: ${detail.excluded}`,
    '',
    `### ${penetration.name}（${formatPrice(penetration.amount)}〜／1回）`,
    `- URL: ${fullUrl('pricing/#system-penetration')}`,
    `- 概要: ${penetration.summary}（目安: ${penetration.scope}）`,
    `- 含む内容: ${penetration.included.join('／')}`,
    `- 対象外・注意: ${penetration.excluded}`,
    '',
    `### ${maintenance.name}（月額${formatPrice(maintenance.amount)}）`,
    `- URL: ${fullUrl('pricing/#maintenance')}`,
    `- 概要: ${maintenance.lead}`,
    `- 含む内容: ${maintenance.included.join('／')}`,
    `- 対象外・注意: ${maintenance.excluded}`,
    '',
    `### ${phpUpdate.name}（${formatPrice(phpUpdate.amount)}〜／${phpUpdate.unit}）`,
    `- URL: ${fullUrl('pricing/#php-update')}`,
    `- 概要: ${phpUpdate.summary}（目安: ${phpUpdate.scope}）`,
    `- 含む内容: ${phpUpdate.included.join('／')}`,
    `- 対象外・注意: ${phpUpdate.excluded}`,
    '',
    '## サービス仕様・作業の境界',
    `- 詳細ページ: ${fullUrl('service-specification/')}`,
    ...serviceModes.map(
      (mode) =>
        `- ${mode.publicName}: ${mode.timing} 含むこと=${mode.included.join('／')}。含まないこと=${mode.excluded.join('／')}。`,
    ),
    `- 更新情報の通知と更新作業: 定期確認に含む=${updateBoundary.included.join('／')}。別契約=${updateBoundary.separateWork.join('／')}。${updateBoundary.note}`,
    `- 複製環境での侵入テスト: ${cloneTestBoundary.environment} 本番環境で禁止=${cloneTestBoundary.productionProhibited.join('／')}。`,
    '- 報告書とデータ保管: 確認方法・根拠・優先順位・未確認範囲を明記し、有料検査の調査データは報告書発送後30日で削除します。',
    '',
    '## 予約・決済システムの匿名改善事例',
    ...securityCaseImprovements.map(([title, checked, changed]) => `- ${title}: 【調べたこと】${checked} 【改善したこと】${changed}`),
    `- 注記: ${securityCaseNote}`,
    '',
    '## よくある質問（FAQ）',
    ...homeFaqs.flatMap(([question, answer, id]) => ['', `### Q. ${question}`, `A. ${answer}`, `- URL: ${fullUrl(`#${id}`)}`]),
    '',
    '## 公開コラム全文',
  ];

  for (const article of columns) {
    lines.push('');
    lines.push(`### ${article.title}`);
    lines.push(`- URL: ${fullUrl(`columns/${article.slug}/`)}`);
    lines.push(`- 公開日: ${article.publishedAt.slice(0, 10)}`);
    lines.push(`- 更新日: ${article.updatedAt.slice(0, 10)}`);
    if (article.sources.length > 0) {
      lines.push(`- 出典: ${article.sources.map((source) => `${source.title} (${source.url})`).join(' / ')}`);
    }
    lines.push('');
    lines.push(article.summary);
    lines.push('');
    lines.push(article.body);
  }

  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
