# 株式会社JASS HP

**株式会社JASS（JASS, inc.）** のコーポレートサイトです。

## ディレクトリ構成

```text
jass-hp/
├── index.html                  # トップページ（Spatial Ad-Network 3D FV + Services横スライド + 粒子ファネル）
├── css/
│   └── style.css               # 統合スタイルシート（死蔵CSS削除済み）
├── js/
│   ├── main.js                 # UIインタラクション（メニュー・横スライド・粒子ファネル・フォーム）
│   ├── hero-network.js         # Three.js r187 3Dアドネットワーク球体＆朱色アーク
│   └── vendor/
│       ├── three.module.js     # Three.js r187（ローカル同梱・外部CDN不要）
│       └── three.core.js
├── docs/
│   ├── jass-brand-and-facts.md # 会社概要・4事業・公式URL・市場データ・ブランド実色
│   ├── BRIEF.md                # 構成仕様
│   └── DESIGN.md               # デザインシステム仕様
└── preview/
    ├── desktop-1440.png        # 1440×900 プレビュー
    └── mobile-390.png          # 390×844 プレビュー
```

## ローカル確認

Three.js（ES Modules）を使用しているため、ローカルサーバー経由で開いてください：

```bash
python -m http.server 4173 --bind 127.0.0.1
# → http://127.0.0.1:4173/
```
