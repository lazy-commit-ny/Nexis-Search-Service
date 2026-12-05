(function () {
  function normalizeQuery(rawQuery) {
    return String(rawQuery || "")
      .replace(/[\u3000\s]+/g, " ")
      .replace(/[！!？?。、，．]+$/g, "")
      .trim();
  }

  function extractTerms(query) {
    return normalizeQuery(query)
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 0);
  }

  // Wikipedia日本語版 API から検索結果を取得
  async function fetchWikipediaResults(query, limit = 8) {
    const encoded = encodeURIComponent(query);
    const url = `https://ja.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encoded}&srlimit=${limit}&format=json&origin=*`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Wikipedia API error: ${res.status}`);
    }

    const data = await res.json();
    const searchItems = (data && data.query && data.query.search) || [];

    return searchItems.map((item, idx) => {
      const cleanSnippet = String(item.snippet || "")
        .replace(/<[^>]+>/g, "")
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&amp;/g, "&");

      const pageUrl = `https://ja.wikipedia.org/wiki/${encodeURIComponent(item.title)}`;
      return {
        id: `wiki-${item.pageid || idx}`,
        title: item.title,
        url: pageUrl,
        displayUrl: `ja.wikipedia.org › wiki › ${item.title}`,
        snippet: cleanSnippet || `${item.title} に関する百科事典記事です。`,
        source: "Wikipedia",
        category: "web",
        rawScore: Math.max(1, 10 - idx)
      };
    });
  }

  // Wikipedia PageImages / Summary でサムネイル付き情報を補完
  async function fetchWikipediaSummary(title) {
    const encoded = encodeURIComponent(title);
    const url = `https://ja.wikipedia.org/api/rest_v1/page/summary/${encoded}`;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      return {
        title: data.title || title,
        extract: data.extract || "",
        thumbnail: data.thumbnail && data.thumbnail.source ? data.thumbnail.source : "",
        url: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) ||
             `https://ja.wikipedia.org/wiki/${encoded}`
      };
    } catch (_) {
      return null;
    }
  }

  // DuckDuckGo Instant Answer API から補足情報を取得
  async function fetchDuckDuckGoResults(query) {
    const encoded = encodeURIComponent(query);
    const url = `https://api.duckduckgo.com/?q=${encoded}&format=json&no_html=1&skip_disambig=1`;

    try {
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      const results = [];

      if (data.AbstractText && data.AbstractURL) {
        results.push({
          id: `ddg-main-${encodeURIComponent(data.AbstractURL)}`,
          title: data.Heading || query,
          url: data.AbstractURL,
          displayUrl: data.AbstractURL.replace(/^https?:\/\//, ""),
          snippet: data.AbstractText,
          source: data.AbstractSource || "DuckDuckGo",
          category: "web",
          thumbnail: data.Image ? (data.Image.startsWith("http") ? data.Image : `https://duckduckgo.com${data.Image}`) : "",
          rawScore: 8
        });
      }

      const related = Array.isArray(data.RelatedTopics) ? data.RelatedTopics : [];
      related.slice(0, 5).forEach((topic, idx) => {
        if (topic && topic.FirstURL && topic.Text) {
          results.push({
            id: `ddg-rel-${idx}-${encodeURIComponent(topic.FirstURL)}`,
            title: topic.Text.split(" - ")[0].slice(0, 60),
            url: topic.FirstURL,
            displayUrl: topic.FirstURL.replace(/^https?:\/\//, ""),
            snippet: topic.Text,
            source: "DuckDuckGo",
            category: "web",
            rawScore: Math.max(1, 5 - idx)
          });
        }
      });

      return results;
    } catch (_) {
      return [];
    }
  }

  // Nexis 独自スコアリング（キーワード一致度・抜粋の充実度・ソース評価）
  function scoreAndRankResults(items, query, tab) {
    const terms = extractTerms(query);
    const lowerQuery = query.toLowerCase();
    const seenUrls = new Set();

    const uniqueItems = items.filter((item) => {
      if (!item.url || seenUrls.has(item.url)) return false;
      seenUrls.add(item.url);
      return true;
    });

    const scored = uniqueItems.map((item) => {
      let score = item.rawScore || 0;
      const titleLower = String(item.title || "").toLowerCase();
      const snippetLower = String(item.snippet || "").toLowerCase();

      if (titleLower === lowerQuery) score += 25;
      else if (titleLower.includes(lowerQuery)) score += 12;

      if (snippetLower.includes(lowerQuery)) score += 6;

      terms.forEach((term) => {
        if (titleLower.includes(term)) score += 8;
        if (snippetLower.includes(term)) score += 3;
      });

      if (item.snippet && item.snippet.length >= 40) score += 2;
      if (item.thumbnail) score += 2;

      return { ...item, score };
    });

    scored.sort((a, b) => b.score - a.score);

    // タブに応じたフィルタリング（AIモード前段階のベース対応）
    if (tab === "images") {
      const withThumb = scored.filter((item) => Boolean(item.thumbnail));
      return withThumb.length > 0 ? withThumb : scored.slice(0, 6);
    }

    if (tab === "videos") {
      return scored.map((item) => ({
        ...item,
        badge: "動画検索ヒント",
        snippet: `${item.snippet}（関連動画や解説情報を探すときの参考ソースです）`
      }));
    }

    if (tab === "news") {
      return scored.map((item) => ({
        ...item,
        badge: "トピック情報",
        snippet: item.snippet
      }));
    }

    return scored;
  }

  // 「他の人はこちらも検索」用の関連キーワードを生成
  function buildRelatedQueries(query, results) {
    const clean = normalizeQuery(query);
    const candidates = [
      `${clean} とは`,
      `${clean} 意味`,
      `${clean} 使い方`,
      `${clean} 仕組み`,
      `${clean} 歴史`,
      `${clean} 比較`
    ];

    results.slice(0, 4).forEach((r) => {
      if (r.title && r.title.toLowerCase() !== clean.toLowerCase()) {
        candidates.push(r.title);
      }
    });

    const unique = [];
    candidates.forEach((c) => {
      const trimmed = c.trim();
      if (trimmed && !unique.includes(trimmed) && trimmed.toLowerCase() !== clean.toLowerCase()) {
        unique.push(trimmed);
      }
    });

    return unique.slice(0, 6);
  }

  // 外部から呼び出すメイン検索関数
  window.runNexisSearch = async function (rawQuery, tab = "all") {
    const query = normalizeQuery(rawQuery);
    if (!query) return;

    const startTime = performance.now();
    window.NexisState.currentQuery = query;
    window.NexisState.currentTab = tab;

    if (typeof window.renderNexisLoading === "function") {
      window.renderNexisLoading(query, tab);
    }

    try {
      const [wikiList, ddgList] = await Promise.all([
        fetchWikipediaResults(query, 8).catch(() => []),
        fetchDuckDuckGoResults(query).catch(() => [])
      ]);

      // 上位3件のWikipedia記事はサマリー＆サムネイルを取得して充実させる
      const topWikiTitles = wikiList.slice(0, 3).map((item) => item.title);
      const summaries = await Promise.all(topWikiTitles.map((t) => fetchWikipediaSummary(t)));

      const summaryMap = new Map();
      summaries.forEach((s) => {
        if (s && s.title) {
          summaryMap.set(s.title, s);
        }
      });

      const enrichedWiki = wikiList.map((item) => {
        const sum = summaryMap.get(item.title);
        if (!sum) return item;
        return {
          ...item,
          snippet: sum.extract || item.snippet,
          thumbnail: sum.thumbnail || "",
          url: sum.url || item.url
        };
      });

      const combined = [...enrichedWiki, ...ddgList];
      const rankedResults = scoreAndRankResults(combined, query, tab);
      const relatedQueries = buildRelatedQueries(query, rankedResults);
      const elapsedSec = ((performance.now() - startTime) / 1000).toFixed(2);

      if (typeof window.renderNexisResults === "function") {
        window.renderNexisResults({
          query,
          tab,
          results: rankedResults,
          relatedQueries,
          elapsedSec
        });
      }
    } catch (err) {
      if (typeof window.renderNexisError === "function") {
        window.renderNexisError(query, err && err.message ? err.message : "検索中にエラーが発生しました。");
      }
    }
  };
})();
