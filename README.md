# 株式会社JASS HP 制作・比較スタジオ

**株式会社JASS（JASS, inc.）** のコーポレートサイトを **Hallmark 2.0.0** と **Gemini × Claude × GPT** の分業体制で複数案制作し、比較・選定するためのプロジェクトです。

---

## クイックプレビュー

プロジェクトの **Preview Portal** スクリプトを実行するか、ターミナルで以下を起動すると、候補一覧ポータルから全バリエーションをブラウザで確認できます。

```bash
node scripts/serve.mjs
# → http://localhost:4173/
```

---

## 調査・運用リファレンス（全案共通）

新しいバリエーションを作るときは、まず以下の2つを参照してください。

- **[docs/jass-brand-and-facts.md](docs/jass-brand-and-facts.md)** — 株式会社JASSの公式情報・4事業・実数データ・実測カラー（`#141416` / `#fd6262`）・捏造禁止事項
- **[docs/hallmark-2-0-0-workflow.md](docs/hallmark-2-0-0-workflow.md)** — Hallmark 2.0.0 のルール、日本語制作時の注意点、Gemini × Claude × GPT 分業手順、次案の方向性アイデア
- **[.hallmark/brand-spec.md](.hallmark/brand-spec.md)** / **[.hallmark/log.json](.hallmark/log.json)** — Hallmark 2.0.0 正式ブランド仕様書・構造ローテーションログ

---

## 制作済みバリエーション一覧

| # | ディレクトリ | コンセプト | 軸（Paper / Display / Accent） | シグネチャ体験 | 検証ステータス |
| --- | --- | --- | --- | --- | --- |
| 01 | [`variants/01-shifting-fulcrum/`](variants/01-shifting-fulcrum/) | **The Shifting Fulcrum / 成果の支点**（暗面×明帯の建築的計器盤） | `dark / grotesk-sans / chromatic-vermilion` | 成果地点チューナー（Web申込・来店・本契約×売上レンジ試算→相談フォーム連動） | `0 FAIL / 0 REFLEX / 0 WARN`・GPTレビュー2段階完了（[詳細](variants/01-shifting-fulcrum/BRIEF.md)） |

---

## 新しいバリエーション（案02・案03…）を追加するときのプロンプト例

このプロジェクト内で新しいスレッドを開き、次のように依頼すると、調査済みデータと `.hallmark/log.json` を活かして既存案と被らない新バリエーションを作成できます。

> `docs/jass-brand-and-facts.md` と `docs/hallmark-2-0-0-workflow.md` と `.hallmark/log.json` を読んだうえで、Hallmark 2.0.0 を使って株式会社JASSの新しいHP案を `variants/02-<slug>/` に作ってください。既存案とは明暗・書体・構造・シグネチャ体験を大きく変えて、Geminiが構想、Claudeがデザインと実装、GPTが詳細レビューの分業で進めてください。完成したらルート `index.html` と `README.md` と `.hallmark/log.json` にも追加してください。
