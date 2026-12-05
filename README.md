# Nexis-Search-Service
# Nexis Search Service

[日本語](#日本語-japanese) | [English](#english)

---

## 日本語 (Japanese)

### 概要
**Nexis Search Service** は、ブラウザ上で軽快に動作するクライアントサイドWeb検索インターフェース＆検索システムです。  
複数の公開情報ソースを横断してクエリを解析・取得し、独自のスコアリングと整理されたUI（カテゴリタブ・関連検索・ダークモード対応）によって直感的な検索体験を提供します。

### 主な特徴
* **高速なクライアントサイド検索:** ブラウザから直接複数の情報ソースへアクセスし、検索結果をリアルタイムに整形・表示します。
* **整理された検索UI:** 検索バー、カテゴリ切り替えタブ、関連キーワード候補（「他の人はこちらも検索」）、ダークモード切り替えなどを備えたモバイル最適化デザインです。
* **モジュール設計:** ヘッダー、検索バー、検索エンジン本体、検索結果表示、フッターが役割ごとにファイル分割されており、拡張や機能追加（AI要約モード等）に対応しやすい構成です。

### 使い方
1. **キーワードを入力して検索する:**  
   画面上部の検索バーに調べたい言葉や質問を入力し、検索を実行します。
2. **カテゴリタブで表示を切り替える:**  
   検索バー下のタブから、表示したいカテゴリを切り替えることができます。
3. **関連キーワードから深掘りする:**  
   検索結果の下部に表示される関連検索リストをタップすると、そのキーワードで再検索を行えます。
4. **表示設定（ダークモード等）の切り替え:**  
   画面下部のフッターメニューから、ダークモードのオン／オフ切り替えや規約・ヘルプの確認ができます。

### 推奨動作環境
* **対応ブラウザ:** 最新版の Safari、Chrome、Edge、Firefox 等のモダンブラウザ（JavaScript有効、HTTPS環境推奨）。
* **対応端末:** スマートフォン（iPhone等）、タブレット（iPad等）、PC。

### 開発状況・AI利用表記
* **開発段階について:**  
  本プロジェクトは現在**開発段階（テスト・ベータ版）**であり、未完成の機能、不具合、または不安定な挙動が含まれる場合があります。仕様・デザイン・検索対象ソースは予告なく変更、中断、または終了することがあります。
* **AIの利用について:**  
  ※本プログラムおよび関連コンテンツの一部にAIを使っています。

### 免責事項
1. **検索結果・情報の正確性に関する無保証:** 本ソフトウェアは外部の公開APIやデータソースから情報を取得して表示する仕組み上、検索結果には事実と異なる情報、古い情報、不正確な表現、リンク切れ、または不適切な内容が含まれる場合があります。著作権者および運営者は、検索結果の正確性、完全性、最新性、有用性、安全性、および特定目的への適合性について一切保証しません。
2. **外部サイトに関する免責:** 検索結果から遷移する外部Webサイトの内容、安全性、プライバシーポリシー等について、著作権者および運営者は一切の責任を負いません。
3. **専門的助言の否定（自己責任の原則）:** 本ソフトウェアを通じて取得される情報は一般的な参考情報であり、医療、法律、税務、投資その他の専門的助言を構成するものではありません。検索結果に基づく判断・行動はすべて利用者自身の責任において行うものとします。
4. **損害および端末・通信負荷の免責:** 本ソフトウェアの利用、利用不能、動作不良、通信量の発生、またはデータの消失等によって利用者に生じた直接的・間接的・付随的・特別・結果的損害について、著作権者および運営者は一切の責任を負いません。
5. **サービスの変更・中断・終了:** 著作権者および運営者は、利用者への事前の通知なく、本ソフトウェアの内容、仕様、または公開をいつでも変更、中断、または終了できるものとし、これによって生じた損害について一切の責任を負いません。
6. **第三者との紛争:** 本ソフトウェアの利用に関連して利用者と第三者との間で生じた紛争について、著作権者および運営者は一切関与せず、責任を負いません。
7. **準拠法:** 本規約および免責事項の解釈・適用は、日本法に準拠するものとします。

### ライセンス
本ソフトウェアのソースコード、UIデザイン、独自ロジックおよび関連資産の利用には、リポジトリ内の [`LICENSE`](./LICENSE) に定める **Nexis Search Service License（閲覧・検索利用専用ライセンス）** が適用されます。  
公開ページでの閲覧・検索利用および著作権者が許可したサイトへの埋め込みを除き、ソースコードやデザインの無断コピー・転載・改変・再配布・商用利用は禁止されています。

---

## English

### Overview
**Nexis Search Service** is a lightweight, client-side web search interface and search engine system that runs directly in the browser.  
It queries multiple public information sources, scores and organizes results, and delivers an intuitive mobile-first search experience complete with category tabs, related queries, and dark mode support.

### Key Features
* **Fast Client-Side Search:** Queries external public sources directly from the browser and formats results in real time.
* **Clean, Mobile-Optimized UI:** Features a rounded search bar, category filter tabs, related search suggestions, and a built-in dark mode toggle.
* **Modular Architecture:** Separated into dedicated files for the header, search bar, search engine core, results renderer, and footer for easy maintenance and future expansion (such as an AI summary mode).

### How to Use
1. **Enter a Query to Search:**  
   Type your keywords or question into the search bar at the top and submit to run a search.
2. **Switch Category Tabs:**  
   Use the tabs below the search bar to filter or switch between result categories.
3. **Explore Related Searches:**  
   Tap any suggested query in the related searches section below the results to immediately search for that term.
4. **Adjust Display Settings:**  
   Use the footer menu at the bottom of the page to toggle Dark Mode or view help, privacy, and terms information.

### Recommended Environment
* **Supported Browsers:** Latest versions of Safari, Chrome, Edge, or Firefox with JavaScript enabled (HTTPS recommended).
* **Supported Devices:** Smartphones (such as iPhone), tablets (such as iPad), and desktop computers.

### Development Status & AI Disclosure
* **Development Stage:**  
  This project is currently in a **development / testing / beta stage** and may contain incomplete features, bugs, or unstable behavior. Specifications, design, and supported search sources are subject to change, suspension, or discontinuation without notice.
* **AI Disclosure:**  
  *AI was used in part to create this program and its related content.*

### Disclaimer
1. **No Warranty on Search Results:** Because this software retrieves and displays information from external public APIs and data sources, search results may contain inaccurate, outdated, incomplete, broken, or inappropriate content. The copyright holder and operator make no warranties regarding the accuracy, completeness, currency, usefulness, safety, or fitness for a particular purpose of any search results.
2. **External Websites:** The copyright holder and operator assume no responsibility or liability for the content, security, or privacy practices of external websites linked from search results.
3. **Not Professional Advice (Use at Your Own Risk):** Information obtained through this software is provided for general informational purposes only and does not constitute medical, legal, tax, financial, or other professional advice. Any decisions or actions taken based on search results are strictly at the user's own risk.
4. **Limitation of Liability:** To the maximum extent permitted by applicable law, the copyright holder and operator shall not be liable for any direct, indirect, incidental, special, exemplary, or consequential damages (including data loss, device malfunction, network data charges, or lost profits) arising from the use, inability to use, or malfunction of this software.
5. **Modification and Discontinuation:** The copyright holder and operator reserve the right to modify, suspend, or discontinue all or part of this software at any time without prior notice and shall not be liable for any resulting damages.
6. **Third-Party Disputes:** The copyright holder and operator assume no responsibility or liability for any disputes arising between users and third parties in connection with the use of this software.
7. **Governing Law:** These notices and disclaimers shall be governed by and construed in accordance with the laws of Japan.

### License
Use of the source code, UI design, custom logic, and related assets in this repository is governed by the **Nexis Search Service License (View & Search Use Only)** set forth in [`LICENSE`](./LICENSE).  
Except for viewing and using the search features on officially published pages or embedding on websites explicitly authorized by the copyright holder, unauthorized copying, reposting, modification, redistribution, or commercial use is strictly prohibited.

---

Copyright (c) 2026 lazy-commit-ny. All rights reserved.
