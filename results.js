(function () {
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderWelcome() {
    const resultsEl = document.getElementById("resultsContainer");
    const relatedEl = document.getElementById("relatedContainer");
    if (!resultsEl || !relatedEl) return;

    const starters = ["Nexis", "iPhone 17", "GitHub Pages", "プログラミング", "宇宙"];
    resultsEl.innerHTML = `
      <div class="welcome-card">
        <div class="welcome-title">Nexis Search Service</div>
        <div class="welcome-text">調べたいキーワードを入力して「検索」を押してください。タップですぐ試せるキーワードはこちら：</div>
        <div class="quick-chips">
          ${starters
            .map((word) => `<button type="button" class="quick-chip" data-query="${escapeHtml(word)}">${escapeHtml(word)}</button>`)
            .join("")}
        </div>
      </div>
    `;
    relatedEl.innerHTML = "";

    resultsEl.querySelectorAll(".quick-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof window.setNexisSearchQuery === "function") {
          window.setNexisSearchQuery(btn.dataset.query, true);
        }
      });
    });
  }

  window.renderNexisError = function (query, message) {
    const resultsEl = document.getElementById("resultsContainer");
    const relatedEl = document.getElementById("relatedContainer");
    if (relatedEl) relatedEl.innerHTML = "";
    if (!resultsEl) return;

    resultsEl.innerHTML = `
      <div class="status-box">
        <div>「${escapeHtml(query)}」の検索中に問題が発生しました。</div>
        <div style="margin-top:6px;font-size:12px;">${escapeHtml(message)}</div>
      </div>
    `;
  };

  window.renderNexisResults = function ({ query, tab, results, relatedQueries, elapsedSec, isFallback }) {
    const resultsEl = document.getElementById("resultsContainer");
    const relatedEl = document.getElementById("relatedContainer");
    if (!resultsEl || !relatedEl) return;

    const noteText = isFallback
      ? "直接一致する項目が少なかったため、関連度の高いインデックスを表示しています。"
      : `「<strong>${escapeHtml(query)}</strong>」の検索結果：${results.length}件`;

    const listHtml = `
      <div class="results-list">
        ${results
          .map(
            (item) => `
              <article class="result-card">
                <div class="result-body">
                  <div class="result-source-row">
                    <span class="source-pill">${escapeHtml(item.source || "Nexis")}</span>
                    ${item.badge ? `<span class="badge-pill">${escapeHtml(item.badge)}</span>` : ""}
                    <span class="result-url">${escapeHtml(item.displayUrl || item.url)}</span>
                  </div>
                  <a class="result-title-link" href="${escapeHtml(item.url)}" rel="noopener noreferrer">
                    ${escapeHtml(item.title)}
                  </a>
                  <p class="result-snippet">${escapeHtml(item.snippet || "")}</p>
                </div>
              </article>
            `
          )
          .join("")}
      </div>
    `;

    resultsEl.innerHTML = `
      <div class="search-meta-bar">
        <span>${noteText}</span>
        <span>${escapeHtml(elapsedSec)} 秒</span>
      </div>
      ${listHtml}
    `;

    if (Array.isArray(relatedQueries) && relatedQueries.length > 0) {
      relatedEl.innerHTML = `
        <section class="related-section" aria-label="他の人はこちらも検索">
          <h2 class="related-heading">他の人はこちらも検索</h2>
          <div class="related-list">
            ${relatedQueries
              .map(
                (rq) => `
                  <button type="button" class="related-item-btn" data-query="${escapeHtml(rq)}">
                    <span>🔍 ${escapeHtml(rq)}</span>
                    <span>›</span>
                  </button>
                `
              )
              .join("")}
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
    } else {
      relatedEl.innerHTML = "";
    }
  };

  window.showNexisHistory = function () {
    const resultsEl = document.getElementById("resultsContainer");
    const relatedEl = document.getElementById("relatedContainer");
    if (!resultsEl) return;
    if (relatedEl) relatedEl.innerHTML = "";

    const history = (window.NexisState && window.NexisState.history) || [];
    if (history.length === 0) {
      resultsEl.innerHTML = `<div class="status-box">まだ検索履歴はありません。</div>`;
      return;
    }

    resultsEl.innerHTML = `
      <div class="history-panel">
        <div class="history-header">
          <h2 class="related-heading" style="margin:0;">最近の検索履歴</h2>
          <button type="button" class="history-clear-btn" id="clearAllHistoryBtn">履歴を削除</button>
        </div>
        <div class="related-list">
          ${history
            .map(
              (h) => `
                <button type="button" class="related-item-btn" data-query="${escapeHtml(h)}">
                  <span>🕒 ${escapeHtml(h)}</span>
                  <span>›</span>
                </button>
              `
            )
            .join("")}
        </div>
      </div>
    `;

    resultsEl.querySelectorAll(".related-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof window.setNexisSearchQuery === "function") {
          window.setNexisSearchQuery(btn.dataset.query, true);
        }
      });
    });

    const clearBtn = document.getElementById("clearAllHistoryBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        window.NexisState.history = [];
        localStorage.removeItem("nexis_search_history");
        window.showNexisHistory();
      });
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderWelcome);
  } else {
    renderWelcome();
  }
})();
