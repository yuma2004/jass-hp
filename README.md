# 株式会社JASS HP 比較スタジオ

**株式会社JASS（JASS, inc.）** のコーポレートサイト案を複数制作し、比較・選定するためのプロジェクトです。  
各案の作り方・使用ツール・フレームワーク・デザイン方針は自由に試せる構成にしています。

---

## クイックプレビュー

T3 Code の **Preview Portal** スクリプトを実行するか、ターミナルで以下を起動すると、候補一覧ポータルから全案をブラウザで確認できます。

```bash
node scripts/serve.mjs
# → http://localhost:4173/
```

---

## 株式会社JASS リファレンス（全案共通）

- **[docs/jass-brand-and-facts.md](docs/jass-brand-and-facts.md)** — 会社概要、公式URL、4事業（JASSNET / JASS Palette / JASS Digital Marketing / 卸売・EC・コンサル）、公式掲載の市場データ、実測ブランドカラー（`#141416` / `#fd6262`）、未公開・捏造注意項目
- **[.hallmark/brand-spec.md](.hallmark/brand-spec.md)** — `https://www.jass-inc.com/` からの抽出ブランドカラー・書体メモ

---

## 制作済みバリエーション一覧

| # | ディレクトリ | コンセプト | 概要 |
| --- | --- | --- | --- |
| 01 | [`variants/01-shifting-fulcrum/`](variants/01-shifting-fulcrum/) | **The Shifting Fulcrum / 成果の支点** | 暗面オブシディアン × 明帯チャート × 朱色シグナル。成果地点チューナー（Web申込・来店・本契約）が相談フォームまで連動する構成（[詳細](variants/01-shifting-fulcrum/BRIEF.md)） |

---

## 新しい案の置き場所

新しい案は `variants/02-<slug>/` のようにフォルダを分けて追加し、必要に応じてルートの `index.html` とこの `README.md` にリンクを足すと比較しやすくなります。
