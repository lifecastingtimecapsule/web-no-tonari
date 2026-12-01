// 変更履歴: 2026-12-02 静的 public/llms.txt を動的生成へ移行し、価格・全主要ページ・コラム一覧・llms-full.txt へのリンクを自動同期。
import type { APIRoute } from 'astro';
import { columns } from '../data/columns';
import { emergencyMaintenancePlans, formatPrice, pricingPlans, securityInvestigationPlans } from '../data/pricing';

export const GET: APIRoute = ({ site }) => {
  const root = new URL(import.meta.env.BASE_URL, site ?? 'https://site-veil.com');
  const fullUrl = (path: string) => new URL(path, root).href;
  const security = pricingPlans.find((plan) => plan.id === 'security')!;
  const maintenance = pricingPlans.find((plan) => plan.id === 'maintenance')!;
  const [detail, penetration] = securityInvestigationPlans;
  const phpUpdate = emergencyMaintenancePlans[0];

  const lines = [
    '# SITEVEIL',
    '',
    '> 中小企業・小さな会社向けのセキュリティ診断・検査・保守・漏えいチェック（日本全国対応）。運営: 株式会社ライフキャスティングジャパン（愛知県大府市／法人番号: 3180001172553）。',
    '',
    '## 詳細情報（全文インデックス）',
    `- AI向け全文要約・FAQ・サービス仕様・事例・コラム全文: ${fullUrl('llms-full.txt')}`,
    '',
    '## サービス（すべて税込・公開価格）',
    `- 無料チェック: サイトの安全チェック／メールアドレスの漏えいチェック（登録不要） — ${fullUrl('security/')}`,
    `- ${security.name}: ${formatPrice(security.amount)}（1回・紙の報告書を国内郵送） — ${fullUrl('pricing/#security')}`,
    `- ${detail.name}: ${formatPrice(detail.amount)}〜（1回） — ${fullUrl('pricing/#system-review')}`,
    `- ${penetration.name}: ${formatPrice(penetration.amount)}〜（1回・複製環境のみ） — ${fullUrl('pricing/#system-penetration')}`,
    `- ${maintenance.name}: 月額${formatPrice(maintenance.amount)} — ${fullUrl('pricing/#maintenance')}`,
    `- ${phpUpdate.name}: ${formatPrice(phpUpdate.amount)}〜（1回） — ${fullUrl('pricing/#php-update')}`,
    '',
    '## 主要ページ',
    `- ホーム（概要・改善事例・よくある質問・お問い合わせ）: ${fullUrl('')}`,
    `- 無料のサイト・メール安全チェック: ${fullUrl('security/')}`,
    `- サービス一覧: ${fullUrl('services/')}`,
    `- ご相談から報告までの流れ: ${fullUrl('services/security/')}`,
    `- 古いPHPのリスク解説: ${fullUrl('services/security/php/')}`,
    `- 検査・保守の料金表: ${fullUrl('pricing/')}`,
    `- サービス仕様（含むこと・含まないこと・30日削除・複製環境規定）: ${fullUrl('service-specification/')}`,
    `- 会社概要: ${fullUrl('company/')}`,
    `- 企業理念: ${fullUrl('philosophy/')}`,
    `- コラム一覧: ${fullUrl('columns/')}`,
    `- 利用規約: ${fullUrl('terms/')}`,
    `- プライバシーポリシー: ${fullUrl('privacy/')}`,
    '',
    '## 公開コラム',
    ...columns.map((article) => `- ${article.title}（${article.publishedAt.slice(0, 10)}）: ${fullUrl(`columns/${article.slug}/`)}`),
    '',
    '## 境界・注意事項',
    '- 検査は対象範囲・方法・費用を事前に書面で合意して実施します。',
    '- 侵入テストは書面承諾を得た本番から分離された複製環境だけで実施します。',
    '- 検査結果は安全性を完全に保証するものではなく、未確認項目を問題なしとは扱いません。',
    '- 有料検査の調査データは報告書発送後30日で削除します。',
    '- 無料チェックは公開情報のみを確認し、侵入や攻撃にあたる操作は行いません。',
    '- お問い合わせはサイト内のお問い合わせフォーム（' + fullUrl('#contact') + '）から受け付けています。',
  ];

  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
