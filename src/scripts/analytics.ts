// 変更履歴: 2026-12-02 CSPで 'unsafe-inline' を使わずにGA4計測を有効化するため、初期化処理を外部モジュール化。
declare global {
  interface Window {
    dataLayer: unknown[];
  }
}

window.dataLayer = window.dataLayer || [];

function gtag(..._args: unknown[]): void {
  window.dataLayer.push(arguments);
}

gtag('js', new Date());
gtag('config', 'G-3E5ETKLEXV');

export {};
