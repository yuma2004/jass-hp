# Variant 01 — The Shifting Fulcrum / 成果の支点

- **ディレクトリ**：`variants/01-shifting-fulcrum/`
- **制作日**：2026-12-05
- **方向性**：Hallmark 2.0.0 Custom（`brand: 株式会社JASS (spec 2026-12-05)`）
- **構造軸**：`dark/grotesk-sans/chromatic-vermilion` · `posture: committed`

## コンセプト
広告費の先行投資リスクを排し、成果地点（Web申込・来店・本契約）を柔軟に組み替えて「広告費の約2倍の売上」を伴走設計する、**精密計器盤型のコーポレートサイト**。

## Hallmark Picks
- **Look**：Obsidian Charcoal（`oklch(15.5% 0.008 255)`）× Mineral Chalk 明帯（`oklch(96.5% 0.006 250)`）× Vermilion Signal（`oklch(67% 0.195 22)`）
- **Fonts**：`Zen Kaku Gothic New`（見出し） / `IBM Plex Sans JP`（本文） / `IBM Plex Mono`（数値専用）
- **Hero**：左右非対称グリッド。左に「広告費の2倍を、成果地点から。」、右にインタラクティブ **成果地点チューナー**。
- **Signature**：成果地点（Web申込 / 来店 / 本契約）と目標月間売上（100万 / 300万 / 500万円）を切り替えると、成果報酬目安・推奨連携・朱色の支点針が連動し、選択条件がページ最下部の相談フォームまで引き継がれる体験。
- **Sections**：Hero → 構造比較表（後払い設計） → 市場データ（SVG横棒グラフ＋統計台帳） → 事業領域タブスイッチ（4実務） → 伴走設計3段階 → 会社概要＆ご相談 → Ledger Mast Footer。

## 品質・検証結果
- `sloplint --genre modern-minimal --render`：**0 FAIL · 0 REFLEX · 0 WARN**（320〜1920px 全8幅）
- **GPT Hero Review**：`fix`（5件指摘 → 全5件解消）
- **GPT Finish Review**：`fix`（8件指摘 → 全8件解消）
  - フォームのJS無効時GET漏洩防止（`method="post"`＋未接続明示＋ボタン`disabled`）
  - 市場グラフの数値整合性確保＆320pxでの実効文字サイズ 12.8px 達成
  - 320pxタブ溢れ解消、試算器→相談フォーム連携、見出しのSwap Test全面改稿

## プレビュー画像
- [1440×900 ファーストビュー](preview/1440x900.png)
- [1440px フルページ](preview/1440-full.png)
- [375px モバイルフルページ](preview/375-full.png)
