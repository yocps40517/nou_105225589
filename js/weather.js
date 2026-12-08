document.addEventListener("DOMContentLoaded", () => {
  const citySelect = document.getElementById("citySelect");
  const customCityInput = document.getElementById("customCityInput");
  const searchCityBtn = document.getElementById("searchCityBtn");
  const weatherStatus = document.getElementById("weatherStatus");

  const weatherIconEl = document.getElementById("weatherIcon");
  const weatherCityNameEl = document.getElementById("weatherCityName");
  const weatherDescEl = document.getElementById("weatherDesc");
  const weatherTempEl = document.getElementById("weatherTemp");
  const weatherApparentEl = document.getElementById("weatherApparent");
  const weatherRainProbEl = document.getElementById("weatherRainProb");
  const weatherHumidityEl = document.getElementById("weatherHumidity");
  const forecastGridEl = document.getElementById("weatherForecastGrid");

  // WMO 天氣代碼轉換表
  function parseWeatherCode(code) {
    if (code === 0) return { icon: "☀️", text: "晴朗無雲" };
    if (code === 1 || code === 2) return { icon: "🌤️", text: "晴時多雲" };
    if (code === 3) return { icon: "☁️", text: "陰天" };
    if (code === 45 || code === 48) return { icon: "🌫️", text: "有霧" };
    if (code >= 51 && code <= 57) return { icon: "🌦️", text: "毛毛雨" };
    if (code >= 61 && code <= 67) return { icon: "🌧️", text: "下雨" };
    if (code >= 71 && code <= 77) return { icon: "❄️", text: "降雪" };
    if (code >= 80 && code <= 82) return { icon: "🌦️", text: "陣雨" };
    if (code >= 95) return { icon: "⛈️", text: "雷陣雨" };
    return { icon: "⛅", text: "多雲" };
  }

  function showWeatherError(msg) {
    weatherStatus.textContent = msg;
    weatherStatus.classList.remove("hidden");
  }

  function hideWeatherError() {
    weatherStatus.classList.add("hidden");
  }

  async function fetchWeatherByCoords(lat, lon, displayName) {
    hideWeatherError();
    weatherDescEl.textContent = "更新天氣資訊中...";

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("天氣伺服器回應異常");
      const data = await res.json();

      const current = data.current;
      const daily = data.daily;
      const currentInfo = parseWeatherCode(current.weather_code);

      weatherCityNameEl.textContent = displayName;
      weatherIconEl.textContent = currentInfo.icon;
      weatherDescEl.textContent = currentInfo.text;
      weatherTempEl.textContent = `${Math.round(current.temperature_2m)}°C`;
      weatherApparentEl.textContent = `${Math.round(current.apparent_temperature)}°C`;
      weatherHumidityEl.textContent = `${current.relative_humidity_2m}%`;
      weatherRainProbEl.textContent = `${daily.precipitation_probability_max[0] ?? 0}%`;

      // 渲染未來 5 日預報
      forecastGridEl.innerHTML = "";
      const weekdays = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

      for (let i = 0; i < daily.time.length; i++) {
        const dateObj = new Date(daily.time[i] + "T00:00:00");
        const label = i === 0 ? "今天" : `${dateObj.getMonth() + 1}/${dateObj.getDate()} (${weekdays[dateObj.getDay()]})`;
        const dayWeather = parseWeatherCode(daily.weather_code[i]);
        const minT = Math.round(daily.temperature_2m_min[i]);
        const maxT = Math.round(daily.temperature_2m_max[i]);
        const rainP = daily.precipitation_probability_max[i] ?? 0;

        const card = document.createElement("div");
        card.className = "card forecast-item";
        card.innerHTML = `
          <div class="forecast-date">${label}</div>
          <div class="forecast-icon">${dayWeather.icon}</div>
          <div>${dayWeather.text}</div>
          <div class="forecast-temps">${minT}°C ~ ${maxT}°C</div>
          <div class="forecast-rain">💧 降雨機率 ${rainP}%</div>
        `;
        forecastGridEl.appendChild(card);
      }
    } catch (error) {
      showWeatherError("⚠️ 無法取得天氣資料，請檢查網路連線或稍後再試。");
      weatherDescEl.textContent = "載入失敗";
    }
  }

  // 下拉選單切換城市
  citySelect.addEventListener("change", () => {
    const [lat, lon, name] = citySelect.value.split(",");
    fetchWeatherByCoords(lat, lon, name);
  });

  // 手動搜尋城市（使用 Open-Meteo Geocoding API）
  async function handleCitySearch() {
    const query = customCityInput.value.trim();
    if (!query) return;

    hideWeatherError();
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=zh`;
      const res = await fetch(geoUrl);
      const data = await res.json();

      if (!data.results || data.results.length === 0) {
        showWeatherError(`找不到「${query}」的氣象座標，建議輸入英文城市名稱（如 Tainan、Tokyo）。`);
        return;
      }

      const place = data.results[0];
      const label = `${place.name}${place.country ? ` (${place.country})` : ""}`;
      fetchWeatherByCoords(place.latitude, place.longitude, label);
    } catch {
      showWeatherError("⚠️ 城市搜尋服務暫時無法連線。");
    }
  }

  searchCityBtn.addEventListener("click", handleCitySearch);
  customCityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleCitySearch();
  });

  // 預設載入台灣台北天氣
  const [initLat, initLon, initName] = citySelect.value.split(",");
  fetchWeatherByCoords(initLat, initLon, initName);
});