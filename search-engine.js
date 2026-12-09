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
