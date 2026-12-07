# 株式会社JASS コーポレートサイト案 09 — Swiss Kinetic Editorial (Locomotive-Inspired)

## 1. コンセプト
モントリオールのデジタル・クリエイティブエージェンシー **Locomotive (`https://locomotive.ca/en`)** の実測デザイン言語（`100svh` ダークヒーロー × 潔いハイコントラスト白地 × `2px` ソリッド水平罫線の巨大セリフ行リスト × 12カラム・Col-7軸の非対称スイスグリッド × 角丸 `0px`）を構造の骨格とし、**株式会社JASS（`JASS, inc.`）** の公式事実・4事業・実測ブランドカラー（`#141416` オブシディアン × `#fd6262` 朱色シグナル）へ完全に昇華させたコーポレートサイト。

Locomotive の象徴的なエレクトリックアクセント（`#312DFB`）の役割を JASS の実測シグナルカラー **`#fd6262`** に置き換え、JASS 現行サイトにもともと宣言されている **`Cormorant Garamond`**（＋日本語 **`Shippori Mincho`**）と **`Inter` / `Noto Sans JP`** の2書体対比で「デジタルの機動力と成果への誠実さ」を体現する。

## 2. 参照資料（必読）
- 事実・数値・公式URL・禁止事項のマスター：[docs/jass-brand-and-facts.md](../docs/jass-brand-and-facts.md)
- デザインシステム完全仕様：[9/DESIGN.md](./DESIGN.md)

## 3. ページ構成（全7セクション）

1. **Fixed Minimal Header（60px / 12カラム）**
   - Col 1–2: `JASS, inc.`（ワードマーク。勝手なシンボルロゴの創作は禁止）
   - Col 3: スクロール進捗連動の極小キネティック・インジケーター（`#fd6262` ドット＋進捗率）
   - Col 7–10: コンマ区切りインラインナビ `Services, Model, Market, Company`
   - Col 11–12: `Contact`（右揃え）＋モバイル／フルスクリーンメニュー起動ボタン（開くと `#fd6262` 全面テイクオーバー）
   - ヒーロー通過後に白地＋黒文字へクリーンに極性反転。

2. **Section 01 — Full-Bleed Obsidian Hero (`100svh`, `#141416`)**
   - 背景：軽量な Vanilla HTML5 Canvas による繊細なキネティック・グリッド／成果分岐ラインのミニマル演出（ポインター・スクロールに穏やかに応答、`prefers-reduced-motion` 対応）。
   - 左下（Col 1–10）：巨大な Display Serif 見出し
     - 英語タグライン：`Your Sales Growth Partner.`
     - 日本語メインメッセージ：`広告費の約2倍の売上へ、成果地点から伴走する。`
   - 右下メタ情報：設立 `EST. 2024` / `Tokyo · Osaka` / スクロール誘導 `Scroll ↓`
   - ファーストビュー内に「JASSNET（成果報酬型ASP）」「無料相談」への迷わない導線を控えめかつ明快に配置。

3. **Section 02 — Manifesto & Signature Statement（白地 `#fafafc`）**
   - 右上（Col 11–12）：`©2024–2026` / `JASS, inc.`
   - 中央タワー（Col 5–8）：縦に抜けるミニマルなデータ・モニュメント（`1 -> 2x` 成果報酬の約束・`広告費の約2倍のリターンへ`）と、成長企業のジレンマ（「売上を上げたいが広告費が足りない」「売上は伸びているが広告費が足りない」）への明快な回答。
   - 続く全幅リード・ステートメント：JASSの事業哲学を大きなタイポグラフィで提示。

4. **Section 03 — Services / 4つの事業領域（Locomotive流 2px水平罫線 巨大セリフ行リスト）**
   - セクションラベル：`Services (04)`
   - `border-top: 2px solid #141416` で区切られた4つの巨大 Display Serif インタラクティブ行：
     1. `01` **JASSNET** — ASP事業（成果報酬型アフィリエイトプラットフォーム / `https://asp.jass-inc.com/` への外部導線付き）
     2. `02` **JASS Palette** — インフルエンサー事業（ASP連動の固定報酬型集客・第三者視点訴求）
     3. `03` **JASS Digital Marketing** — 格安LP制作・タグ実装・予約システム開発（HOT PEPPER BEAUTY連携による予約重複防止対応）
     4. `04` **Commerce & Advisory** — 商品卸売・EC販売（家庭用換気扇フィルター、界面活性剤不使用の経血用洗剤）／顧問・コンサル・人材マッチング
   - デスクトップホバーでダーク反転＋ポインター連動プレビュー、クリック／Enterでその場に12カラム詳細ドロワーが滑らかに展開（初期状態で1件目を開いておくか、または全行が明確に開閉可能であることが分かる `＋ / －` インジケーターを付与）。

