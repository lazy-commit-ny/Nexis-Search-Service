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

  function decodeUrlSafe(rawUrl) {
    try {
      return decodeURIComponent(rawUrl);
    } catch (_) {
      return rawUrl;
    }
  }

  function scoreByUrlAndContent(item, lowerQuery, terms) {
    const titleLower = String(item.title || "").toLowerCase();
    const snippetLower = String(item.snippet || "").toLowerCase();
    const urlLower = decodeUrlSafe(String(item.url || "")).toLowerCase();
    const displayUrlLower = decodeUrlSafe(String(item.displayUrl || "")).toLowerCase();
    const kwLower = Array.isArray(item.keywords)
      ? decodeUrlSafe(item.keywords.join(" ")).toLowerCase()
      : "";

    const contentText = `${titleLower} ${snippetLower} ${kwLower}`;
    const urlText = `${urlLower} ${displayUrlLower}`;

    let contentScore = 0;
    let urlScore = 0;

    // フレーズ全体の一致（内容・URLそれぞれ評価）
    if (titleLower.includes(lowerQuery)) contentScore += 28;
    if (snippetLower.includes(lowerQuery)) contentScore += 14;
    if (kwLower.includes(lowerQuery)) contentScore += 10;

    if (urlText.includes(lowerQuery)) urlScore += 12;

    // 単語単位の一致
    let matchedTerms = 0;
    for (let i = 0; i < terms.length; i++) {
      const term = terms[i];
      if (term.length < 2) continue;

      let termHit = false;
      if (titleLower.includes(term)) {
        contentScore += 12;
        termHit = true;
      }
      if (snippetLower.includes(term)) {
        contentScore += 6;
        termHit = true;
      }
      if (kwLower.includes(term)) {
        contentScore += 5;
        termHit = true;
      }
      if (urlText.includes(term)) {
        urlScore += 5;
        termHit = true;
      }
      if (termHit) matchedTerms++;
    }

    if (terms.length > 1 && matchedTerms === terms.length) {
      contentScore += 15;
    }

    // URL・内容の両方にヒットした場合は少し加点して総合力を評価
    const bothBonus = contentScore > 0 && urlScore > 0 ? 8 : 0;
    const totalScore = contentScore + urlScore + bothBonus;

    return { totalScore, contentScore, urlScore };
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
        const { totalScore, contentScore, urlScore } = scoreByUrlAndContent(
          item,
          lowerQuery,
          terms
        );
        if (totalScore > 0) {
          scored.push({
            item: {
              ...item,
              score: totalScore,
              contentScore,
              urlScore
            },
            score: totalScore
          });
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
