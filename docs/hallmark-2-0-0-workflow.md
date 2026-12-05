# Hallmark 2.0.0 運用・新案制作ガイド

このプロジェクトで **株式会社JASSのHPバリエーション（Variant 02, 03, 04…）** を追加制作し、比較・選定するための実践ガイドです。

---

## 1. Hallmark 2.0.0 の基本思想

`Nutlope/hallmark` v2.0.0 は、AIが量産しがちなテンプレートUI（紫〜青グラデーション、オーロラ発光、均等3枚アイコンカード、眉見出し＋大文字トラッキング、架空数値）を排除し、**「人間が設計した（Made, Not Generated）」** ページを作るためのデザイン規律です。

### 絶対に破れない Floor（主要ルール）
1. **トークン徹底（Gate 48）**：色・`font-family` の直書きは `tokens.css` 以外すべて禁止（インラインSVGもCSSクラス経由でトークン参照）。
2. **安全なモーション（Gate 10a / 27 / 62）**：`transition: all` や `width`/`height`/`top`/`left` のアニメーション禁止。`transform` と `opacity` のみ。`prefers-reduced-motion: reduce` 対応と、JS無効時の全文可視を必須化。
3. **フォーカスリング即時表示（Gate 15 / 26a）**：`:focus-visible` に `transition` を掛けない（フェードイン禁止）。
4. **水平スクロールゼロ（Gate 34 / 50）**：`html, body { overflow-x: clip; }`、`100vw` 禁止、グリッドは `minmax(0, 1fr)`。
5. **眉見出し・大文字小文字トラッキング禁止（Gate 54 / 67）**：見出し上の装飾ラベル禁止、15px以下の大文字＋字間拡張禁止。
6. **架空実績禁止（Gate 46a）**：ユーザーや公式サイトにない数値・ロゴ・事例を一切作らない。
7. **偽のフォーム送信禁止（Gate 70）**：`data-endpoint=""` のまま「送信しました」を出さない。JS無効時にGETで個人情報がURLに漏れないよう `method="post"` かつ送信ボタン `disabled` にする。
8. **ファーストビュー収容＆画面語数予算（Gate 44b / 58）**：`1280×800` でH1・1文・主CTA・シグネチャ要点がスクロールなしで収まること。アクション前のテキストブロックは最大2つ。

---

## 2. 案01の制作で判明した日本語サイト特有の注意点

次のバリエーションを作るときに最初から組み込んでおくと、一発で `0 FAIL / 0 REFLEX` に到達できます。

| 罠・論点 | 対策 |
| --- | --- |
| **Gate 67（日本語文中の大文字略語）** | `JASSNET`, `ASP`, `LP`, `CPA`, `HOT PEPPER BEAUTY` などの英大文字略語を14pxの要素に置くと静的lintで `FAIL 67` になる。**16px（`--text-md`）以上にするか、`<abbr title="...">` で包む**こと。 |
| **Gate 40（暗色背景上の枠線コントラスト）** | 入力欄・タブ・セグメントの枠線は背景に対して **3:1以上** 必須。専用トークン `--color-border-control` を明度計算して定義する。 |
| **320pxでのSVGグラフ文字サイズ（Reflex 75）** | SVGの `viewBox` が広すぎると320px表示時に縮小され実効11pxを下回る。`viewBox` をコンパクト（例：`360×220`）に保ち、縮小後でも **11px以上（目安12.8px）** を確保する。 |
| **日本語の折り返し品質** | 日本語では `ch` が半角基準で狭くなりすぎるため、リード幅は `em`（例：`28em`）を使い、見出し・説明文に `word-break: auto-phrase` と `font-feature-settings: "palt"` を適用する。 |
| **Swap Test（見出しの固有性）** | 「広告費のリスクを変える」「4つの推進力」のような他社にも載る見出しはNG。「成果が出るまで払わない」「予約重複防止」「成果地点を書き換え続ける」などJASS固有の実務を主語にする。 |

---

## 3. 推奨ワークフロー（Gemini × Claude × GPT）

1. **構想・差別化設計（Gemini）**：
   - `docs/jass-brand-and-facts.md` と `.hallmark/log.json` を読み、既存バリエーションと **紙面明暗・書体分類・レイアウト構造・シグネチャ体験が被らない** 新方向性を定義する。
2. **Hero First 設計＆実装（Claude Opus 5.5）**：
   - `variants/<NN-slug>/` に `tokens.css` / `base.css` / `styles.css` / `index.html` / `js/main.js` を作成し、まず **ナビ＋Heroのみ** を仕上げる。
3. **Hero 検証＆レビュー（sloplint + GPT-6.2 Sol）**：
   - `sloplint.mjs variants/<NN-slug>/index.html --genre <genre> --render --stage hero` を実行し、生成された4枚のスクショをフレッシュコンテキストのGPTへ渡してレビュー＆修正。
4. **全セクション実装（Claude Opus 5.5）**：
   - Hero確定後、残りのセクション＋フッター＋インタラクションを実装。
5. **フルページ検証＆Finish Review（sloplint + GPT-6.2 Sol）**：
   - `sloplint.mjs variants/<NN-slug>/index.html --genre <genre> --render` を実行し、全5枚のスクショと実ブラウザ挙動をGPTが精査→修正→**0 FAIL / 0 REFLEX / 0 WARN** を確認。
6. **ポータル登録＆ログ記録**：
   - `.hallmark/log.json` に新案を記録し、`variants/<NN-slug>/BRIEF.md` と `preview/` スクショを保存、ルートの `index.html` と `README.md` に追加する。

---

## 4. 次期バリエーションの方向性アイデア（案01と被らない軸）

案01（`01-shifting-fulcrum`）は **「暗面オブシディアン × サンセリフ × 試算計器盤（`dark/grotesk-sans/chromatic-vermilion`）」** です。次案は以下の軸で振ると比較検討の幅が一気に広がります。

- **案02候補：Editorial Light / 恵比寿ブロードシート型**
  - 軸：`light/roman-serif/chromatic-vermilion`（明るい冷白・鉱物紙面 × 明朝ディスプレイ `Shippori Mincho B1` / `Zen Old Mincho` × 朱色ルール）
  - 体験：経営者向けの「成果報酬契約・目論見書」スタイル。冒頭に巨大な対比ステートメントとインタラクティブな「成果地点変更タイムライン（導入1ヶ月目Web申込→3ヶ月目来店→6ヶ月目本契約）」を配置。
- **案03候補：High-Contrast Split / 建築ポスター＆カタログ型**
  - 軸：`light/display-condensed/chromatic-vermilion`（純粋な白黒二色＋朱色ワンポイントの強いタイポグラフィ構成）
  - 体験：業種別（店舗・サロン / EC・D2C / B2B高単価）に切り替えられる「成果地点プリセット・カタログ」を主役にし、HOT PEPPER BEAUTY予約連携やJASS Paletteの組み合わせを業種目線で即理解させる構成。
- **案04候補：Interactive Architecture / 収益フロー図解型**
  - 軸：`mid/geometric-sans/chromatic-vermilion`（ウォームスレート〜コンクリート中明度紙面）
  - 体験：「広告主 → JASSNET / JASS Palette / LP・予約連携 → エンド顧客」の資金と成果の流れをインタラクティブ図解（クリックで各ノードの役割と支払いタイミングが切り替わる）で魅せる構成。
