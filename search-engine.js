(function () {
  const REAL_STARTER_INDEX = [
    {
      title: "iPhone・ガジェットレビュー記事一覧",
      url: "https://iphoneapple.hatenablog.com/",
      displayUrl: "iphoneapple.hatenablog.com",
      snippet: "iPhoneやApple製品・ガジェットに関するレビューやチェックポイントをまとめたブログです。",
      keywords: ["iphone", "apple", "ガジェット", "スマホ", "レビュー", "ブログ"],
      source: "iphoneapple.hatenablog.com"
    },
    {
      title: "GitHub Pages ドキュメント",
      url: "https://docs.github.com/ja/pages",
      displayUrl: "docs.github.com › ja › pages",
      snippet: "GitHub リポジトリから静的Webサイトを公開・運用するための公式ドキュメントです。",
      keywords: ["github", "github pages", "静的サイト", "公開", "ホスティング", "docs"],
      source: "docs.github.com"
    },
    {
      title: "検索エンジン - Wikipedia",
      url: "https://ja.wikipedia.org/wiki/%E6%A4%9C%E7%B4%A2%E3%82%A8%E3%83%B3%E3%82%B8%E3%83%B3",
      displayUrl: "ja.wikipedia.org › wiki › 検索エンジン",
      snippet: "情報検索システムやWeb検索エンジンの仕組み・歴史・技術要素に関する解説ページです。",
      keywords: ["検索エンジン", "検索", "インデックス", "クローラー", "wikipedia"],
      source: "ja.wikipedia.org"
    }
  ];

  let cachedData = null;
  let loadingPromise = null;

  function loadCrawledIndex() {
    if (cachedData) return Promise.resolve(cachedData);
    if (loadingPromise) return loadingPromise;

    loadingPromise = fetch("./index-data.json", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("index-data.json not found");
        return res.json();
      })
      .then((list) => {
        const valid = Array.isArray(list)
          ? list.filter(
              (item) =>
                item &&
                typeof item.url === "string" &&
                /^https?:\/\//i.test(item.url) &&
                !/nexis\.local/i.test(item.url)
            )
          : [];
        cachedData = valid.length > 0 ? valid : REAL_STARTER_INDEX;
        return cachedData;
      })
      .catch(() => {
        cachedData = REAL_STARTER_INDEX;
        return cachedData;
      })
      .finally(() => {
        loadingPromise = null;
      });

    return loadingPromise;
  }

  function normalizeQuery(rawQuery) {
    return String(rawQuery || "")
      .replace(/[\u3000\s]+/g, " ")
      .replace(/[！!？?。、，．]+$/g, "")
      .trim();
  }

  function buildRelatedQueries(query, matchedResults) {
    const clean = normalizeQuery(query);
    const pool = [`${clean} とは`, `${clean} 使い方`, `${clean} 仕組み`];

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

    loadCrawledIndex().then((index) => {
      const lowerQuery = query.toLowerCase();
      const terms = lowerQuery.split(/\s+/).filter(Boolean);

      const scored = [];
      for (let i = 0; i < index.length; i++) {
        const item = index[i];
        const titleLower = String(item.title || "").toLowerCase();
        const snippetLower = String(item.snippet || "").toLowerCase();
        const urlLower = String(item.url || "").toLowerCase();
        const kwLower = Array.isArray(item.keywords)
          ? item.keywords.map((k) => String(k).toLowerCase()).join(" ")
          : "";
        const hay = `${titleLower} ${snippetLower} ${urlLower} ${kwLower}`;

        let score = 0;
        if (titleLower.includes(lowerQuery)) score += 30;
        if (hay.includes(lowerQuery)) score += 15;

        for (let j = 0; j < terms.length; j++) {
          const t = terms[j];
          if (titleLower.includes(t)) score += 10;
          if (hay.includes(t)) score += 5;
        }

        if (score > 0) {
          scored.push({ item, score });
        }
      }

      scored.sort((a, b) => b.score - a.score);

      const hits = scored.map((s) => s.item);
      const finalResults = hits.length > 0 ? hits.slice(0, 20) : index.slice(0, 10);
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
    });
  };
})();
