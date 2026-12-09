(function () {
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fallbackSearchAndRender(query) {
    const resultsEl = document.getElementById("resultsContainer");
    const relatedEl = document.getElementById("relatedContainer");
    if (!resultsEl) return;

    const sampleItems = [
      {
        title: `${query} についての検索結果`,
        url: "#nexis-result-1",
        displayUrl: "nexis.local › search",
        snippet: `「${query}」に関連する情報を整理しました。Nexis Search Service の独自検索エンジンで表示しています。`
      },
      {
        title: `${query} の仕組みとポイント`,
        url: "#nexis-result-2",
        displayUrl: "nexis.local › guide",
        snippet: `「${query}」を調べるときに押さえておきたい基礎知識と関連トピックです。`
      }
    ];

    resultsEl.innerHTML = `
      <div class="search-meta-bar">
        <span>「<strong>${escapeHtml(query)}</strong>」の検索結果：${sampleItems.length}件</span>
        <span>0.002 秒</span>
      </div>
      <div class="results-list">
        ${sampleItems
          .map(
            (item) => `
              <article class="result-card">
                <div class="result-body">
                  <div class="result-source-row">
                    <span class="source-pill">Nexis</span>
                    <span class="result-url">${escapeHtml(item.displayUrl)}</span>
                  </div>
                  <a class="result-title-link" href="${escapeHtml(item.url)}">${escapeHtml(item.title)}</a>
                  <p class="result-snippet">${escapeHtml(item.snippet)}</p>
                </div>
              </article>
            `
          )
          .join("")}
      </div>
    `;

    if (relatedEl) {
      relatedEl.innerHTML = `
        <section class="related-section" aria-label="他の人はこちらも検索">
          <h2 class="related-heading">他の人はこちらも検索</h2>
          <div class="related-list">
            <button type="button" class="related-item-btn" data-query="${escapeHtml(query + " とは")}">
              <span>🔍 ${escapeHtml(query + " とは")}</span>
              <span>›</span>
            </button>
            <button type="button" class="related-item-btn" data-query="${escapeHtml(query + " 使い方")}">
              <span>🔍 ${escapeHtml(query + " 使い方")}</span>
              <span>›</span>
            </button>
          </div>
        </section>
      `;

      relatedEl.querySelectorAll(".related-item-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (typeof window.setNexisSearchQuery === "function") {
            window.setNexisSearchQuery(btn.dataset.query, true);
          }
        });
      });
    }
  }

  function initSearchBar() {
    const form = document.getElementById("nexisSearchForm");
    const input = document.getElementById("nexisSearchInput");
    const clearBtn = document.getElementById("nexisClearBtn");
    const submitBtn = document.getElementById("nexisSubmitBtn");
    const suggestionsEl = document.getElementById("nexisSuggestions");
    if (!input) return;

    const sampleQueries = [
      "Nexis",
      "iPhone 17",
      "GitHub Pages",
      "プログラミング",
      "宇宙"
    ];

    function syncClearButton() {
      if (!clearBtn) return;
      if (input.value.trim().length > 0) {
        clearBtn.classList.add("visible");
      } else {
        clearBtn.classList.remove("visible");
      }
    }

    function saveHistory(query) {
      try {
        window.NexisState = window.NexisState || { currentQuery: "", currentTab: "all", history: [] };
        const history = Array.isArray(window.NexisState.history) ? window.NexisState.history : [];
        const nextHistory = [query, ...history.filter((item) => item !== query)].slice(0, 15);
        window.NexisState.history = nextHistory;
        localStorage.setItem("nexis_search_history", JSON.stringify(nextHistory));
      } catch (_) {}
    }

    function closeSuggestions() {
      if (suggestionsEl) suggestionsEl.classList.remove("open");
    }

    function renderSuggestions() {
      if (!suggestionsEl) return;
      const val = input.value.trim().toLowerCase();
      const history = (window.NexisState && window.NexisState.history) || [];

      const items = [];
      history.forEach((q) => {
        if (!val || q.toLowerCase().includes(val)) {
          items.push({ text: q, tag: "履歴" });
        }
      });
      sampleQueries.forEach((q) => {
        if ((!val || q.toLowerCase().includes(val)) && !items.some((i) => i.text === q)) {
          items.push({ text: q, tag: "候補" });
        }
      });

      const sliced = items.slice(0, 6);
      if (sliced.length === 0) {
        closeSuggestions();
        return;
      }

      suggestionsEl.innerHTML = sliced
        .map(
          (item) => `
            <button type="button" class="suggestion-item" data-query="${escapeHtml(item.text)}">
              <span class="suggestion-label">${escapeHtml(item.text)}</span>
              <span class="suggestion-tag">${escapeHtml(item.tag)}</span>
            </button>
          `
        )
        .join("");

      suggestionsEl.classList.add("open");
    }

    function executeSearch(rawQuery) {
      const query = (rawQuery || "").trim();
      if (!query) {
        input.focus();
        return;
      }

      input.value = query;
      syncClearButton();
      closeSuggestions();
      saveHistory(query);

      window.NexisState = window.NexisState || { currentQuery: "", currentTab: "all", history: [] };
      window.NexisState.currentQuery = query;

      if (typeof window.runNexisSearch === "function") {
        window.runNexisSearch(query, window.NexisState.currentTab || "all");
      } else {
        fallbackSearchAndRender(query);
      }
    }

    window.setNexisSearchQuery = function (query, autoRun = true) {
      input.value = query;
      syncClearButton();
      if (autoRun) {
        executeSearch(query);
      }
    };

    input.addEventListener("focus", renderSuggestions);
    input.addEventListener("input", () => {
      syncClearButton();
      renderSuggestions();
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        input.value = "";
        syncClearButton();
        renderSuggestions();
        input.focus();
      });
    }

    if (suggestionsEl) {
      suggestionsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".suggestion-item");
        if (!btn) return;
        executeSearch(btn.dataset.query);
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        executeSearch(input.value);
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener("click", (e) => {
        e.preventDefault();
        executeSearch(input.value);
      });
    }

    document.querySelectorAll(".quick-chip[data-query]").forEach((chip) => {
      chip.addEventListener("click", () => {
        executeSearch(chip.dataset.query);
      });
    });

    document.addEventListener("click", (e) => {
      if (form && !form.contains(e.target) && (!suggestionsEl || !suggestionsEl.contains(e.target))) {
        closeSuggestions();
      }
    });

    syncClearButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSearchBar);
  } else {
    initSearchBar();
  }
})();
