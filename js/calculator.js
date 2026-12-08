document.addEventListener("DOMContentLoaded", () => {
  // 子分頁切換
  const subTabBtns = document.querySelectorAll(".sub-tab-btn");
  const subTabContents = document.querySelectorAll(".sub-tab-content");

  subTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.subtab;
      subTabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      subTabContents.forEach((c) => c.classList.toggle("active", c.id === `subtab-${target}`));
    });
  });

  // ==================== 1. 一般計算機 ====================
  const calcScreen = document.getElementById("calcScreen");
  const calcHistory = document.getElementById("calcHistory");
  let currentExpr = "";

  function updateCalcDisplay() {
    calcScreen.textContent = currentExpr || "0";
  }

  document.querySelectorAll(".calc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.value;
      const action = btn.dataset.action;

      if (action === "clear") {
        currentExpr = "";
        calcHistory.textContent = "";
        updateCalcDisplay();
        return;
      }

      if (action === "backspace") {
        currentExpr = currentExpr.slice(0, -1);
        updateCalcDisplay();
        return;
      }

      if (action === "percent") {
        if (!currentExpr) return;
        try {
          const evaluated = Function(`"use strict"; return (${currentExpr})`)();
          currentExpr = String(evaluated / 100);
          updateCalcDisplay();
        } catch {
          calcScreen.textContent = "格式錯誤";
          currentExpr = "";
        }
        return;
      }

      if (action === "equals") {
        if (!currentExpr) return;
        try {
          // 檢查除以零
          if (/\/0(?![.\d])/.test(currentExpr)) {
            calcHistory.textContent = currentExpr;
            calcScreen.textContent = "無法除以零";
            currentExpr = "";
            return;
          }
          const result = Function(`"use strict"; return (${currentExpr})`)();
          if (!Number.isFinite(result)) {
            calcScreen.textContent = "無法除以零";
            currentExpr = "";
            return;
          }
          const rounded = Math.round(result * 1e10) / 1e10;
          calcHistory.textContent = `${currentExpr} =`;
          currentExpr = String(rounded);
          updateCalcDisplay();
        } catch {
          calcScreen.textContent = "算式錯誤";
          currentExpr = "";
        }
        return;
      }

      if (val) {
        currentExpr += val;
        updateCalcDisplay();
      }
    });
  });

  // ==================== 2. BMI 計算 ====================
  const bmiHeight = document.getElementById("bmiHeight");
  const bmiWeight = document.getElementById("bmiWeight");
  const calcBmiBtn = document.getElementById("calcBmiBtn");
  const bmiResultBox = document.getElementById("bmiResultBox");
  const bmiValueEl = document.getElementById("bmiValue");
  const bmiCategoryEl = document.getElementById("bmiCategory");

  calcBmiBtn.addEventListener("click", () => {
    const h = parseFloat(bmiHeight.value);
    const w = parseFloat(bmiWeight.value);

    if (!h || !w || h <= 0 || w <= 0) {
      alert("請輸入有效的身高與體重數值！");
      return;
    }

    const bmi = w / Math.pow(h / 100, 2);
    const bmiFixed = bmi.toFixed(1);

    let category = "";
    if (bmi < 18.5) category = "體重過輕";
    else if (bmi < 24) category = "健康體位（正常）";
    else if (bmi < 27) category = "體重過重";
    else category = "肥胖範圍";

    bmiValueEl.textContent = `BMI：${bmiFixed}`;
    bmiCategoryEl.textContent = category;
    bmiResultBox.classList.remove("hidden");
  });

  // ==================== 3. 單位換算 ====================
  const unitCategory = document.getElementById("unitCategory");
  const unitInputVal = document.getElementById("unitInputVal");
  const unitOutputVal = document.getElementById("unitOutputVal");
  const unitFrom = document.getElementById("unitFrom");
  const unitTo = document.getElementById("unitTo");

  const unitDefinitions = {
    length: {
      cm: { name: "公分 (cm)", factor: 0.01 },
      m: { name: "公尺 (m)", factor: 1 },
      km: { name: "公里 (km)", factor: 1000 },
      inch: { name: "英吋 (in)", factor: 0.0254 },
      ft: { name: "英尺 (ft)", factor: 0.3048 }
    },
    weight: {
      g: { name: "公克 (g)", factor: 0.001 },
      kg: { name: "公斤 (kg)", factor: 1 },
      lb: { name: "磅 (lb)", factor: 0.45359237 },
      oz: { name: "盎司 (oz)", factor: 0.0283495 }
    },
    temp: {
      C: { name: "攝氏 (°C)" },
      F: { name: "華氏 (°F)" },
      K: { name: "克氏 (K)" }
    }
  };

  function populateUnitOptions() {
    const cat = unitCategory.value;
    const units = unitDefinitions[cat];
    unitFrom.innerHTML = "";
    unitTo.innerHTML = "";

    Object.entries(units).forEach(([key, obj], idx) => {
      unitFrom.add(new Option(obj.name, key, idx === 0, idx === 0));
      unitTo.add(new Option(obj.name, key, idx === 1, idx === 1));
    });
    convertUnits();
  }

  function convertUnits() {
    const cat = unitCategory.value;
    const val = parseFloat(unitInputVal.value);
    if (isNaN(val)) {
      unitOutputVal.value = "";
      return;
    }

    const from = unitFrom.value;
    const to = unitTo.value;
    let res = 0;

    if (cat === "temp") {
      let celsius = val;
      if (from === "F") celsius = (val - 32) * (5 / 9);
      if (from === "K") celsius = val - 273.15;

      if (to === "C") res = celsius;
      if (to === "F") res = celsius * (9 / 5) + 32;
      if (to === "K") res = celsius + 273.15;
    } else {
      const baseMetersOrKg = val * unitDefinitions[cat][from].factor;
      res = baseMetersOrKg / unitDefinitions[cat][to].factor;
    }

    unitOutputVal.value = Number(res.toFixed(6));
  }

  unitCategory.addEventListener("change", populateUnitOptions);
  unitInputVal.addEventListener("input", convertUnits);
  unitFrom.addEventListener("change", convertUnits);
  unitTo.addEventListener("change", convertUnits);
  populateUnitOptions();

  // ==================== 4. 匯率換算 (Open Exchange Rate API) ====================
  const currencyAmount = document.getElementById("currencyAmount");
  const currencyFrom = document.getElementById("currencyFrom");
  const currencyTo = document.getElementById("currencyTo");
  const currencyResult = document.getElementById("currencyResult");
  const currencyUpdateInfo = document.getElementById("currencyUpdateInfo");
  const swapCurrencyBtn = document.getElementById("swapCurrencyBtn");

  let exchangeRates = null;

  async function loadExchangeRates(baseCurrency) {
    currencyUpdateInfo.textContent = "正在更新最新匯率...";
    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
      if (!res.ok) throw new Error("匯率連線失敗");
      const data = await res.json();
      exchangeRates = data.rates;
      currencyUpdateInfo.textContent = `資料更新時間：${data.time_last_update_utc}`;
      calculateCurrency();
    } catch {
      currencyResult.value = "無法取得匯率";
      currencyUpdateInfo.textContent = "⚠️ 匯率 API 暫時無法連線，請稍後再試。";
    }
  }

  function calculateCurrency() {
    if (!exchangeRates) return;
    const amount = parseFloat(currencyAmount.value);
    if (isNaN(amount) || amount < 0) {
      currencyResult.value = "0";
      return;
    }
    const rate = exchangeRates[currencyTo.value];
    if (rate) {
      currencyResult.value = (amount * rate).toFixed(2);
    }
  }

  currencyFrom.addEventListener("change", () => loadExchangeRates(currencyFrom.value));
  currencyTo.addEventListener("change", calculateCurrency);
  currencyAmount.addEventListener("input", calculateCurrency);

  swapCurrencyBtn.addEventListener("click", () => {
    const temp = currencyFrom.value;
    currencyFrom.value = currencyTo.value;
    currencyTo.value = temp;
    loadExchangeRates(currencyFrom.value);
  });

  loadExchangeRates(currencyFrom.value);
});