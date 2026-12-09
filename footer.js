(function () {
  function syncThemeButtonText() {
    const btn = document.getElementById("footerThemeToggleBtn");
    if (!btn) return;
    const isDark = document.body.classList.contains("dark-mode");
    btn.textContent = isDark ? "ダークモード: オン" : "ダークモード: オフ";
  }

  window.updateFooterThemeLabel = syncThemeButtonText;

  document.addEventListener("DOMContentLoaded", () => {
    const footerEl = document.getElementById("nexisFooter");
    if (!footerEl) return;

    footerEl.innerHTML = `
      <div class="footer-inner">
        <div class="footer-region-row">
          <span class="footer-region-label">日本</span>
          <button type="button" class="footer-theme-btn" id="footerThemeToggleBtn">ダークモード: オフ</button>
        </div>

        <div class="footer-links-row">
          <button type="button" class="footer-action-link" id="footerHelpBtn">ヘルプ</button>
          <a class="footer-link" href="./README.md" target="_blank" rel="noopener">プライバシー・免責事項</a>
          <a class="footer-link" href="./LICENSE.md" target="_blank" rel="noopener">利用規約・ライセンス</a>
        </div>

        <div class="footer-notice">
          ※本ソフトウェアおよび関連コンテンツの一部にAIを使っています。検索結果は自前インデックスをもとに表示されます。
        </div>
        <div class="footer-copyright">
          Nexis Search Service · Copyright (c) 2026 lazy-commit-ny. All rights reserved.
        </div>
      </div>
    `;

    syncThemeButtonText();

    const themeBtn = document.getElementById("footerThemeToggleBtn");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        if (typeof window.toggleNexisDarkMode === "function") {
          window.toggleNexisDarkMode();
        }
      });
    }

    const helpBtn = document.getElementById("footerHelpBtn");
    if (helpBtn) {
      helpBtn.addEventListener("click", () => {
        alert(
          "【Nexis Search Service 使い方】\n" +
          "1. 検索バーにキーワードを入力して「検索」を押します。\n" +
          "2. 上部のタブで表示を切り替えることができます。\n" +
          "3. 「他の人はこちらも検索」や左上メニューの「検索履歴」から再検索できます。"
        );
      });
    }
  });
})();
