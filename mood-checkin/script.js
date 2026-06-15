const STORAGE_KEY = "moodEntries";

const pageQuestion = document.getElementById("page-question");
const pageMood = document.getElementById("page-mood");
const pageCalendar = document.getElementById("page-calendar");
const btnGood = document.getElementById("btn-good");
const btnBad = document.getElementById("btn-bad");
const moodSlider = document.getElementById("mood-slider");
const ratingValue = document.getElementById("rating-value");
const thoughts = document.getElementById("thoughts");
const btnSubmit = document.getElementById("btn-submit");
const submitMessage = document.getElementById("submit-message");
const syncHint = document.getElementById("sync-hint");
const calGrid = document.getElementById("cal-grid");
const calMonthLabel = document.getElementById("cal-month-label");
const calPrev = document.getElementById("cal-prev");
const calNext = document.getElementById("cal-next");
const dayDetail = document.getElementById("day-detail");
const dayDetailDate = document.getElementById("day-detail-date");
const dayDetailMood = document.getElementById("day-detail-mood");
const dayDetailThoughts = document.getElementById("day-detail-thoughts");
const statTotal = document.getElementById("stat-total");
const statStreak = document.getElementById("stat-streak");
const statAvg = document.getElementById("stat-avg");
const todayDate = document.getElementById("today-date");
const moodPixel = document.getElementById("mood-pixel");
const moodLabel = document.getElementById("mood-label");
const mascotQuestion = document.getElementById("mascot-question");

let badInterval = null;
let badSize = 1;
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();
let entriesByDate = {};

function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function todayKey() {
  return dateKey(new Date());
}

function showPage(page) {
  [pageQuestion, pageMood, pageCalendar].forEach((p) => p.classList.remove("active"));
  page.classList.add("active");
  document.body.style.overflow = page === pageQuestion ? "hidden" : "auto";
}

function randomPosition() {
  const padding = 48;
  const rect = btnBad.getBoundingClientRect();
  const maxX = Math.max(padding, window.innerWidth - rect.width - padding);
  const maxY = Math.max(padding, window.innerHeight - rect.height - padding);
  return {
    x: padding + Math.random() * (maxX - padding),
    y: padding + Math.random() * (maxY - padding),
  };
}

function moveBadButton() {
  const { x, y } = randomPosition();
  badSize = Math.max(0.82, badSize * 0.97);

  btnBad.style.left = `${x}px`;
  btnBad.style.top = `${y}px`;
  btnBad.style.fontSize = `${badSize}rem`;
  btnBad.style.opacity = String(0.65 + Math.random() * 0.35);
}

function startBadButtonChaos() {
  moveBadButton();
  badInterval = setInterval(moveBadButton, 320);
}

function stopBadButtonChaos() {
  if (badInterval) {
    clearInterval(badInterval);
    badInterval = null;
  }
}

function getEntries() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function indexEntries(entries) {
  const map = {};
  for (const e of entries) {
    const key = e.date.slice(0, 10);
    map[key] = e;
  }
  return map;
}

