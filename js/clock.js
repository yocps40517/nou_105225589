document.addEventListener("DOMContentLoaded", () => {
  // 1. 當地即時時鐘
  const toolDateDisplay = document.getElementById("toolDateDisplay");
  const toolTimeDisplay = document.getElementById("toolTimeDisplay");
  const toolTzDisplay = document.getElementById("toolTzDisplay");
  const weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

  function updateToolClock() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const w = weekdays[now.getDay()];

    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");

    toolDateDisplay.textContent = `${y} 年 ${m} 月 ${d} 日 ${w}`;
    toolTimeDisplay.textContent = `${hh}:${mm}:${ss}`;
  }

  try {
    toolTzDisplay.textContent = `系統偵測時區：${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
  } catch {
    toolTzDisplay.textContent = "顯示當地時間";
  }

  updateToolClock();
  setInterval(updateToolClock, 1000);

  // 2. 碼表 (Stopwatch)
  const swDisplay = document.getElementById("stopwatchDisplay");
  const swStartBtn = document.getElementById("swStartBtn");
  const swLapBtn = document.getElementById("swLapBtn");
  const swResetBtn = document.getElementById("swResetBtn");
  const swLapList = document.getElementById("swLapList");

  let swRunning = false;
  let swStartTime = 0;
  let swElapsed = 0;
  let swInterval = null;
  let lapCount = 0;

  function formatStopwatch(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    const centiseconds = String(Math.floor((ms % 1000) / 10)).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}.${centiseconds}`;
  }

  swStartBtn.addEventListener("click", () => {
    if (!swRunning) {
      swRunning = true;
      swStartTime = Date.now() - swElapsed;
      swInterval = setInterval(() => {
        swElapsed = Date.now() - swStartTime;
        swDisplay.textContent = formatStopwatch(swElapsed);
      }, 30);
      swStartBtn.textContent = "暫停";
      swLapBtn.disabled = false;
    } else {
      swRunning = false;
      clearInterval(swInterval);
      swStartBtn.textContent = "繼續";
      swLapBtn.disabled = true;
    }
  });

  swLapBtn.addEventListener("click", () => {
    if (!swRunning) return;
    lapCount += 1;
    const li = document.createElement("li");
    li.innerHTML = `<span>計圈 #${lapCount}</span><span>${formatStopwatch(swElapsed)}</span>`;
    swLapList.prepend(li);
  });

  swResetBtn.addEventListener("click", () => {
    swRunning = false;
    clearInterval(swInterval);
    swElapsed = 0;
    lapCount = 0;
    swDisplay.textContent = "00:00:00.00";
    swStartBtn.textContent = "開始";
    swLapBtn.disabled = true;
    swLapList.innerHTML = "";
  });

  // 3. 倒數計時器 (Countdown)
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");
  const cdDisplay = document.getElementById("countdownDisplay");
  const cdStartBtn = document.getElementById("cdStartBtn");
  const cdPauseBtn = document.getElementById("cdPauseBtn");
  const cdResetBtn = document.getElementById("cdResetBtn");
  const cdMessage = document.getElementById("cdMessage");

  let cdRemainingSeconds = 300;
  let cdInterval = null;
  let cdRunning = false;

  function formatCountdown(sec) {
    const h = String(Math.floor(sec / 3600)).padStart(2, "0");
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  }

  function syncCountdownFromInputs() {
    const h = Math.max(0, parseInt(cdHours.value, 10) || 0);
    const m = Math.max(0, parseInt(cdMinutes.value, 10) || 0);
    const s = Math.max(0, parseInt(cdSeconds.value, 10) || 0);
    cdRemainingSeconds = h * 3600 + m * 60 + s;
    cdDisplay.textContent = formatCountdown(cdRemainingSeconds);
  }

  [cdHours, cdMinutes, cdSeconds].forEach((input) => {
    input.addEventListener("change", () => {
      if (!cdRunning) syncCountdownFromInputs();
    });
  });

  cdStartBtn.addEventListener("click", () => {
    if (cdRunning) return;
    if (cdRemainingSeconds <= 0) syncCountdownFromInputs();
    if (cdRemainingSeconds <= 0) {
      cdMessage.textContent = "請先設定大於 0 的倒數時間！";
      return;
    }

    cdMessage.textContent = "";
    cdRunning = true;
    cdStartBtn.disabled = true;
    cdPauseBtn.disabled = false;

    cdInterval = setInterval(() => {
      cdRemainingSeconds -= 1;
      cdDisplay.textContent = formatCountdown(cdRemainingSeconds);

      if (cdRemainingSeconds <= 0) {
        clearInterval(cdInterval);
        cdRunning = false;
        cdStartBtn.disabled = false;
        cdPauseBtn.disabled = true;
        cdMessage.textContent = "⏰ 倒數時間到！";
      }
    }, 1000);
  });

  cdPauseBtn.addEventListener("click", () => {
    clearInterval(cdInterval);
    cdRunning = false;
    cdStartBtn.disabled = false;
    cdPauseBtn.disabled = true;
  });

  cdResetBtn.addEventListener("click", () => {
    clearInterval(cdInterval);
    cdRunning = false;
    cdStartBtn.disabled = false;
    cdPauseBtn.disabled = true;
    cdMessage.textContent = "";
    syncCountdownFromInputs();
  });
});