5. **Section 04 — Performance Model / 成果報酬型広告の仕組みと4つのメリット（非対称スイスグリッド Col 3–6 × Col 7–12）**
   - 左側（Col 3–6）：ゼロ角丸・`2px` 罫線フレームの**インタラクティブ成果地点セレクター**（`Web申込` / `来店` / `本契約` を切り替えると、先行投資型 vs JASSNET成果報酬型の違いと「取り組みながら成果地点・広告費を柔軟に調整し約2倍のリターンを目指す」仕組みが視覚的に変化）。
   - 右側（Col 7–12）：成果報酬型広告の4つのメリット（リターン明確化 / 集客チャネル拡大 / 支払い条件の柔軟変更 / 第三者視点での訴求・SNS口コミ影響 **55%**）と、期待できる5つの効果（売上拡大・販路拡大・認知拡大・ブランディング・CPA改善）を端正なリストで提示。下部には `2px` 罫線の矢印アクションバー（`JASSNET ログイン ↗` / `成果地点の相談をする →`）。

6. **Section 05 — Market Proof `(05)`（Locomotive `Extras (13)` スタイルのインデックス・データ展示）**
   - 見出し両端揃え：`Market Proof`（左） / `(05)`（右）
   - `2px` 罫線の下に2つのブロック（Col 1–5 見出し / Col 7–12 インデックス行）：
     - **Market Scale（市場成長）**：
       - 2023年 国内アフィリエイト市場規模：**4,116億円**（前年比 ▲7.3% も正確に併記）
       - 2026年 予測市場規模：**5,639億円**
       - 2023〜2026年 年平均成長率（CAGR）：**10.0%**（※4,116億→5,639億の単純計算値とは独立した出典記載予測値として注記を明記）
       - 法規制背景：消費者庁ガイドライン強化、ステマ規制法、景品表示法、薬機法の整備による市場健全化
     - **Ecosystem Reach（市場エコシステム）**：
       - 購入・契約時のSNS口コミ影響割合：**55%**
       - ASP全体登録サイト数：**200万サイト**
       - 全体のアフィリエイター数：**500万人**
       - 平均収益：**5万円** / 上位1%月収：**100万円**
     - 視覚的な理解を助けるミニマルな SVG バー比較チャート（`4,116億円` vs `5,639億円`）を Col 1–5 側に美しく配置。

7. **Section 06 — Company & Contact（会社概要・お問い合わせ）**
   - **Company Profile（Col 1–5 見出し / Col 7–12 2カラム定義リスト）**：社名、代表取締役（志野 勝登）、設立（2024年6月）、資本金（500万円）、法人番号（3011001162825）、東京本社、大阪支社、電話、メール。
   - **Client Logos / Cases の誠実な扱い**：未公開の架空ロゴ・架空導入社数は**一切作らない**（必要なら公式通り `Partners & Cases — Coming soon...` として誠実に表記するか、無理に枠を作らない）。
   - **Contact Form（誠実設計）**：相談種別（広告主様 / メディア・アフィリエイター様 / LP・システム開発 / その他）、会社名・お名前・メールアドレス・相談内容を入力すると、**メーラー起動（`mailto:contact@jass-inc.com` 件名・本文自動生成）** または **文面コピー** できる実用的なドラフトビルダーとして実装。「送信しました」等の虚偽完了表示は厳禁。

8. **Footer — Massive Swiss Typographic Coordinates**
   - 12カラムグリッドのメニュー（Navigation / JASSNET & Official Links / Legal：プライバシーポリシー・広告主利用規約・メディア利用規約・ブログの公式URLへ正確に接続）。
   - 下部に Locomotive 象徴の超大型タイポグラフィで拠点座標（Tokyo Ebisu / Osaka Enokojima / `050-1721-5801` / `contact@jass-inc.com`）と `©2024–2026 JASS, inc.` を配置。

## 4. 実装・技術要件
- 成果物ディレクトリ：`9/` 配下（`9/index.html`, `9/css/style.css`, `9/js/main.js` — ビルド不要で `python -m http.server` でそのまま開ける静的構成）
- 外部依存最小限（Google Fonts のみ。JS/CSSフレームワーク不要のクリーンな Vanilla 実装）
- アクセシビリティ（キーボード操作、ARIA属性、`prefers-reduced-motion`、コントラスト比 WCAG AA）とレスポンシブ（390px〜1440px+、横スクロール禁止）を完全担保。
- ブラウザ実測確認（ローカルサーバーで開いてコンソールエラー0・崩れなしを確認）。


---

## 5. v2 拡張仕様 — 3Dアニメーション・空間奥行き・横スライド（Spatial Swiss Kinetic）

ベースライン（`git tag: v9-locomotive-baseline`）のスイス・キネティック美学（12カラム Col-7縦軸・角丸 `0px`・`2px` 罫線・`#141416` / `#fafafc` / `#fd6262`・Codex生成ビジュアル5点・公式事実厳守）を維持したまま、以下の4つの先進的な空間演出を統合する。

