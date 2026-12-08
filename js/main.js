document.addEventListener("DOMContentLoaded", () => {
  // 1. 主題初始化與切換 (LocalStorage)
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  const savedTheme = localStorage.getItem("dashboard_theme") || "dark";
  applyTheme(savedTheme);

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem("dashboard_theme", theme);
  }

  themeToggleBtn.addEventListener("click", () => {
    const current = htmlEl.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // 2. 手機版漢堡選單切換
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // 3. 分頁 (Tabs) 切換邏輯
  const tabTriggers = document.querySelectorAll("[data-tab]");
  const navButtons = document.querySelectorAll(".nav-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  function switchTab(tabName) {
    tabContents.forEach((sec) => {
      sec.classList.toggle("active", sec.id === `tab-${tabName}`);
    });

    navButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    navLinks.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  tabTriggers.forEach((el) => {
    el.addEventListener("click", () => {
      const targetTab = el.dataset.tab;
      if (targetTab) switchTab(targetTab);
    });
  });

  // 4. 首頁即時時鐘、日期與時段問候語（依照訪客當地時間）
  const homeDateEl = document.getElementById("homeDate");
  const homeClockEl = document.getElementById("homeClock");
  const homeTimezoneEl = document.getElementById("homeTimezone");
  const welcomeGreetingEl = document.getElementById("welcomeGreeting");
  const footerYearEl = document.getElementById("footerYear");

  const weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

  function updateHomeClock() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const weekday = weekdays[now.getDay()];

    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    homeDateEl.textContent = `${year} 年 ${month} 月 ${day} 日（${weekday}）`;
    homeClockEl.textContent = `${String(hours).padStart(2, "0")}:${minutes}:${seconds}`;
    footerYearEl.textContent = year;

    let greeting = "歡迎來到個人資訊儀表板";
    if (hours >= 5 && hours < 12) greeting = "早安！歡迎來到個人資訊儀表板";
    else if (hours >= 12 && hours < 18) greeting = "午安！歡迎來到個人資訊儀表板";
    else greeting = "晚安！歡迎來到個人資訊儀表板";
    welcomeGreetingEl.textContent = greeting;
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    homeTimezoneEl.textContent = `當地時區：${tz}`;
  } catch {
    homeTimezoneEl.textContent = "顯示本機當地時間";
  }

  updateHomeClock();
  setInterval(updateHomeClock, 1000);
});