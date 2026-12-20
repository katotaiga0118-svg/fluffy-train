# じっしつ計算室

無料Webツール集の静的サイトです。HTML / CSS / JavaScriptのみで動作し、計算はブラウザ内で完結します。

## ページ

- `index.html`：トップ
- `tools/flea-market-profit.html`：フリマ利益・出品価格逆算
- `tools/effective-hourly-rate.html`：副業・フリーランス実効時給／見積逆算
- `tools/fixed-cost-savings.html`：固定費見直し・年間削減額
- `tools/electricity-payback.html`：家電の電気代・買い替え回収期間
- `tools/effective-price.html`：割引・ポイント・送料込み実質価格比較
- `about.html`：運営情報
- `privacy.html`：プライバシーポリシー
- `terms.html`：利用規約・免責事項

## 公開前チェック

1. 独自ドメインを決定する。
2. `sitemap.xml` の `https://example.com` を実際のURLへ置き換える。
3. `robots.txt` のSitemap行を実際のURLへ置き換えて有効化する。
4. 必要に応じて各ページへcanonical URLを追加する。
5. Google Analyticsを使う場合は `assets/config.js` に測定IDを設定し、プライバシーポリシーを更新する。
6. AdSense承認後は `assets/config.js` にクライアントIDを設定し、`ads.txt` を発行された行へ置き換え、プライバシーポリシーを更新する。
7. アフィリエイトリンクを置く場合は、PR表記と `rel="sponsored nofollow"` を付ける。
8. Cloudflare Pagesへデプロイし、全ページの表示、計算、スマホ表示を確認する。
9. Search Consoleへサイトマップを送信する。

## ローカル確認

```bash
python3 -m http.server 8000 --directory .
```

ブラウザで `http://localhost:8000/` を開きます。

## 注意

- 入力データはサーバーへ送信されません。
- 共有URLには入力数値が含まれます。
- 手数料、税制、料金は変更されるため、公式情報を確認して更新してください。
- 広告の自己クリック、誤クリック誘導、不正トラフィックは禁止です。