### 5.1 3D Perspective Depth Hero（3D空間カメラ＆3D透視投影Canvas）
- `.hero` を真の3Dステージ（`perspective: 1400px` / `transform-style: preserve-3d`）として多層化：
  - 奥レイヤー：`assets/hero-atmosphere.png`（建築空間背景）
  - 中間レイヤー：**3D透視投影（Perspective 3D Projection）版 `.hero__canvas`**（3D空間の建築ワイヤーフレーム格子＋奥から手前へ空間カーブを描く朱色の成果分岐3Dリボン＆ノード `Web申込 / 来店 / 本契約 / ≈ 2× RETURN`）
  - 手前レイヤー：巨大 Display 見出しと CTA レール
- デスクトップ（`pointer: fine`）ではポインター移動に対してカメラが繊細に3Dパン＆チルト（過度な酔いを防ぐ ±2.5〜3.5deg の抑制設計）、スクロールで奥行き方向（Z軸）へ緩やかに抜ける深度パララックスを付与。

### 5.2 Services (04) — 縦スクロール連動「横スライド・3Dギャラリー」
- **デスクトップ（`>= 1024px`・`prefers-reduced-motion: no-preference`）**：
  - Chapter 03 を高さのあるスクロールトラック（例 `height: 360svh`）＋内部の `position: sticky; top: 0; height: 100svh` ステージとして構成し、**縦スクロールに連動して4つの事業パネル（`01 JASSNET` / `02 JASS Palette` / `03 JASS Digital Marketing` / `04 Commerce & Advisory`）が横方向へ滑らかにスライド**する。
  - 各パネルは Codex 生成の4点の建築アートビジュアル（4:3、2px黒枠）と事業詳細・導線を1画面に美しく統合。
  - スライドが画面の右から進入→中央フォーカス→左へ退出する進行度に応じて、**3D遠近傾斜（`rotateY`）・スケール・Z奥行き・内部写真の逆方向視差パララックス**が滑らかに連動する。
  - ステージ上部に 4事業クイックジャンプナビ（クリックで該当スクロール位置へ滑らかに移動）＋横進行プログレスバー＋キーボード操作（`←` / `→` / Tab）を完備。
- **モバイル／タブレット（`< 1024px`）および `prefers-reduced-motion: reduce`**：
  - 無理な縦スクロールジャックを行わず、ネイティブにスワイプ・操作できる **横スライドカルーセル（`overflow-x: auto; scroll-snap-type: x mandatory`）**＋「前へ / 次へ」ボタン＋現在スライドインジケーターに自動切り替え。
  - 対応ブラウザでは `@supports ((animation-timeline: view()) and (animation-range: entry))` による `animation-timeline: view(inline)` 3Dスライド連動アニメーションを適用（非対応時は滑らかなフォールバック）。

### 5.3 Manifesto & Performance Model — 多層深度パララックス＆3D成果ゲート
- **Chapter 02 (Manifesto)**：背景の巨大な構造タイポグラフィ（`1 : 2×`）と前景の `1 → 2×` モニュメントがスクロールで異なる速度で交差する多層深度パララックス（CSS Scroll-Driven Animations `@supports ((animation-timeline: view()) and (animation-range: entry))` 優先＋非対応ブラウザ向け軽量 JS フォールバック）。
- **Chapter 04 (Performance Model)**：成果地点セレクター（`Web申込` / `来店` / `本契約`）に **3Dパースペクティブ表現** を組み込み、成果地点を切り替えると3D空間上の朱色ゲートフレームとレイヤーが立体的にスライド遷移し、ポインターホバーで繊細な3Dチルトが応答する。

### 5.4 Market Proof (05) — スクロール連動・逆方向横スライド帯＆3Dリビール
- Chapter 05 の導入に、縦スクロール量にのみ連動して上下2段が逆方向へ横スライドする **キネティック・データ・リボン**（公式事実の数値のみ：`4,116億円 (2023)` / `5,639億円 (2026 Forecast)` / `SNS口コミ 55%` / `200万サイト` / `500万人`）を配置（自動再生ループしないため WCAG 2.2.2 準拠）。
- 棒グラフおよびデータブロックに、画面進入時の控えめな3D起き上がり（`perspective` + `rotateX`）リビールを適用。

### 5.5 モダンWeb・パフォーマンス・アクセシビリティ基準（Modern Web Guidance 準拠）
- アニメーションは Compositor スレッドで完結する `transform` / `opacity` / `clip-path` のみを使用。
- CSS Scroll-Driven Animations を使う箇所は必ず `@supports ((animation-timeline: view()) and (animation-range: entry))` で判定し、`animation-timeline` / `animation-range` は `animation` ショートハンドの後に宣言する（`scroll-timeline-polyfill` は不使用）。
- `@media (prefers-reduced-motion: reduce)` ではすべての3D傾斜・パララックス・横スライドジャックを解除し、全コンテンツが即座に閲覧・操作できる静的＆スナップ状態にする。
- ページ全体の横スクロール（`document.documentElement.scrollWidth > window.innerWidth`）は引き続き **0px（厳禁）**。
