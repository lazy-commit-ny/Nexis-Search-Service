(function () {
  const NEXIS_INDEX = [
    {
      id: "nx-1",
      title: "Nexis Search Service とは",
      url: "./README.md",
      displayUrl: "nexis.local › overview",
      snippet: "外部APIに頼らずブラウザ上で動作する独立型Web検索インターフェースです。自前インデックスと独自スコアリングで検索結果を整理します。",
      keywords: ["nexis", "検索", "サービス", "概要", "とは", "仕組み", "クライアントサイド"],
      source: "Nexis Index",
      category: "web",
      baseScore: 10
    },
    {
      id: "nx-2",
      title: "iPhone 17 の特徴とチェックポイント",
      url: "https://iphoneapple.hatenablog.com/",
      displayUrl: "iphoneapple.hatenablog.com › iphone-17",
      snippet: "ディスプレイの見やすさ、カメラ性能、バッテリー持ちや日常の使い勝手など、最新iPhoneを確認するときの視点をまとめた記事です。",
      keywords: ["iphone", "iphone 17", "apple", "スマホ", "スマートフォン", "カメラ", "バッテリー"],
      source: "Nexis Web",
      category: "web",
      baseScore: 9
    },
    {
      id: "nx-3",
      title: "GitHub Pages で静的サイトを公開する手順",
      url: "https://docs.github.com/pages",
      displayUrl: "docs.github.com › pages",
      snippet: "HTML・CSS・JavaScriptだけで構成されたWebページや検索ツールを、リポジトリから手軽に公開・運用するための仕組みです。",
      keywords: ["github", "github pages", "公開", "ホスティング", "html", "css", "javascript", "静的サイト"],
      source: "Nexis Docs",
      category: "web",
      baseScore: 9
    },
    {
      id: "nx-4",
      title: "独自スコアリングとキーワード検索の仕組み",
      url: "./README.md",
      displayUrl: "nexis.local › scoring",
      snippet: "検索クエリを正規化・分割し、タイトル一致・キーワード一致・説明文一致を重み付けして順位を決定する自前検索ロジックです。",
      keywords: ["スコア", "スコアリング", "ランキング", "順位", "キーワード", "検索エンジン", "アルゴリズム"],
      source: "Nexis Engine",
      category: "web",
      baseScore: 8
    },
    {
      id: "nx-5",
      title: "宇宙探査と観測技術の基礎知識",
      url: "#space",
      displayUrl: "nexis.local › topics › space",
      snippet: "太陽系惑星の探査ミッションや宇宙望遠鏡による観測、ロケット打ち上げ技術など宇宙科学に関するトピック集です。",
      keywords: ["宇宙", "惑星", "ロケット", "望遠鏡", "探査", "科学", "天体"],
      source: "Nexis Topics",
      category: "web",
      baseScore: 8
    },
    {
      id: "nx-6",
      title: "Web開発とUIデザインの基礎整理",
      url: "#webdev",
      displayUrl: "nexis.local › topics › webdev",
      snippet: "ヘッダー、検索バー、結果カード、フッターを役割ごとに分割して管理しやすくするモジュラー設計とレスポンシブ表示の考え方です。",
      keywords: ["プログラミング", "開発", "ui", "デザイン", "レイアウト", "ヘッダー", "フッター", "検索バー"],
      source: "Nexis Guide",
      category: "web",
      baseScore: 8
    },
    {
      id: "nx-7",
      title: "東京の主要エリアと都市構造ガイド",
      url: "#tokyo",
      displayUrl: "nexis.local › topics › tokyo",
      snippet: "ビジネス・カルチャー・交通の結節点が集まる東京の各エリアの特徴や移動ルートの考え方を整理した情報ページです。",
      keywords: ["東京", "都市", "エリア", "交通", "日本", "地域"],
      source: "Nexis Topics",
      category: "web",
      baseScore: 7
    }
  ];

  function normalizeQuery(rawQuery) {
    return String(rawQuery || "")
      .replace(/[\u3000\s]+/g, " ")
      .replace(/[！!？?。、，．]+$/g, "")
      .trim();
  }

  function extractTerms(query) {
    const normalized = normalizeQuery(query).toLowerCase();
    const spaceSplit = normalized.split(/\s+/).filter(Boolean);
    const terms = new Set(spaceSplit);

    const compact = normalized.replace(/\s+/g, "");
    if (compact.length >= 2) {
      terms.add(compact);
    }
    for (let len = Math.min(6, compact.length); len >= 2; len--) {
      for (let i = 0; i <= compact.length - len; i++) {
        terms.add(compact.slice(i, i + len));
      }
    }
    return Array.from(terms);
  }

  function scoreItem(item, query, terms) {
    const lowerQuery = query.toLowerCase();
    const titleLower = String(item.title || "").toLowerCase();
    const snippetLower = String(item.snippet || "").toLowerCase();
    const keywordsLower = (item.keywords || []).map((k) => String(k).toLowerCase());

    let score = 0;

    if (titleLower.includes(lowerQuery)) score += 30;
    if (snippetLower.includes(lowerQuery)) score += 16;
    if (keywordsLower.some((k) => k === lowerQuery)) score += 28;
    if (keywordsLower.some((k) => k.includes(lowerQuery) || lowerQuery.includes(k))) score += 14;

    terms.forEach((term) => {
      if (term.length < 2) return;
      if (titleLower.includes(term)) score += 8;
      if (snippetLower.includes(term)) score += 4;
      if (keywordsLower.some((k) => k.includes(term) || term.includes(k))) score += 6;
    });

    return { item, score };
  }

  function buildRelatedQueries(query, matchedResults) {
    const clean = normalizeQuery(query);
    const pool = [
      `${clean} とは`,
      `${clean} 仕組み`,
      `${clean} 使い方`,
      "Nexis Search Service とは",
      "GitHub Pages で静的サイトを公開する手順",
      "iPhone 17 の特徴とチェックポイント"
    ];

    matchedResults.slice(0, 3).forEach((r) => {
      if (r.title && r.title !== clean) {
        pool.unshift(r.title);
      }
    });

    const unique = [];
    pool.forEach((word) => {
      const w = word.trim();
      if (w && !unique.includes(w) && w.toLowerCase() !== clean.toLowerCase()) {
        unique.push(w);
      }
    });
    return unique.slice(0, 5);
  }

  window.runNexisSearch = function (rawQuery, tab = "all") {
    const query = normalizeQuery(rawQuery);
    if (!query) return;

    const startTime = performance.now();
    window.NexisState = window.NexisState || { currentQuery: "", currentTab: "all", history: [] };
    window.NexisState.currentQuery = query;
    window.NexisState.currentTab = tab;

    const terms = extractTerms(query);
    const scoredAll = NEXIS_INDEX.map((item) => scoreItem(item, query, terms));
    const hits = scoredAll
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || (b.item.baseScore || 0) - (a.item.baseScore || 0))
      .map((entry) => ({ ...entry.item, score: entry.score }));

    const finalResults =
      hits.length > 0
        ? hits
        : NEXIS_INDEX.slice()
            .sort((a, b) => (b.baseScore || 0) - (a.baseScore || 0))
            .slice(0, 4)
            .map((item) => ({
              ...item,
              badge: "関連候補",
              score: item.baseScore || 1
            }));

    const relatedQueries = buildRelatedQueries(query, finalResults);
    const elapsedSec = ((performance.now() - startTime) / 1000).toFixed(3);

    if (typeof window.renderNexisResults === "function") {
      window.renderNexisResults({
        query,
        tab,
        results: finalResults,
        relatedQueries,
        elapsedSec,
        isFallback: hits.length === 0
      });
    }
  };
})();
(function () {
  // 1. 優先表示したい固定インデックス（定番ワードで上位に出る）
  const CURATED_INDEX = [
    {
      id: "nx-core-1",
      title: "Nexis Search Service とは",
      url: "./README.md",
      displayUrl: "nexis.local › overview",
      snippet: "外部APIに頼らずブラウザ上で動作する独立型Web検索インターフェースです。10,000件規模の自前インデックスと独自スコアリングで検索結果を整理します。",
      keywords: ["nexis", "検索", "サービス", "概要", "とは", "仕組み", "クライアントサイド"],
      source: "Nexis Index",
      category: "all",
      baseScore: 50
    },
    {
      id: "nx-core-2",
      title: "iPhone 17 の特徴とチェックポイント",
      url: "https://iphoneapple.hatenablog.com/",
      displayUrl: "iphoneapple.hatenablog.com › iphone-17",
      snippet: "ディスプレイの見やすさ、カメラ性能、バッテリー持ちや日常の使い勝手など、最新iPhoneを確認するときの視点をまとめた記事です。",
      keywords: ["iphone", "iphone 17", "apple", "スマホ", "スマートフォン", "カメラ", "バッテリー"],
      source: "Nexis Web",
      category: "all",
      baseScore: 45
    },
    {
      id: "nx-core-3",
      title: "GitHub Pages で静的サイトを公開する手順",
      url: "https://docs.github.com/pages",
      displayUrl: "docs.github.com › pages",
      snippet: "HTML・CSS・JavaScriptだけで構成されたWebページや検索ツールを、リポジトリから手軽に公開・運用するための仕組みです。",
      keywords: ["github", "github pages", "公開", "ホスティング", "html", "css", "javascript", "静的サイト"],
      source: "Nexis Docs",
      category: "all",
      baseScore: 45
    },
    {
      id: "nx-core-4",
      title: "独自スコアリングとキーワード検索の仕組み",
      url: "./README.md",
      displayUrl: "nexis.local › scoring",
      snippet: "検索クエリを正規化・分割し、タイトル一致・キーワード一致・説明文一致を重み付けして順位を決定する自前検索ロジックです。",
      keywords: ["スコア", "スコアリング", "ランキング", "順位", "キーワード", "検索エンジン", "アルゴリズム"],
      source: "Nexis Engine",
      category: "all",
      baseScore: 40
    },
    {
      id: "nx-core-5",
      title: "宇宙探査と観測技術の基礎知識",
      url: "#space",
      displayUrl: "nexis.local › topics › space",
      snippet: "太陽系惑星の探査ミッションや宇宙望遠鏡による観測、ロケット打ち上げ技術など宇宙科学に関するトピック集です。",
      keywords: ["宇宙", "惑星", "ロケット", "望遠鏡", "探査", "科学", "天体"],
      source: "Nexis Topics",
      category: "all",
      baseScore: 40
    },
    {
      id: "nx-core-6",
      title: "Web開発とUIデザインの基礎整理",
      url: "#webdev",
      displayUrl: "nexis.local › topics › webdev",
      snippet: "ヘッダー、検索バー、結果カード、フッターを役割ごとに分割して管理しやすくするモジュラー設計とレスポンシブ表示の考え方です。",
      keywords: ["プログラミング", "開発", "ui", "デザイン", "レイアウト", "ヘッダー", "フッター", "検索バー"],
      source: "Nexis Guide",
      category: "all",
      baseScore: 40
    },
    {
      id: "nx-core-7",
      title: "東京の主要エリアと都市構造ガイド",
      url: "#tokyo",
      displayUrl: "nexis.local › topics › tokyo",
      snippet: "ビジネス・カルチャー・交通の結節点が集まる東京の各エリアの特徴や移動ルートの考え方を整理した情報ページです。",
      keywords: ["東京", "都市", "エリア", "交通", "日本", "地域"],
      source: "Nexis Topics",
      category: "all",
      baseScore: 38
    }
  ];

  // 2. 10,000件展開用のシードトピック（200トピック × 50観点 = 10,000件）
  const SEED_TOPICS = [
    // テクノロジー・ガジェット (40)
    { name: "iPhone", genre: "ガジェット", slug: "gadget", tags: ["apple", "スマホ", "ios"] },
    { name: "iPad", genre: "ガジェット", slug: "gadget", tags: ["apple", "タブレット", "ipados"] },
    { name: "MacBook", genre: "ガジェット", slug: "gadget", tags: ["apple", "pc", "macos"] },
    { name: "Apple Watch", genre: "ガジェット", slug: "gadget", tags: ["apple", "ウェアラブル"] },
    { name: "AirPods", genre: "ガジェット", slug: "gadget", tags: ["apple", "イヤホン", "オーディオ"] },
    { name: "Android", genre: "ガジェット", slug: "gadget", tags: ["スマホ", "os", "google"] },
    { name: "Galaxy", genre: "ガジェット", slug: "gadget", tags: ["スマホ", "samsung", "android"] },
    { name: "Pixel", genre: "ガジェット", slug: "gadget", tags: ["スマホ", "google", "android"] },
    { name: "Windows", genre: "ガジェット", slug: "gadget", tags: ["pc", "os", "microsoft"] },
    { name: "Linux", genre: "ガジェット", slug: "os", tags: ["os", "オープンソース", "カーネル"] },
    { name: "Buildroot", genre: "OS開発", slug: "os", tags: ["linux", "組み込み", "os"] },
    { name: "Raspberry Pi", genre: "ガジェット", slug: "gadget", tags: ["マイコン", "linux", "電子工作"] },
    { name: "USB-C", genre: "ガジェット", slug: "gadget", tags: ["規格", "充電", "ケーブル"] },
    { name: "Wi-Fi 7", genre: "ネットワーク", slug: "network", tags: ["無線", "通信", "ルーター"] },
    { name: "Bluetooth", genre: "ネットワーク", slug: "network", tags: ["無線", "接続", "規格"] },
    { name: "5G通信", genre: "ネットワーク", slug: "network", tags: ["モバイル", "通信", "電波"] },
    { name: "有機ELディスプレイ", genre: "ガジェット", slug: "gadget", tags: ["oled", "画面", "表示"] },
    { name: "リチウムイオン電池", genre: "ガジェット", slug: "gadget", tags: ["バッテリー", "充電", "劣化"] },
    { name: "SSD", genre: "ハードウェア", slug: "hardware", tags: ["ストレージ", "メモリ", "高速"] },
    { name: "CPU", genre: "ハードウェア", slug: "hardware", tags: ["プロセッサ", "半導体", "処理"] },
    { name: "GPU", genre: "ハードウェア", slug: "hardware", tags: ["グラフィック", "ai", "並列処理"] },
    { name: "メモリ RAM", genre: "ハードウェア", slug: "hardware", tags: ["記憶装置", "動作", "pc"] },
    { name: "半導体", genre: "テクノロジー", slug: "tech", tags: ["チップ", "製造", "回路"] },
    { name: "量子コンピュータ", genre: "テクノロジー", slug: "tech", tags: ["量子", "計算", "次世代"] },
    { name: "VRヘッドセット", genre: "ガジェット", slug: "gadget", tags: ["仮想現実", "xr", "3d"] },
    { name: "ドローン", genre: "テクノロジー", slug: "tech", tags: ["無人機", "空撮", "制御"] },
    { name: "3Dプリンター", genre: "テクノロジー", slug: "tech", tags: ["造形", "ものづくり", "cad"] },
    { name: "スマートホーム", genre: "ガジェット", slug: "gadget", tags: ["iot", "家電", "自動化"] },
    { name: "ノイズキャンセリング", genre: "オーディオ", slug: "audio", tags: ["イヤホン", "ヘッドホン", "音響"] },
    { name: "ミラーレスカメラ", genre: "カメラ", slug: "camera", tags: ["写真", "レンズ", "撮影"] },
    { name: "アクションカメラ", genre: "カメラ", slug: "camera", tags: ["動画", "防水", "撮影"] },
    { name: "メカニカルキーボード", genre: "ガジェット", slug: "gadget", tags: ["入力", "スイッチ", "タイピング"] },
    { name: "ゲーミングモニター", genre: "ガジェット", slug: "gadget", tags: ["リフレッシュレート", "画面", "fps"] },
    { name: "モバイルバッテリー", genre: "ガジェット", slug: "gadget", tags: ["充電", "pd", "持ち運び"] },
    { name: "eSIM", genre: "ネットワーク", slug: "network", tags: ["sim", "スマホ", "回線"] },
    { name: "NFC", genre: "テクノロジー", slug: "tech", tags: ["非接触", "決済", "icカード"] },
    { name: "QRコード", genre: "テクノロジー", slug: "tech", tags: ["二次元コード", "読み取り", "規格"] },
    { name: "生体認証", genre: "セキュリティ", slug: "security", tags: ["顔認証", "指紋認証", "ログイン"] },
    { name: "パスキー", genre: "セキュリティ", slug: "security", tags: ["認証", "パスワードレス", "安全"] },
    { name: "VPN", genre: "ネットワーク", slug: "network", tags: ["暗号化", "通信", "プライバシー"] },

    // プログラミング・Web・AI (40)
    { name: "HTML", genre: "Web開発", slug: "webdev", tags: ["マークアップ", "タグ", "サイト制作"] },
    { name: "CSS", genre: "Web開発", slug: "webdev", tags: ["スタイル", "デザイン", "レイアウト"] },
    { name: "JavaScript", genre: "プログラミング", slug: "dev", tags: ["js", "フロントエンド", "ブラウザ"] },
    { name: "TypeScript", genre: "プログラミング", slug: "dev", tags: ["ts", "型安全", "js"] },
    { name: "Python", genre: "プログラミング", slug: "dev", tags: ["ai", "データ分析", "スクリプト"] },
    { name: "C言語", genre: "プログラミング", slug: "dev", tags: ["低レイヤー", "os", "コンパイラ"] },
    { name: "Rust", genre: "プログラミング", slug: "dev", tags: ["メモリ安全", "高速", "システム"] },
    { name: "Go言語", genre: "プログラミング", slug: "dev", tags: ["バックエンド", "並行処理", "サーバー"] },
    { name: "Swift", genre: "プログラミング", slug: "dev", tags: ["ios", "apple", "アプリ開発"] },
    { name: "Kotlin", genre: "プログラミング", slug: "dev", tags: ["android", "アプリ開発", "jvm"] },
    { name: "SQL", genre: "データベース", slug: "db", tags: ["データ", "クエリ", "テーブル"] },
    { name: "Git", genre: "開発ツール", slug: "dev", tags: ["バージョン管理", "コミット", "ブランチ"] },
    { name: "GitHub", genre: "開発ツール", slug: "dev", tags: ["リポジトリ", "公開", "オープンソース"] },
    { name: "WebAssembly", genre: "Web開発", slug: "webdev", tags: ["wasm", "高速化", "ブラウザ"] },
    { name: "レスポンシブデザイン", genre: "Web開発", slug: "webdev", tags: ["スマホ対応", "css", "画面幅"] },
    { name: "SEO対策", genre: "Web運用", slug: "web", tags: ["検索順位", "ブログ", "アクセス"] },
    { name: "暗号化アルゴリズム", genre: "セキュリティ", slug: "security", tags: ["暗号", "復号", "ハッシュ"] },
    { name: "公開鍵暗号", genre: "セキュリティ", slug: "security", tags: ["rsa", "鍵交換", "https"] },
    { name: "HTTPS", genre: "ネットワーク", slug: "network", tags: ["tls", "ssl", "通信"] },
    { name: "DNS", genre: "ネットワーク", slug: "network", tags: ["ドメイン", "ipアドレス", "名前解決"] },
    { name: "HTTPステータスコード", genre: "Web開発", slug: "webdev", tags: ["404", "200", "エラー"] },
    { name: "REST API", genre: "Web開発", slug: "webdev", tags: ["json", "通信", "エンドポイント"] },
    { name: "JSON", genre: "データ形式", slug: "dev", tags: ["データ", "パース", "構造"] },
    { name: "正規表現", genre: "プログラミング", slug: "dev", tags: ["文字列", "検索", "パターン"] },
    { name: "アルゴリズム", genre: "コンピュータ科学", slug: "cs", tags: ["計算量", "ソート", "探索"] },
    { name: "データ構造", genre: "コンピュータ科学", slug: "cs", tags: ["配列", "ツリー", "ハッシュ"] },
    { name: "大規模言語モデル LLM", genre: "AI", slug: "ai", tags: ["生成ai", "自然言語処理", "推論"] },
    { name: "機械学習", genre: "AI", slug: "ai", tags: ["学習", "モデル", "データ"] },
    { name: "ディープラーニング", genre: "AI", slug: "ai", tags: ["ニューラルネットワーク", "ai", "特徴量"] },
    { name: "マルコフ連鎖", genre: "AI", slug: "ai", tags: ["確率", "文章生成", "軽量"] },
    { name: "画像生成AI", genre: "AI", slug: "ai", tags: ["拡散モデル", "イラスト", "プロンプト"] },
    { name: "音声合成", genre: "AI", slug: "ai", tags: ["tts", "読み上げ", "音声"] },
    { name: "UI UXデザイン", genre: "デザイン", slug: "design", tags: ["使いやすさ", "画面設計", "導線"] },
    { name: "ダークモード設計", genre: "デザイン", slug: "design", tags: ["配色", "コントラスト", "css"] },
    { name: "アクセシビリティ", genre: "Web開発", slug: "webdev", tags: ["a11y", "見やすさ", "支援"] },
    { name: "PWA", genre: "Web開発", slug: "webdev", tags: ["オフライン", "アプリ化", "ブラウザ"] },
    { name: "ローカルストレージ", genre: "Web開発", slug: "webdev", tags: ["保存", "ブラウザ", "データ"] },
    { name: "キャッシュ制御", genre: "Web開発", slug: "webdev", tags: ["高速化", "更新", "ブラウザ"] },
    { name: "CORS", genre: "Web開発", slug: "webdev", tags: ["オリジン", "セキュリティ", "fetch"] },
    { name: "オープンソースライセンス", genre: "開発", slug: "dev", tags: ["mit", "gpl", "利用規約"] },

    // 科学・宇宙・自然 (40)
    { name: "太陽系", genre: "宇宙", slug: "science", tags: ["惑星", "太陽", "公転"] },
    { name: "ブラックホール", genre: "宇宙", slug: "science", tags: ["重力", "相対性理論", "天体"] },
    { name: "国際宇宙ステーション ISS", genre: "宇宙", slug: "science", tags: ["宇宙飛行士", "無重力", "軌道"] },
    { name: "火星探査", genre: "宇宙", slug: "science", tags: ["ローバー", "惑星", "水"] },
    { name: "月面探査", genre: "宇宙", slug: "science", tags: ["アルテミス", "クレーター", "衛星"] },
    { name: "ジェイムズ・ウェッブ宇宙望遠鏡", genre: "宇宙", slug: "science", tags: ["赤外線", "観測", "銀河"] },
    { name: "銀河系", genre: "宇宙", slug: "science", tags: ["天の川", "恒星", "宇宙"] },
    { name: "オーロラ", genre: "自然", slug: "science", tags: ["太陽風", "磁気", "極地"] },
    { name: "地震の仕組み", genre: "地学", slug: "science", tags: ["プレート", "震度", "防災"] },
    { name: "火山とマグマ", genre: "地学", slug: "science", tags: ["噴火", "地熱", "岩石"] },
    { name: "台風と低気圧", genre: "気象", slug: "science", tags: ["天気", "風", "気圧"] },
    { name: "地球温暖化", genre: "環境", slug: "science", tags: ["気候変動", "二酸化炭素", "環境"] },
    { name: "再生可能エネルギー", genre: "環境", slug: "science", tags: ["太陽光", "風力", "発電"] },
    { name: "核融合発電", genre: "科学", slug: "science", tags: ["プラズマ", "エネルギー", "未来"] },
    { name: "相対性理論", genre: "物理", slug: "science", tags: ["アインシュタイン", "時空", "光速"] },
    { name: "量子力学", genre: "物理", slug: "science", tags: ["原子", "波動", "ミクロ"] },
    { name: "電磁気学", genre: "物理", slug: "science", tags: ["電気", "磁気", "電波"] },
    { name: "光合成", genre: "生物", slug: "science", tags: ["植物", "酸素", "葉緑体"] },
    { name: "DNAと遺伝子", genre: "生物", slug: "science", tags: ["ゲノム", "細胞", "遺伝"] },
    { name: "免疫システム", genre: "生物", slug: "science", tags: ["抗体", "ウイルス", "体"] },
    { name: "深海生物", genre: "生物", slug: "science", tags: ["海", "水圧", "生態系"] },
    { name: "恐竜の進化", genre: "古生物", slug: "science", tags: ["化石", "中生代", "絶滅"] },
    { name: "元素周期表", genre: "化学", slug: "science", tags: ["原子", "分子", "物質"] },
    { name: "プラスチックとリサイクル", genre: "化学", slug: "science", tags: ["高分子", "環境", "素材"] },
    { name: "超伝導", genre: "物理", slug: "science", tags: ["電気抵抗", "リニア", "低温"] },
    { name: "構造力学", genre: "工学", slug: "engineering", tags: ["強度", "トラス", "耐震"] },
    { name: "耐震構造と免震構造", genre: "工学", slug: "engineering", tags: ["建築", "揺れ", "設計"] },
    { name: "ロボット工学", genre: "工学", slug: "engineering", tags: ["制御", "センサー", "自動化"] },
    { name: "航空力学", genre: "工学", slug: "engineering", tags: ["揚力", "飛行機", "流体"] },
    { name: "自動運転技術", genre: "工学", slug: "engineering", tags: ["車", "ライダー", "ai"] },
    { name: "人工衛星", genre: "宇宙", slug: "science", tags: ["gps", "気象", "通信"] },
    { name: "GPS測位", genre: "テクノロジー", slug: "tech", tags: ["位置情報", "衛星", "地図"] },
    { name: "光ファイバー", genre: "テクノロジー", slug: "tech", tags: ["通信", "光", "高速"] },
    { name: "バッテリー技術", genre: "工学", slug: "engineering", tags: ["全固体電池", "蓄電", "ev"] },
    { name: "音波と周波数", genre: "物理", slug: "science", tags: ["音", "ヘルツ", "波"] },
    { name: "光の三原色", genre: "物理", slug: "science", tags: ["rgb", "視覚", "色"] },
    { name: "錯視と視覚心理", genre: "科学", slug: "science", tags: ["脳", "目", "トリック"] },
    { name: "睡眠と体内時計", genre: "科学", slug: "science", tags: ["サーカディアンリズム", "休養", "脳"] },
    { name: "記憶のメカニズム", genre: "脳科学", slug: "science", tags: ["海馬", "学習", "定着"] },
    { name: "確率と統計", genre: "数学", slug: "math", tags: ["データ", "平均", "予測"] },

    // 地理・歴史・社会 (40)
    { name: "日本の地理", genre: "地理", slug: "geo", tags: ["都道府県", "山脈", "気候"] },
    { name: "世界の主要都市", genre: "地理", slug: "geo", tags: ["人口", "経済", "観光"] },
    { name: "東京の歴史", genre: "歴史", slug: "history", tags: ["江戸", "都市", "文化"] },
    { name: "京都の伝統文化", genre: "文化", slug: "culture", tags: ["寺社", "歴史", "観光"] },
    { name: "大阪の食文化", genre: "文化", slug: "culture", tags: ["グルメ", "商業", "関西"] },
    { name: "北海道の自然", genre: "地理", slug: "geo", tags: ["農業", "観光", "気候"] },
    { name: "沖縄の歴史と海", genre: "地理", slug: "geo", tags: ["琉球", "サンゴ礁", "文化"] },
    { name: "富士山", genre: "地理", slug: "geo", tags: ["世界遺産", "火山", "日本"] },
    { name: "新幹線ネットワーク", genre: "交通", slug: "transport", tags: ["鉄道", "高速", "移動"] },
    { name: "世界遺産", genre: "文化", slug: "culture", tags: ["ユネスコ", "建築", "自然"] },
    { name: "縄文時代と弥生時代", genre: "歴史", slug: "history", tags: ["日本史", "土器", "稲作"] },
    { name: "戦国時代", genre: "歴史", slug: "history", tags: ["武将", "城", "合戦"] },
    { name: "江戸時代の暮らし", genre: "歴史", slug: "history", tags: ["町人", "浮世絵", "文化"] },
    { name: "明治維新", genre: "歴史", slug: "history", tags: ["近代化", "産業", "改革"] },
    { name: "産業革命", genre: "世界史", slug: "history", tags: ["蒸気機関", "工場", "技術"] },
    { name: "ルネサンス", genre: "世界史", slug: "history", tags: ["芸術", "イタリア", "文化"] },
    { name: "古代エジプト文明", genre: "世界史", slug: "history", tags: ["ピラミッド", "ナイル川", "歴史"] },
    { name: "古代ギリシャと哲学", genre: "世界史", slug: "history", tags: ["民主主義", "神話", "学問"] },
    { name: "シルクロード", genre: "世界史", slug: "history", tags: ["交易", "アジア", "文化交流"] },
    { name: "大航海時代", genre: "世界史", slug: "history", tags: ["羅針盤", "航路", "世界"] },
    { name: "インターネットの歴史", genre: "歴史", slug: "history", tags: ["arpanet", "www", "通信"] },
    { name: "コンピュータの歴史", genre: "歴史", slug: "history", tags: ["計算機", "pc", "進化"] },
    { name: "経済の仕組み", genre: "社会", slug: "society", tags: ["需要", "供給", "市場"] },
    { name: "インフレとデフレ", genre: "経済", slug: "society", tags: ["物価", "通貨", "景気"] },
    { name: "為替レート", genre: "経済", slug: "society", tags: ["円安", "円高", "貿易"] },
    { name: "著作権と知的財産", genre: "法律", slug: "society", tags: ["権利", "創作", "ルール"] },
    { name: "個人情報保護", genre: "社会", slug: "society", tags: ["プライバシー", "データ", "安全"] },
    { name: "メディアリテラシー", genre: "社会", slug: "society", tags: ["情報", "ファクトチェック", "sns"] },
    { name: "物流とサプライチェーン", genre: "社会", slug: "society", tags: ["輸送", "配送", "倉庫"] },
    { name: "SDGs", genre: "社会", slug: "society", tags: ["持続可能", "目標", "環境"] },
    { name: "防災と避難計画", genre: "生活", slug: "life", tags: ["備蓄", "ハザードマップ", "安全"] },
    { name: "気象予報の仕組み", genre: "科学", slug: "science", tags: ["天気図", "スパコン", "観測"] },
    { name: "標準時と時差", genre: "地理", slug: "geo", tags: ["utc", "jst", "経度"] },
    { name: "暦とカレンダー", genre: "雑学", slug: "trivia", tags: ["うるう年", "太陽暦", "日付"] },
    { name: "単位の国際規格 SI", genre: "科学", slug: "science", tags: ["メートル", "キログラム", "秒"] },
    { name: "地図の投影法", genre: "地理", slug: "geo", tags: ["メルカトル", "距離", "面積"] },
    { name: "世界の言語", genre: "文化", slug: "culture", tags: ["語族", "文字", "翻訳"] },
    { name: "日本語の成り立ち", genre: "文化", slug: "culture", tags: ["漢字", "ひらがな", "カタカナ"] },
    { name: "図書館と分類法", genre: "文化", slug: "culture", tags: ["本", "知識", "検索"] },
    { name: "博物館の役割", genre: "文化", slug: "culture", tags: ["展示", "保存", "資料"] },

    // 雑学・エンタメ・生活・学習 (40)
    { name: "雑学クイズ", genre: "雑学", slug: "trivia", tags: ["豆知識", "問題", "教養"] },
    { name: "日常の不思議な現象", genre: "雑学", slug: "trivia", tags: ["科学", "なぜ", "解説"] },
    { name: "動物の豆知識", genre: "雑学", slug: "trivia", tags: ["生態", "生き物", "驚き"] },
    { name: "食べ物の歴史", genre: "雑学", slug: "trivia", tags: ["料理", "起源", "食文化"] },
    { name: "ことわざと慣用句", genre: "学習", slug: "study", tags: ["国語", "意味", "由来"] },
    { name: "四字熟語", genre: "学習", slug: "study", tags: ["漢字", "言葉", "教養"] },
    { name: "効率的な勉強法", genre: "学習", slug: "study", tags: ["暗記", "復習", "集中"] },
    { name: "ノート術と整理法", genre: "学習", slug: "study", tags: ["まとめ", "学習", "記憶"] },
    { name: "タイピング上達法", genre: "スキル", slug: "skill", tags: ["キーボード", "タッチタイピング", "速度"] },
    { name: "プレゼンテーションのコツ", genre: "スキル", slug: "skill", tags: ["スライド", "話し方", "構成"] },
    { name: "動画編集の基礎", genre: "クリエイティブ", slug: "creative", tags: ["カット", "テロップ", "ショート動画"] },
    { name: "YouTubeショート制作", genre: "クリエイティブ", slug: "creative", tags: ["動画", "縦型", "企画"] },
    { name: "ブログ運営と記事構成", genre: "Web運用", slug: "web", tags: ["ライティング", "読者", "収益化"] },
    { name: "ロゴデザインの考え方", genre: "デザイン", slug: "design", tags: ["ブランド", "配色", "シンプル"] },
    { name: "色彩心理学と配色", genre: "デザイン", slug: "design", tags: ["カラー", "印象", "組み合わせ"] },
    { name: "タイポグラフィ", genre: "デザイン", slug: "design", tags: ["フォント", "文字", "可読性"] },
    { name: "写真構図の基本", genre: "カメラ", slug: "camera", tags: ["三分割法", "光", "撮影"] },
    { name: "音楽理論の基礎", genre: "音楽", slug: "music", tags: ["コード", "リズム", "メロディ"] },
    { name: "ゲームデザインの仕組み", genre: "エンタメ", slug: "entertainment", tags: ["ルール", "レベルデザイン", "体験"] },
    { name: "2Dゲーム開発", genre: "開発", slug: "dev", tags: ["ドット絵", "エンジン", "インディー"] },
    { name: "3Dモデリング", genre: "クリエイティブ", slug: "creative", tags: ["cg", "ポリゴン", "造形"] },
    { name: "アニメーション制作", genre: "クリエイティブ", slug: "creative", tags: ["動き", "フレーム", "表現"] },
    { name: "読書術と速読", genre: "学習", slug: "study", tags: ["本", "要約", "インプット"] },
    { name: "時間管理とタスク整理", genre: "生活", slug: "life", tags: ["スケジュール", "ポモドーロ", "習慣"] },
    { name: "デスク環境づくり", genre: "生活", slug: "life", tags: ["作業効率", "照明", "ガジェット"] },
    { name: "コーヒーの淹れ方", genre: "生活", slug: "life", tags: ["ドリップ", "豆", "香り"] },
    { name: "お茶の種類と特徴", genre: "生活", slug: "life", tags: ["緑茶", "紅茶", "烏龍茶"] },
    { name: "料理の基本テクニック", genre: "生活", slug: "life", tags: ["火加減", "味付け", "下ごしらえ"] },
    { name: "掃除と整理整頓", genre: "生活", slug: "life", tags: ["収納", "片付け", "コツ"] },
    { name: "旅行の持ち物リスト", genre: "生活", slug: "life", tags: ["パッキング", "準備", "便利"] },
    { name: "キャンプとアウトドア", genre: "趣味", slug: "hobby", tags: ["テント", "自然", "道具"] },
    { name: "サイクリングと自転車", genre: "趣味", slug: "hobby", tags: ["ロードバイク", "メンテナンス", "移動"] },
    { name: "ランニングの基礎", genre: "スポーツ", slug: "sports", tags: ["フォーム", "ペース", "習慣"] },
    { name: "筋トレとストレッチ", genre: "スポーツ", slug: "sports", tags: ["運動", "体幹", "柔軟"] },
    { name: "将棋とチェスの戦略", genre: "ボードゲーム", slug: "hobby", tags: ["思考", "定跡", "読み"] },
    { name: "ルービックキューブ解法", genre: "パズル", slug: "hobby", tags: ["手順", "アルゴリズム", "スピード"] },
    { name: "星空観察のコツ", genre: "趣味", slug: "hobby", tags: ["星座", "双眼鏡", "夜空"] },
    { name: "観葉植物の育て方", genre: "生活", slug: "life", tags: ["水やり", "日光", "インテリア"] },
    { name: "文房具の選び方", genre: "生活", slug: "life", tags: ["ペン", "ノート", "書き心地"] },
    { name: "工作とDIYの基本", genre: "趣味", slug: "hobby", tags: ["工具", "接着", "ものづくり"] }
  ];

  // 3. 各トピックに掛け合わせる50の切り口（200 × 50 = 10,000件）
  const ASPECTS = [
    { label: "とは？基本概要", key: "とは", desc: "の基本的な意味や全体像を初心者向けにわかりやすく解説したガイドです。" },
    { label: "の仕組みと構造", key: "仕組み", desc: "がどのような原理や構造で成り立っているのかを順を追って整理しています。" },
    { label: "の主な特徴まとめ", key: "特徴", desc: "ならではの強みや押さえておきたい注目ポイントを一覧でまとめています。" },
    { label: "の使い方・始め方", key: "使い方", desc: "を初めて扱う人向けに、最初の準備から基本操作までを解説しています。" },
    { label: "のメリット・デメリット", key: "メリット", desc: "を導入・活用する際の利点と、事前に知っておきたい弱点を比較しています。" },
    { label: "の歴史と変遷", key: "歴史", desc: "が誕生してから現在に至るまでの進化の流れやターニングポイントをたどります。" },
    { label: "の最新動向とトレンド", key: "最新", desc: "をめぐる最近の動きや今後の注目トピックをコンパクトに整理しました。" },
    { label: "の選び方ガイド", key: "選び方", desc: "を比較検討するときに見るべき基準や失敗しないチェック項目を紹介します。" },
    { label: "の徹底比較", key: "比較", desc: "に関連する代表的な選択肢や世代ごとの違いをわかりやすく対比しています。" },
    { label: "の注意点と落とし穴", key: "注意点", desc: "を扱う上でつまずきやすいポイントやトラブルを防ぐコツをまとめました。" },
    { label: "のトラブル対処法", key: "対処法", desc: "でよくある不具合やうまく動かないときの確認手順を整理しています。" },
    { label: "の応用テクニック", key: "応用", desc: "をもう一歩深く使いこなすための実践的な工夫やテクニック集です。" },
    { label: "の基礎知識チェック", key: "基礎", desc: "を理解する土台となる重要概念や基本ルールを短時間で確認できます。" },
    { label: "の重要用語集", key: "用語", desc: "を調べるときによく出てくる専門用語や略語をシンプルに解説しています。" },
    { label: "の入門ロードマップ", key: "入門", desc: "をゼロから学ぶ場合に、どの順番で進めると効率的かを示した案内です。" },
    { label: "の実例・ケーススタディ", key: "実例", desc: "が実際の現場や日常でどのように役立っているかの具体例を紹介します。" },
    { label: "のよくある質問 FAQ", key: "質問", desc: "について多くの人が疑問に思いやすい点とその回答をQ&A形式で整理しました。" },
    { label: "のパフォーマンス改善", key: "改善", desc: "の効率や快適さを高めるための見直しポイントと最適化のヒントです。" },
    { label: "のセキュリティと安全性", key: "安全", desc: "を安心して利用するために意識したい保護対策やリスク管理の考え方です。" },
    { label: "のコスト・コスパ検証", key: "コスパ", desc: "にかかる手間や費用と得られる価値のバランスを冷静に整理しています。" },
    { label: "の豆知識・トリビア", key: "豆知識", desc: "にまつわる意外と知られていない小話や面白い背景知識を集めました。" },
    { label: "の設計思想とルール", key: "設計", desc: "がなぜ今の形になっているのか、背後にある設計の考え方をひもときます。" },
    { label: "のメンテナンス方法", key: "メンテナンス", desc: "を良い状態で長く保つために定期的に行いたいケアや点検の手順です。" },
    { label: "のカスタマイズ術", key: "カスタマイズ", desc: "を自分の好みや用途に合わせて調整・拡張するためのアイデア集です。" },
    { label: "の便利なショートカット・時短術", key: "時短", desc: "をより素早くスムーズにこなすための小技や効率化テクニックです。" },
    { label: "のチェックリスト", key: "チェックリスト", desc: "を進める前に確認しておきたい項目を漏れなく点検できるリストです。" },
    { label: "の関連ツール・サービス", key: "ツール", desc: "と組み合わせると相性が良い補助ツールや関連リソースを整理しています。" },
    { label: "の学習リソースまとめ", key: "学習", desc: "についてさらに理解を深めるための調べ方や学び方のポイントです。" },
    { label: "の未来予測と展望", key: "未来", desc: "がこれから数年先に向けてどう発展していく可能性があるかを考察します。" },
    { label: "の定番ベストプラクティス", key: "ベストプラクティス", desc: "で安定した成果を出すために広く支持されている王道のアプローチです。" },
    { label: "の仕様・スペックの見方", key: "仕様", desc: "に関する数値やスペック表記を正しく読み解くためのガイドです。" },
    { label: "の互換性と連携方法", key: "連携", desc: "を他の仕組みや環境とつなげて動かすときの互換性・接続ポイントです。" },
    { label: "の環境構築ガイド", key: "環境構築", desc: "を試すために必要な準備物や初期セットアップの流れをまとめています。" },
    { label: "のレビュー視点まとめ", key: "レビュー", desc: "を評価するときに確認しておきたい実用面・品質面のチェック項目です。" },
    { label: "の失敗例から学ぶコツ", key: "失敗", desc: "で起きがちな失敗パターンと、それを避けるための具体的な対策です。" },
    { label: "の図解イメージ・構造整理", key: "整理", desc: "の全体関係や流れを頭の中で整理しやすいように要点を絞って解説します。" },
    { label: "のメリットを最大化するコツ", key: "活用", desc: "の良さを日常やプロジェクトでしっかり引き出すための活用法です。" },
    { label: "の制限事項と代替案", key: "代替", desc: "では対応しにくいケースや、別の選択肢を検討するときの考え方です。" },
    { label: "の初心者向けミニ講座", key: "講座", desc: "を3分でざっくり理解できるように要点をギュッと凝縮した解説です。" },
    { label: "の深掘り解説", key: "深掘り", desc: "の基本を一通り知った人向けに、もう一段踏み込んだ視点を提供します。" },
    { label: "の分類と種類一覧", key: "種類", desc: "にどのようなタイプやバリエーションがあるのかを体系的に分類しました。" },
    { label: "の測定・評価基準", key: "評価", desc: "の良し悪しを客観的に判断するための指標やテスト方法を解説しています。" },
    { label: "の保存・バックアップ対策", key: "バックアップ", desc: "に関する大切なデータや状態を失わないための保護手順をまとめました。" },
    { label: "の軽量化・シンプル化", key: "軽量化", desc: "を無駄なくスッキリ保ち、軽快に動かすための整理テクニックです。" },
    { label: "のオフライン活用法", key: "オフライン", desc: "を通信環境に依存せず安定して使うための工夫や考え方を紹介します。" },
    { label: "のトラブル予防チェック", key: "予防", desc: "を運用する中で問題が起きる前に潰しておくための事前確認ポイントです。" },
    { label: "のトレンドワード解説", key: "トレンド", desc: "と一緒によく検索される関連キーワードの意味と背景を整理しました。" },
    { label: "のワークフロー設計", key: "ワークフロー", desc: "を日々の作業や手順に無理なく組み込むための流れを提案します。" },
    { label: "のまとめ・要点総復習", key: "まとめ", desc: "について知っておくべき重要ポイントを最後におさらいできる総括ページです。" },
    { label: "のクイックリファレンス", key: "リファレンス", desc: "に関する基本情報や関連項目をすぐ引き出せる早見表スタイルの解説です。" }
  ];

  // インデックスを初回利用時に1回だけ構築（合計 10,000件）
  let cachedIndex = null;

  function buildIndex() {
    if (cachedIndex) return cachedIndex;

    const list = [];

    // 優先データを先頭に追加
    CURATED_INDEX.forEach((item) => {
      const titleLower = item.title.toLowerCase();
      const snippetLower = item.snippet.toLowerCase();
      const kwLower = item.keywords.map((k) => k.toLowerCase());
      list.push({
        ...item,
        _title: titleLower,
        _snippet: snippetLower,
        _kw: kwLower,
        _all: `${titleLower} ${kwLower.join(" ")} ${snippetLower}`
      });
    });

    // 10,000件ちょうどになるまでシード×観点で展開
    const targetTotal = 10000;
    let seq = 1;

    for (let t = 0; t < SEED_TOPICS.length && list.length < targetTotal; t++) {
      const topic = SEED_TOPICS[t];
      const topicLower = topic.name.toLowerCase();
      const genreLower = topic.genre.toLowerCase();
      const baseTags = topic.tags.map((tag) => tag.toLowerCase());

      for (let a = 0; a < ASPECTS.length && list.length < targetTotal; a++) {
        const aspect = ASPECTS[a];
        const title = `${topic.name}${aspect.label}`;
        const snippet = `${topic.name}${aspect.desc}（ジャンル：${topic.genre}）`;
        const titleLower = title.toLowerCase();
        const aspectKeyLower = aspect.key.toLowerCase();
        const kwLower = [topicLower, aspectKeyLower, genreLower, ...baseTags];

        list.push({
          id: `nx-${seq++}`,
          title,
          url: `#${topic.slug}-${t + 1}-${a + 1}`,
          displayUrl: `nexis.local › ${topic.slug} › ${topic.name}`,
          snippet,
          keywords: kwLower,
          source: `Nexis ${topic.genre}`,
          category: "all",
          baseScore: 10 - (a % 5),
          _title: titleLower,
          _snippet: snippet.toLowerCase(),
          _kw: kwLower,
          _all: `${titleLower} ${kwLower.join(" ")}`
        });
      }
    }

    cachedIndex = list;
    return cachedIndex;
  }

  function normalizeQuery(rawQuery) {
    return String(rawQuery || "")
      .replace(/[\u3000\s]+/g, " ")
      .replace(/[！!？?。、，．]+$/g, "")
      .trim();
  }

  function buildRelatedQueries(query, matchedResults) {
    const clean = normalizeQuery(query);
    const pool = [
      `${clean} とは`,
      `${clean} 仕組み`,
      `${clean} 使い方`,
      `${clean} 比較`,
      `${clean} 注意点`
    ];

    matchedResults.slice(0, 3).forEach((r) => {
      if (r.title && r.title !== clean) {
        pool.unshift(r.title);
      }
    });

    const unique = [];
    pool.forEach((word) => {
      const w = word.trim();
      if (w && !unique.includes(w) && w.toLowerCase() !== clean.toLowerCase()) {
        unique.push(w);
      }
    });
    return unique.slice(0, 5);
  }

  window.runNexisSearch = function (rawQuery, tab = "all") {
    const query = normalizeQuery(rawQuery);
    if (!query) return;

    const startTime = performance.now();
    window.NexisState = window.NexisState || { currentQuery: "", currentTab: "all", history: [] };
    window.NexisState.currentQuery = query;
    window.NexisState.currentTab = tab;

    const index = buildIndex();
    const lowerQuery = query.toLowerCase();
    const terms = lowerQuery.split(/\s+/).filter(Boolean);

    const scoredHits = [];

    // 10,000件を高速スキャン
    for (let i = 0; i < index.length; i++) {
      const item = index[i];
      let score = 0;

      if (item._title.includes(lowerQuery)) {
        score += 40;
      } else if (item._all.includes(lowerQuery)) {
        score += 20;
      }

      if (terms.length > 1) {
        let matchedTermCount = 0;
        for (let j = 0; j < terms.length; j++) {
          const term = terms[j];
          if (item._title.includes(term)) {
            score += 14;
            matchedTermCount++;
          } else if (item._all.includes(term)) {
            score += 7;
            matchedTermCount++;
          }
        }
        if (matchedTermCount === terms.length) {
          score += 25; // 全単語一致ボーナス
        }
      }

      if (score > 0) {
        scoredHits.push({ item, score: score + (item.baseScore || 0) });
      }
    }

    // 0件のときだけ2文字部分一致で補助検索
    if (scoredHits.length === 0 && lowerQuery.length >= 2) {
      const subTerms = [];
      const compact = lowerQuery.replace(/\s+/g, "");
      for (let i = 0; i <= compact.length - 2 && subTerms.length < 6; i++) {
        subTerms.push(compact.slice(i, i + 2));
      }
      for (let i = 0; i < index.length; i++) {
        const item = index[i];
        let score = 0;
        for (let j = 0; j < subTerms.length; j++) {
          if (item._title.includes(subTerms[j])) score += 6;
        }
        if (score > 0) {
          scoredHits.push({ item, score: score + (item.baseScore || 0) });
        }
      }
    }

    scoredHits.sort((a, b) => b.score - a.score);

    const totalHits = scoredHits.length;
    const topResults =
      totalHits > 0
        ? scoredHits.slice(0, 20).map((entry) => entry.item)
        : index.slice(0, 5).map((item) => ({ ...item, badge: "おすすめ" }));

    const relatedQueries = buildRelatedQueries(query, topResults);
    const elapsedSec = ((performance.now() - startTime) / 1000).toFixed(3);

    if (typeof window.renderNexisResults === "function") {
      window.renderNexisResults({
        query,
        tab,
        results: topResults,
        relatedQueries,
        elapsedSec,
        isFallback: totalHits === 0
      });
    }
  };
})();
