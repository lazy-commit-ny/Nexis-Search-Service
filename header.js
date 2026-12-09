window.NexisState = window.NexisState || {
  currentQuery: "",
  currentTab: "all",
  history: (function () {
    try {
      return JSON.parse(localStorage.getItem("nexis_search_history") || "[]");
    } catch (_) {
      return [];
    }
  })()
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

  try {
    if (localStorage.getItem("nexis_dark_mode") === "true") {
      document.body.classList.add("dark-mode");
    }
  } catch (_) {}

  function openDrawer() {
    if (!sideDrawer || !drawerBackdrop) return;
    sideDrawer.classList.add("open");
    drawerBackdrop.classList.add("open");
    sideDrawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    if (!sideDrawer || !drawerBackdrop) return;
    sideDrawer.classList.remove("open");
    drawerBackdrop.classList.remove("open");
    sideDrawer.setAttribute("aria-hidden", "true");
  }

  if (menuBtn) menuBtn.addEventListener("click", openDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener("click", closeDrawer);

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

  window.toggleNexisDarkMode = function () {
    const isDark = document.body.classList.toggle("dark-mode");
    try {
      localStorage.setItem("nexis_dark_mode", isDark ? "true" : "false");
    } catch (_) {}
    if (typeof window.updateFooterThemeLabel === "function") {
      window.updateFooterThemeLabel();
    }
  };

  if (drawerThemeBtn) {
    drawerThemeBtn.addEventListener("click", () => {
      window.toggleNexisDarkMode();
      closeDrawer();
    });
  }

  if (drawerHomeBtn) {
    drawerHomeBtn.addEventListener("click", () => {
      closeDrawer();
      window.location.href = "./";
    });
  }

  if (drawerHistoryBtn) {
    drawerHistoryBtn.addEventListener("click", () => {
      closeDrawer();
      if (typeof window.showNexisHistory === "function") {
        window.showNexisHistory();
      }
    });
  }

  if (infoBtn) {
    infoBtn.addEventListener("click", () => {
      alert("Nexis Search Service\n独立型Web検索インターフェース\n※本ソフトウェアおよび関連コンテンツの一部にAIを使っています。");
    });
  }
});
