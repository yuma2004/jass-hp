# 株式会社JASS HP

**株式会社JASS（JASS, inc.）** のコーポレートサイト案を管理しています。

---

## ディレクトリ構成

| パス | 内容 |
| --- | --- |
| [`9/index.html`](9/index.html) | **現行ベース（v6: Concrete Performance Agency）** — 3D成果フローFV（MEDIA & SNS → Web申込 → 来店 → 本契約）× Services 4事業の具体UIモック × Manifesto運用見直し図 × Canvas 2D粒子ファネル（[詳細](9/BRIEF.md) / [デザイン仕様](9/DESIGN.md)） |
| [`9/fv-a.html`](9/fv-a.html) | **FV案A（Kinetic Editorial Campaign Stage）** — 漆黒 × 超大型見出し × 比率の異なる立体クリエイティブ・メディア枠＋4領域切替 |
| [`9/fv-b.html`](9/fv-b.html) | **FV案B（Spatial Ad-Network 3D）** — 漆黒 × Three.js 発光アドネットワーク3D球体＆朱色アーク＋3モード変形 |
| [`9/fv-c.html`](9/fv-c.html) | **FV案C（Light Prism Billboard 3D）** — 白地 × 巨大明朝見出し × Three.js 3D回転ルーバー・ビルボード |
| [`docs/jass-brand-and-facts.md`](docs/jass-brand-and-facts.md) | 会社概要、公式URL、4事業、公式掲載の市場データ、実測ブランドカラー（`#141416` / `#fd6262`）、捏造禁止事項 |

---

## ローカル確認

Three.js（ES Modules）を使用しているため、ローカルサーバー経由で開いてください：

```bash
python -m http.server 4173 --bind 127.0.0.1
# → http://127.0.0.1:4173/9/          （現行v6）
# → http://127.0.0.1:4173/9/fv-a.html （FV案A）
# → http://127.0.0.1:4173/9/fv-b.html （FV案B）
# → http://127.0.0.1:4173/9/fv-c.html （FV案C）
```
