document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "personal_dashboard_events_v1";

  const prevMonthBtn = document.getElementById("prevMonthBtn");
  const nextMonthBtn = document.getElementById("nextMonthBtn");
  const calendarMonthTitle = document.getElementById("calendarMonthTitle");
  const calendarDaysGrid = document.getElementById("calendarDaysGrid");

  const selectedDateTitle = document.getElementById("selectedDateTitle");
  const eventForm = document.getElementById("eventForm");
  const editEventId = document.getElementById("editEventId");
  const eventTimeInput = document.getElementById("eventTimeInput");
  const eventTitleInput = document.getElementById("eventTitleInput");
  const saveEventBtn = document.getElementById("saveEventBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  const eventList = document.getElementById("eventList");

  const today = new Date();
  let currentYear = today.getFullYear();
  let currentMonth = today.getMonth();
  let selectedDateStr = formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  function formatDateKey(year, monthZeroBased, day) {
    const m = String(monthZeroBased + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  }

  function loadEvents() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function saveEvents(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function renderCalendar() {
    calendarMonthTitle.textContent = `${currentYear} 年 ${currentMonth + 1} 月`;
    calendarDaysGrid.innerHTML = "";

    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const allEvents = loadEvents();
    const todayStr = formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());

    // 空白補位
    for (let i = 0; i < firstDayIndex; i++) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "cal-day empty";
      calendarDaysGrid.appendChild(emptyCell);
    }

    // 日期格子
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDateKey(currentYear, currentMonth, day);
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cal-day";

      if (dateStr === todayStr) cell.classList.add("today");
      if (dateStr === selectedDateStr) cell.classList.add("selected");

      const dayNum = document.createElement("span");
      dayNum.textContent = day;
      cell.appendChild(dayNum);

      // 顯示當天是否有行程的圓點標記
      if (allEvents[dateStr] && allEvents[dateStr].length > 0) {
        const dot = document.createElement("span");
        dot.className = "cal-dot";
        cell.appendChild(dot);
      }

      cell.addEventListener("click", () => {
        selectedDateStr = dateStr;
        resetForm();
        renderCalendar();
        renderEventList();
      });

      calendarDaysGrid.appendChild(cell);
    }
  }

  function renderEventList() {
    selectedDateTitle.textContent = `📌 ${selectedDateStr} 行程管理`;
    const allEvents = loadEvents();
    const dayEvents = allEvents[selectedDateStr] || [];

    // 依時間排序
    dayEvents.sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));

    eventList.innerHTML = "";
    if (dayEvents.length === 0) {
      eventList.innerHTML = `<li class="empty-event">這天還沒有安排行程，在上方新增一筆吧！</li>`;
      return;
    }

    dayEvents.forEach((ev) => {
      const li = document.createElement("li");
      li.className = "event-item";

      const timeTag = ev.time ? `<span class="event-time-tag">[${ev.time}]</span>` : "";
      li.innerHTML = `
        <div class="event-item-info">${timeTag}<span>${escapeHtml(ev.title)}</span></div>
        <div class="event-actions">
          <button type="button" class="icon-btn edit-btn" title="編輯">✏️</button>
          <button type="button" class="icon-btn del-btn" title="刪除">🗑️</button>
        </div>
      `;

      li.querySelector(".edit-btn").addEventListener("click", () => {
        editEventId.value = ev.id;
        eventTimeInput.value = ev.time || "";
        eventTitleInput.value = ev.title;
        saveEventBtn.textContent = "儲存修改";
        cancelEditBtn.classList.remove("hidden");
      });

      li.querySelector(".del-btn").addEventListener("click", () => {
        const updated = dayEvents.filter((item) => item.id !== ev.id);
        if (updated.length === 0) delete allEvents[selectedDateStr];
        else allEvents[selectedDateStr] = updated;
        saveEvents(allEvents);
        resetForm();
        renderCalendar();
        renderEventList();
      });

      eventList.appendChild(li);
    });
  }

  function resetForm() {
    editEventId.value = "";
    eventTimeInput.value = "";
    eventTitleInput.value = "";
    saveEventBtn.textContent = "新增事項";
    cancelEditBtn.classList.add("hidden");
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }

  eventForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = eventTitleInput.value.trim();
    const time = eventTimeInput.value;
    if (!title) return;

    const allEvents = loadEvents();
    if (!allEvents[selectedDateStr]) allEvents[selectedDateStr] = [];

    const editingId = editEventId.value;
    if (editingId) {
      const target = allEvents[selectedDateStr].find((item) => item.id === editingId);
      if (target) {
        target.title = title;
        target.time = time;
      }
    } else {
      allEvents[selectedDateStr].push({
        id: String(Date.now()),
        time: time,
        title: title
      });
    }

    saveEvents(allEvents);
    resetForm();
    renderCalendar();
    renderEventList();
  });

  cancelEditBtn.addEventListener("click", resetForm);

  prevMonthBtn.addEventListener("click", () => {
    currentMonth -= 1;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear -= 1;
    }
    renderCalendar();
  });

  nextMonthBtn.addEventListener("click", () => {
    currentMonth += 1;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear += 1;
    }
    renderCalendar();
  });

  renderCalendar();
  renderEventList();
});