window.NexisState = {
  currentQuery: "",
  currentTab: "all",
  history: JSON.parse(localStorage.getItem("nexis_search_history") || "[]")
};

document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menuBtn");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const sideDrawer = document.getElementById("sideDrawer");
  const tabButtons = document.querySelectorAll(".tab-item");
  const drawerThemeBtn = document.getElementById("drawerThemeBtn");
  const drawerHomeBtn = document.getElementById("drawerHomeBtn");
  const drawerHistoryBtn = document.getElementById("drawerHistoryBtn");
  const infoBtn = document.getElementById("infoBtn");

  // 保存済みダークモードの復元
  if (localStorage.getItem("nexis_dark_mode") === "true") {
    document.body.classList.add("dark-mode");
  }

  function openDrawer() {
    sideDrawer.classList.add("open");
    drawerBackdrop.classList.add("open");
    sideDrawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    sideDrawer.classList.remove("open");
    drawerBackdrop.classList.remove("open");
    sideDrawer.setAttribute("aria-hidden", "true");
  }

  menuBtn.addEventListener("click", openDrawer);
  closeDrawerBtn.addEventListener("click", closeDrawer);
  drawerBackdrop.addEventListener("click", closeDrawer);

  // カテゴリタブ切り替え
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      window.NexisState.currentTab = btn.dataset.tab;
      if (window.NexisState.currentQuery && typeof window.runNexisSearch === "function") {
        window.runNexisSearch(window.NexisState.currentQuery, window.NexisState.currentTab);
      }
    });
  });

  // ダークモード切替（フッターからも呼べるようにグローバル関数化）
  window.toggleNexisDarkMode = function () {
    const isDark = document.body.classList.toggle("dark-mode");
    localStorage.setItem("nexis_dark_mode", isDark ? "true" : "false");
    if (typeof window.updateFooterThemeLabel === "function") {
      window.updateFooterThemeLabel();
    }
  };

  drawerThemeBtn.addEventListener("click", () => {
    window.toggleNexisDarkMode();
    closeDrawer();
  });

  drawerHomeBtn.addEventListener("click", () => {
    closeDrawer();
    window.location.href = "./";
  });

  drawerHistoryBtn.addEventListener("click", () => {
    closeDrawer();
    if (typeof window.showNexisHistory === "function") {
      window.showNexisHistory();
    }
  });

  infoBtn.addEventListener("click", () => {
    alert("Nexis Search Service (Beta)\nクライアントサイドWeb検索インターフェース\n※本ソフトウェアおよび関連コンテンツの一部にAIを使っています。");
  });
});