function formatToday() {
  const d = new Date();
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · 星期${weekdays[d.getDay()]}`;
}

function updateMoodDisplay(value) {
  ratingValue.textContent = value;
  const label = injectMoodFace(moodPixel, value);
  if (moodLabel) moodLabel.textContent = label;
}

function computeStreak(keys) {
  if (!keys.length) return 0;
  const sorted = [...keys].sort().reverse();
  let streak = 0;
  let cursor = new Date(todayKey());

  for (const key of sorted) {
    const expected = dateKey(cursor);
    if (key === expected) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (streak === 0 && key === sorted[0]) {
      const d = new Date(key);
      const diff = Math.floor((new Date(todayKey()) - d) / 86400000);
      if (diff === 1) {
        streak = 1;
        cursor = new Date(key);
        cursor.setDate(cursor.getDate() - 1);
      } else break;
    } else break;
  }
  return streak;
}

function updateStats() {
  const entries = getEntries();
  entriesByDate = indexEntries(entries);
  const keys = Object.keys(entriesByDate);

  statTotal.textContent = keys.length;
  statStreak.textContent = computeStreak(keys);

  if (keys.length) {
    const avg = keys.reduce((s, k) => s + entriesByDate[k].mood, 0) / keys.length;
    statAvg.textContent = avg.toFixed(1);
  } else {
    statAvg.textContent = "—";
  }
}

function renderCalendar() {
  calMonthLabel.textContent = `${calYear} 年 ${calMonth + 1} 月`;
  calGrid.innerHTML = "";

  const first = new Date(calYear, calMonth, 1);
  const lastDay = new Date(calYear, calMonth + 1, 0).getDate();
  const startPad = first.getDay();
  const today = todayKey();
  const milestoneDays = new Set([7, 14, 30, 50, 100]);

  for (let i = 0; i < startPad; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-day empty";
    calGrid.appendChild(empty);
  }

  for (let day = 1; day <= lastDay; day++) {
    const key = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const cell = document.createElement("div");
    cell.className = "cal-day";
    cell.textContent = day;

    if (key === today) cell.classList.add("today");

    const entry = entriesByDate[key];
    if (entry) {
      cell.classList.add("has-entry");
      const dot = document.createElement("span");
      dot.className = "mood-dot";
      dot.style.background = moodColor(entry.mood);
      cell.appendChild(dot);

      const total = Object.keys(entriesByDate).length;
      const sorted = Object.keys(entriesByDate).sort();
      const idx = sorted.indexOf(key) + 1;
      if (milestoneDays.has(idx)) cell.classList.add("milestone");

      cell.addEventListener("click", () => {
        dayDetail.hidden = false;
        dayDetailDate.textContent = key;
        dayDetailMood.textContent = `心情 ${entry.mood} / 10`;
        dayDetailThoughts.textContent = entry.thoughts || "（没有写下感想）";
      });
    }

    calGrid.appendChild(cell);
  }
}

async function syncToProject(entry) {
  const isLocal =
    location.hostname === "localhost" || location.hostname === "127.0.0.1";

  if (!isLocal) {
    syncHint.textContent = "记录已保存在你的浏览器中，仅本设备可见。";
    return false;
  }

  try {
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    });
    if (res.ok) {
      syncHint.textContent = "已同步到项目文件 data/mood-entries.json，Cursor 可直接打开查看。";
      return true;
    }
  } catch {
    /* server not running */
  }
  syncHint.textContent =
    "数据保存在浏览器本地。若要让 Cursor 读取，请双击「启动网站.command」。";
  return false;
}

btnBad.addEventListener("mouseenter", moveBadButton);
btnBad.addEventListener("click", (e) => {
  e.preventDefault();
  moveBadButton();
});

btnGood.addEventListener("click", () => {
  stopBadButtonChaos();
  showPage(pageMood);
});

moodSlider.addEventListener("input", () => {
  updateMoodDisplay(moodSlider.value);
});

btnSubmit.addEventListener("click", async () => {
  const key = todayKey();
  const entry = {
    date: key,
    mood: Number(moodSlider.value),
    thoughts: thoughts.value.trim(),
    savedAt: new Date().toISOString(),
  };

  const entries = getEntries().filter((e) => e.date.slice(0, 10) !== key);
  entries.push(entry);
  saveEntries(entries);

  await syncToProject(entry);

  submitMessage.hidden = false;
  btnSubmit.disabled = true;

  setTimeout(() => {
    updateStats();
    renderCalendar();
    showPage(pageCalendar);
  }, 1400);
});

calPrev.addEventListener("click", () => {
  calMonth--;
  if (calMonth < 0) {
    calMonth = 11;
    calYear--;
  }
  renderCalendar();
});

calNext.addEventListener("click", () => {
  calMonth++;
  if (calMonth > 11) {
    calMonth = 0;
    calYear++;
  }
  renderCalendar();
});

injectSprite(document.getElementById("deco-bear"), "bear");
injectSprite(document.getElementById("deco-bunny"), "bunny");
injectSprite(document.getElementById("deco-cat"), "cat");
injectSprite(mascotQuestion, "bear");
injectSprite(document.getElementById("cal-star"), "star");
injectSprite(document.getElementById("cal-heart"), "heart");

if (todayDate) todayDate.textContent = formatToday();
updateMoodDisplay(moodSlider.value);
updateStats();
renderCalendar();
startBadButtonChaos();
