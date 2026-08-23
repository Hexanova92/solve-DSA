"use strict";

const STORAGE_KEY = "wa_private_progress_v2";

let data = null;
let editMode = false;
let hiddenMode = false;
let calendarDate = new Date();
let currentModalCleanup = null;

const MOTIVATION = [
  "One day at a time.",
  "Keep moving forward.",
  "Stay consistent.",
  "Small progress matters.",
  "Protect your streak.",
  "Keep the momentum.",
  "Consistency beats perfection.",
  "Progress over perfection."
];

const ACHIEVEMENTS = [

  {
    id: "first",
    title: "FIRST STEP",
    description: "First successful day.",
    test: stats => stats.successfulDays >= 1
  },

  {
    id: "days10",
    title: "10 DAYS",
    description: "Reach 10 successful days.",
    test: stats => stats.successfulDays >= 10
  },

  {
    id: "days25",
    title: "25 DAYS",
    description: "Reach 25 successful days.",
    test: stats => stats.successfulDays >= 25
  },

  {
    id: "days50",
    title: "50 DAYS",
    description: "Reach 50 successful days.",
    test: stats => stats.successfulDays >= 50
  },

  {
    id: "days100",
    title: "100 DAYS",
    description: "Reach 100 successful days.",
    test: stats => stats.successfulDays >= 100
  },

  {
    id: "days250",
    title: "250 DAYS",
    description: "Reach 250 successful days.",
    test: stats => stats.successfulDays >= 250
  },

  {
    id: "days500",
    title: "500 DAYS",
    description: "Reach 500 successful days.",
    test: stats => stats.successfulDays >= 500
  },

  {
    id: "days1000",
    title: "1000 DAYS",
    description: "Reach 1000 successful days.",
    test: stats => stats.successfulDays >= 1000
  },

  {
    id: "streak3",
    title: "3 DAY STREAK",
    description: "Reach a 3 day streak.",
    test: stats => stats.bestStreak >= 3
  },

  {
    id: "streak7",
    title: "7 DAY STREAK",
    description: "Reach a 7 day streak.",
    test: stats => stats.bestStreak >= 7
  },

  {
    id: "streak14",
    title: "14 DAY STREAK",
    description: "Reach a 14 day streak.",
    test: stats => stats.bestStreak >= 14
  },

  {
    id: "streak30",
    title: "30 DAY STREAK",
    description: "Reach a 30 day streak.",
    test: stats => stats.bestStreak >= 30
  },

  {
    id: "streak60",
    title: "60 DAY STREAK",
    description: "Reach a 60 day streak.",
    test: stats => stats.bestStreak >= 60
  },

  {
    id: "streak90",
    title: "90 DAY STREAK",
    description: "Reach a 90 day streak.",
    test: stats => stats.bestStreak >= 90
  },

  {
    id: "streak100",
    title: "100 DAY STREAK",
    description: "Reach a 100 day streak.",
    test: stats => stats.bestStreak >= 100
  },

  {
    id: "streak365",
    title: "365 DAY STREAK",
    description: "Reach a 365 day streak.",
    test: stats => stats.bestStreak >= 365
  },

  {
    id: "count100",
    title: "100 COMPLETED",
    description: "Reach 100 completed.",
    test: stats => stats.totalCompleted >= 100
  },

  {
    id: "count500",
    title: "500 COMPLETED",
    description: "Reach 500 completed.",
    test: stats => stats.totalCompleted >= 500
  },

  {
    id: "count1000",
    title: "1,000 COMPLETED",
    description: "Reach 1,000 completed.",
    test: stats => stats.totalCompleted >= 1000
  },

  {
    id: "count5000",
    title: "5,000 COMPLETED",
    description: "Reach 5,000 completed.",
    test: stats => stats.totalCompleted >= 5000
  },

  {
    id: "count10000",
    title: "10,000 COMPLETED",
    description: "Reach 10,000 completed.",
    test: stats => stats.totalCompleted >= 10000
  }

];

document.addEventListener("DOMContentLoaded", init);

function init() {

  data = loadData();

  applyTheme();

  setupEvents();

  renderAll();

}

function createDefaultData() {

  return {
    version: 2,

    entries: {},

    settings: {
      goal: 100,
      theme: "dark",
      autoLock: 0
    }
  };

}

function loadData() {

  try {

    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return createDefaultData();
    }

    const parsed = JSON.parse(raw);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.entries !== "object" ||
      typeof parsed.settings !== "object"
    ) {
      return createDefaultData();
    }

    return {

      version: 2,

      entries: sanitizeEntries(parsed.entries),

      settings: {

        goal: normalizeGoal(parsed.settings.goal),

        theme:
          ["dark", "light", "system"].includes(
            parsed.settings.theme
          )
            ? parsed.settings.theme
            : "dark",

        autoLock:
          normalizeAutoLock(parsed.settings.autoLock)

      }

    };

  } catch {

    return createDefaultData();

  }

}

function saveData() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(data)
  );

}

function normalizeGoal(value) {

  const number = Number(value);

  if (
    Number.isFinite(number) &&
    number > 0
  ) {

    return Math.min(
      Math.floor(number),
      1000000000
    );

  }

  return 100;

}

function normalizeAutoLock(value) {

  const number = Number(value);

  const allowed = [
    0,
    60000,
    300000,
    600000,
    1800000
  ];

  return allowed.includes(number)
    ? number
    : 0;

}

function setupEvents() {

  document
    .getElementById("yesButton")
    ?.addEventListener(
      "click",
      startTodayYes
    );

  document
    .getElementById("noButton")
    ?.addEventListener(
      "click",
      saveTodayNo
    );

  document
    .getElementById("quickHideButton")
    .addEventListener(
      "click",
      quickHide
    );

  document
    .getElementById("showButton")
    .addEventListener(
      "click",
      quickShow
    );

  document
    .getElementById("settingsButton")
    .addEventListener(
      "click",
      openSettings
    );

  document
    .getElementById("historyButton")
    .addEventListener(
      "click",
      openHistory
    );

  document
    .getElementById("previousMonth")
    .addEventListener(
      "click",
      () => {

        calendarDate =
          new Date(
            calendarDate.getFullYear(),
            calendarDate.getMonth() - 1,
            1
          );

        renderCalendar();
        renderMonthlyStats();

      }
    );

  document
    .getElementById("nextMonth")
    .addEventListener(
      "click",
      () => {

        calendarDate =
          new Date(
            calendarDate.getFullYear(),
            calendarDate.getMonth() + 1,
            1
          );

        renderCalendar();
        renderMonthlyStats();

      }
    );

  document
    .getElementById("changeGoalButton")
    .addEventListener(
      "click",
      openGoalModal
    );

  document
    .getElementById("brandButton")
    .addEventListener(
      "click",
      renderAll
    );

}

function todayKey() {

  return formatDate(new Date());

}

function formatDate(date) {

  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      date.getDate()
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;

}

function parseDate(key) {

  const parts =
    key.split("-").map(Number);

  if (
    parts.length !== 3 ||
    parts.some(Number.isNaN)
  ) {
    return null;
  }

  return new Date(
    parts[0],
    parts[1] - 1,
    parts[2]
  );

}

function addDays(date, amount) {

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount
  );

}

function dateDifference(a, b) {

  const first =
    new Date(
      a.getFullYear(),
      a.getMonth(),
      a.getDate()
    );

  const second =
    new Date(
      b.getFullYear(),
      b.getMonth(),
      b.getDate()
    );

  return Math.round(
    (second - first) /
    86400000
  );

}

function formatLongDate(date) {

  return date.toLocaleDateString(
    undefined,
    {
      month: "long",
      day: "numeric",
      year: "numeric"
    }
  );

}

function formatMonth(date) {

  return date.toLocaleDateString(
    undefined,
    {
      month: "long",
      year: "numeric"
    }
  );

}

function getEntries() {

  return data.entries || {};

}

function getTodayEntry() {

  return (
    getEntries()[todayKey()] ||
    null
  );

}

function isSuccess(entry) {

  return Boolean(
    entry &&
    entry.status === "success"
  );

}

function calculateCurrentStreak() {

  const entries =
    getEntries();

  let cursor =
    new Date();

  let streak = 0;

  while (true) {

    const key =
      formatDate(cursor);

    const entry =
      entries[key];

    if (!isSuccess(entry)) {
      break;
    }

    streak++;

    cursor =
      addDays(
        cursor,
        -1
      );

  }

  return streak;

}

function calculateBestStreak() {

  const entries =
    getEntries();

  const dates =
    Object.keys(entries)
      .filter(
        key =>
          isSuccess(
            entries[key]
          )
      )
      .sort();

  if (!dates.length) {
    return 0;
  }

  let best = 1;
  let current = 1;

  for (
    let i = 1;
    i < dates.length;
    i++
  ) {

    const previous =
      parseDate(
        dates[i - 1]
      );

    const currentDate =
      parseDate(
        dates[i]
      );

    if (
      previous &&
      currentDate &&
      dateDifference(
        previous,
        currentDate
      ) === 1
    ) {

      current++;

      best =
        Math.max(
          best,
          current
        );

    } else {

      current = 1;

    }

  }

  return best;

}

function calculateTotalCompleted() {

  return Object.values(
    getEntries()
  ).reduce(
    (sum, entry) =>
      sum +
      (Number(entry.count) || 0),
    0
  );

}

function calculateScore() {

  const entries =
    getEntries();

  let score = 0;

  for (
    const entry of
    Object.values(entries)
  ) {

    if (!isSuccess(entry)) {
      continue;
    }

    const count =
      Number(entry.count) || 0;

    if (count >= 20) {

      score += 50;

    } else if (count >= 10) {

      score += 30;

    } else if (count >= 5) {

      score += 20;

    } else if (count >= 1) {

      score += 10;

    }

  }

  const successfulDates =
    Object.keys(entries)
      .filter(
        key =>
          isSuccess(
            entries[key]
          )
      )
      .sort();

  let runLength = 0;
  let previousDate = null;

  for (
    const key of successfulDates
  ) {

    const currentDate =
      parseDate(key);

    if (!currentDate) {
      continue;
    }

    if (
      previousDate &&
      dateDifference(
        previousDate,
        currentDate
      ) === 1
    ) {

      runLength++;

    } else {

      runLength = 1;

    }

    if (runLength === 3) {
      score += 50;
    }

    if (runLength === 7) {
      score += 150;
    }

    if (runLength === 14) {
      score += 300;
    }

    if (runLength === 30) {
      score += 1000;
    }

    previousDate =
      currentDate;

  }

  return score;

}

function calculateRank(score) {

  if (score >= 10000) {
    return "DIAMOND";
  }

  if (score >= 5000) {
    return "PLATINUM";
  }

  if (score >= 3000) {
    return "GOLD";
  }

  if (score >= 1500) {
    return "SILVER";
  }

  if (score >= 500) {
    return "BRONZE";
  }

  return "BEGINNER";

}

function calculateProgress() {

  const entries =
    Object.values(
      getEntries()
    );

  if (!entries.length) {
    return 0;
  }

  const successful =
    entries.filter(
      isSuccess
    ).length;

  return Math.round(
    (
      successful /
      entries.length
    ) * 100
  );

}

function calculateOverallStats() {

  const entries =
    Object.values(
      getEntries()
    );

  const score =
    calculateScore();

  return {

    totalCompleted:
      calculateTotalCompleted(),

    activeDays:
      entries.length,

    successfulDays:
      entries.filter(
        isSuccess
      ).length,

    unsuccessfulDays:
      entries.filter(
        entry =>
          entry &&
          entry.status ===
            "unsuccessful"
      ).length,

    currentStreak:
      calculateCurrentStreak(),

    bestStreak:
      calculateBestStreak(),

    score,

    rank:
      calculateRank(score),

    progress:
      calculateProgress()

  };

}

function renderAll() {

  renderGreeting();

  renderToday();

  renderStats();

  renderRecentActivity();

  renderWeeklyStats();

  renderCalendar();

  renderMonthlyStats();

  renderAchievements();

  renderGoal();

  renderMotivation();

}

function renderGreeting() {

  const hour =
    new Date().getHours();

  let greeting =
    "Good evening";

  if (hour < 12) {

    greeting =
      "Good morning";

  } else if (hour < 18) {

    greeting =
      "Good afternoon";

  }

  document
    .getElementById("greeting")
    .textContent =
      greeting;

  document
    .getElementById("todayLabel")
    .textContent =
      formatLongDate(
        new Date()
      );

}

function renderStats() {

  const stats =
    calculateOverallStats();

  document
    .getElementById("currentStreak")
    .textContent =
      `${stats.currentStreak} ${
        stats.currentStreak === 1
          ? "DAY"
          : "DAYS"
      }`;

  document
    .getElementById("bestStreak")
    .textContent =
      `${stats.bestStreak} ${
        stats.bestStreak === 1
          ? "DAY"
          : "DAYS"
      }`;

  document
    .getElementById("scoreValue")
    .textContent =
      stats.score.toLocaleString();

  document
    .getElementById("rankValue")
    .textContent =
      stats.rank;

  document
    .getElementById("progressValue")
    .textContent =
      `${stats.progress}%`;

  document
    .getElementById("progressRing")
    .style
    .setProperty(
      "--progress",
      `${stats.progress}%`
    );

  document
    .getElementById("totalCompleted")
    .textContent =
      stats.totalCompleted.toLocaleString();

  document
    .getElementById("activeDays")
    .textContent =
      stats.activeDays.toLocaleString();

  document
    .getElementById("successfulDays")
    .textContent =
      stats.successfulDays.toLocaleString();

  document
    .getElementById("unsuccessfulDays")
    .textContent =
      stats.unsuccessfulDays.toLocaleString();

}

function renderToday() {

  const container =
    document.getElementById(
      "todayInteraction"
    );

  const title =
    document.getElementById(
      "todayStatusTitle"
    );

  const entry =
    getTodayEntry();

  if (!entry) {

    title.textContent =
      "Did you complete it today?";

    container.innerHTML = `

      <div class="choice-buttons">

        <button
          class="primary-button yes-button"
          id="yesButton"
        >
          YES
        </button>

        <button
          class="secondary-button no-button"
          id="noButton"
        >
          NO
        </button>

      </div>

    `;

    document
      .getElementById("yesButton")
      .addEventListener(
        "click",
        startTodayYes
      );

    document
      .getElementById("noButton")
      .addEventListener(
        "click",
        saveTodayNo
      );

    return;

  }

  title.textContent =
    "Already recorded";

  const count =
    Number(entry.count) || 0;

  container.innerHTML = `

    <div class="recorded-state">

      <div
        class="recorded-title ${
          isSuccess(entry)
            ? "success-text"
            : ""
        }"
      >
        ${
          isSuccess(entry)
            ? "Completed ✓"
            : "Recorded"
        }
      </div>

      <div class="recorded-count">
        ${count.toLocaleString()}
      </div>

    </div>

  `;

}

function startTodayYes() {

  showNumberEntry(
    todayKey(),
    0,
    false
  );

}

function saveTodayNo() {

  if (getTodayEntry()) {
    renderToday();
    return;
  }

  saveDailyEntry(
    todayKey(),
    "unsuccessful",
    0
  );

}

function showNumberEntry(
  dateKey,
  initialValue,
  editing
) {

  const container =
    document.getElementById(
      "todayInteraction"
    );

  const title =
    document.getElementById(
      "todayStatusTitle"
    );

  if (!editing) {

    title.textContent =
      "How many did you complete?";

  }

  container.innerHTML = `

    <div class="number-entry">

      <label for="dailyNumber">
        How many?
      </label>

      <input
        id="dailyNumber"
        type="number"
        min="0"
        max="1000000000"
        step="1"
        value="${initialValue}"
        inputmode="numeric"
      >

      <div class="number-actions">

        <button
          class="secondary-button"
          id="cancelNumber"
        >
          Cancel
        </button>

        <button
          class="primary-button"
          id="saveNumber"
        >
          Save
        </button>

      </div>

      <p
        id="numberError"
        class="error-text"
      ></p>

    </div>

  `;

  const input =
    document.getElementById(
      "dailyNumber"
    );

  document
    .getElementById("cancelNumber")
    .addEventListener(
      "click",
      renderToday
    );

  document
    .getElementById("saveNumber")
    .addEventListener(
      "click",
      () => {

        const value =
          Number(input.value);

        if (
          !Number.isInteger(value) ||
          value < 0 ||
          value > 1000000000
        ) {

          document
            .getElementById(
              "numberError"
            )
            .textContent =
              "Enter a whole number from 0 upward.";

          return;

        }

        saveDailyEntry(
          dateKey,
          "success",
          value
        );

      }
    );

  setTimeout(
    () => {

      input.focus();
      input.select();

    },
    50
  );

}

function saveDailyEntry(
  dateKey,
  status,
  count
) {

  if (
    !dateKey ||
    !parseDate(dateKey)
  ) {
    return;
  }

  data.entries[dateKey] = {

    status:
      status === "success"
        ? "success"
        : "unsuccessful",

    count:
      status === "success"
        ? Math.max(
            0,
            Math.floor(count)
          )
        : 0

  };

  saveData();

  renderAll();

}

function renderRecentActivity() {

  const container =
    document.getElementById(
      "recentActivity"
    );

  const dates =
    Object.keys(
      getEntries()
    )
      .sort()
      .reverse()
      .slice(0, 5);

  if (!dates.length) {

    container.innerHTML = `

      <div class="activity-row">

        <span class="activity-date">
          No entries yet
        </span>

        <span class="activity-value">
          0
        </span>

      </div>

    `;

    return;

  }

  container.innerHTML =
    dates.map(
      key => {

        const entry =
          data.entries[key];

        const date =
          parseDate(key);

        const count =
          Number(entry.count) || 0;

        return `

          <div class="activity-row">

            <span class="activity-date">
              ${formatLongDate(date)}
            </span>

            <span
              class="
                activity-value
                ${
                  isSuccess(entry)
                    ? ""
                    : "unsuccessful"
                }
              "
            >
              ${count.toLocaleString()}
              ${
                isSuccess(entry)
                  ? " completed"
                  : " recorded"
              }
            </span>

          </div>

        `;

      }
    ).join("");

}

function openHistory() {

  const dates =
    Object.keys(
      getEntries()
    )
      .sort()
      .reverse();

  const rows =
    dates.length

      ? dates.map(
          key => {

            const entry =
              data.entries[key];

            const date =
              parseDate(key);

            return `

              <div class="activity-row">

                <span class="activity-date">
                  ${formatLongDate(date)}
                </span>

                <span
                  class="
                    activity-value
                    ${
                      isSuccess(entry)
                        ? ""
                        : "unsuccessful"
                    }
                  "
                >
                  ${
                    (
                      Number(entry.count) ||
                      0
                    ).toLocaleString()
                  }
                </span>

              </div>

            `;

          }
        ).join("")

      : `

        <div class="activity-row">

          <span class="activity-date">
            No entries yet
          </span>

          <span class="activity-value">
            0
          </span>

        </div>

      `;

  openModal(`

    <div class="modal-card">

      <span class="eyebrow">
        HISTORY
      </span>

      <h2>History</h2>

      <div class="history-items">
        ${rows}
      </div>

      <div class="modal-actions">

        <button
          class="modal-close"
          id="historyClose"
        >
          Close
        </button>

      </div>

    </div>

  `);

  document
    .getElementById("historyClose")
    .addEventListener(
      "click",
      closeModal
    );

}

function renderWeeklyStats() {

  const container =
    document.getElementById(
      "weeklyChart"
    );

  const today =
    new Date();

  const dayOfWeek =
    today.getDay();

  const mondayOffset =
    dayOfWeek === 0
      ? -6
      : 1 - dayOfWeek;

  const monday =
    addDays(
      today,
      mondayOffset
    );

  const days =
    Array.from(
      { length: 7 },
      (_, index) => {

        const date =
          addDays(
            monday,
            index
          );

        const key =
          formatDate(date);

        const entry =
          data.entries[key];

        return {

          date,

          value:
            entry
              ? Number(entry.count) || 0
              : 0

        };

      }
    );

  const max =
    Math.max(
      1,
      ...days.map(
        day => day.value
      )
    );

  container.innerHTML =
    days.map(
      day => `

        <div class="week-column">

          <span class="week-value">
            ${day.value.toLocaleString()}
          </span>

          <div class="week-bar-wrap">

            <div
              class="week-bar"
              style="
                height:
                ${
                  Math.max(
                    3,
                    (
                      day.value /
                      max
                    ) * 100
                  )
                }%
              "
            ></div>

          </div>

          <span class="week-day">

            ${
              day.date
                .toLocaleDateString(
                  undefined,
                  {
                    weekday: "short"
                  }
                )
                .slice(0, 3)
            }

          </span>

        </div>

      `
    ).join("");

}

function renderCalendar() {

  const calendar =
    document.getElementById(
      "calendar"
    );

  const title =
    document.getElementById(
      "calendarTitle"
    );

  title.textContent =
    formatMonth(
      calendarDate
    );

  const year =
    calendarDate.getFullYear();

  const month =
    calendarDate.getMonth();

  const first =
    new Date(
      year,
      month,
      1
    );

  const daysInMonth =
    new Date(
      year,
      month + 1,
      0
    ).getDate();

  const mondayIndex =
    (
      first.getDay() + 6
    ) % 7;

  let html = "";

  [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun"
  ].forEach(
    day => {

      html += `
        <div class="calendar-header">
          ${day}
        </div>
      `;

    }
  );

  for (
    let i = 0;
    i < mondayIndex;
    i++
  ) {

    html += `
      <button
        class="calendar-day empty"
        tabindex="-1"
      ></button>
    `;

  }

  for (
    let day = 1;
    day <= daysInMonth;
    day++
  ) {

    const date =
      new Date(
        year,
        month,
        day
      );

    const key =
      formatDate(date);

    const entry =
      data.entries[key];

    const classes =
      ["calendar-day"];

    if (
      key === todayKey()
    ) {

      classes.push(
        "today"
      );

    }

    if (entry) {

      classes.push(
        isSuccess(entry)
          ? "success"
          : "unsuccessful"
      );

    }

    html += `

      <button
        class="${classes.join(" ")}"
        data-date="${key}"
        aria-label="${formatLongDate(date)}"
      >

        <span class="day-number">
          ${day}
        </span>

        ${
          entry &&
          isSuccess(entry)

            ? `
              <span class="day-count">
                ${
                  (
                    Number(entry.count) ||
                    0
                  ).toLocaleString()
                }
              </span>
            `

            : ""
        }

      </button>

    `;

  }

  calendar.innerHTML =
    html;

  calendar
    .querySelectorAll(
      "[data-date]"
    )
    .forEach(
      button => {

        button.addEventListener(
          "click",
          () =>
            openCalendarDate(
              button.dataset.date
            )
        );

      }
    );

}

function openCalendarDate(
  dateKey
) {

  const entry =
    data.entries[dateKey];

  if (!entry) {
    return;
  }

  if (editMode) {

    editEntry(
      dateKey
    );

    return;

  }

  const date =
    parseDate(dateKey);

  const count =
    Number(entry.count) || 0;

  openModal(`

    <div class="modal-card">

      <span class="eyebrow">
        ${formatLongDate(date)}
      </span>

      <h2>
        ${
          isSuccess(entry)
            ? "Already recorded"
            : "Recorded"
        }
      </h2>

      <div class="edit-current">

        Completed:
        <strong>
          ${count.toLocaleString()}
        </strong>

        <br>

        Status:
        <strong>
          Recorded
        </strong>

      </div>

      <div class="modal-actions">

        <button
          class="modal-close"
          id="dateClose"
        >
          Close
        </button>

      </div>

    </div>

  `);

  document
    .getElementById("dateClose")
    .addEventListener(
      "click",
      closeModal
    );

}

function editEntry(
  dateKey
) {

  if (
    !editMode ||
    !data.entries[dateKey]
  ) {
    return;
  }

  const entry =
    data.entries[dateKey];

  openModal(`

    <div class="modal-card">

      <span class="eyebrow">
        EDIT
      </span>

      <h2>
        ${formatLongDate(
          parseDate(dateKey)
        )}
      </h2>

      <div class="edit-current">

        Current:

        <br>

        <strong>

          ${
            isSuccess(entry)
              ? "Completed"
              : "Recorded"
          }

          —

          ${
            (
              Number(entry.count) ||
              0
            ).toLocaleString()
          }

        </strong>

      </div>

      <div class="edit-choice">

        <button
          class="primary-button yes-button"
          id="editYes"
        >
          YES
        </button>

        <button
          class="secondary-button no-button"
          id="editNo"
        >
          NO
        </button>

      </div>

      <div class="modal-actions">

        <button
          class="modal-close"
          id="editDelete"
        >
          Remove
        </button>

        <button
          class="modal-close"
          id="editClose"
        >
          Close
        </button>

      </div>

    </div>

  `);

  document
    .getElementById("editYes")
    .addEventListener(
      "click",
      () => {

        const card =
          document.querySelector(
            ".modal-card"
          );

        card.innerHTML = `

          <span class="eyebrow">
            EDIT
          </span>

          <h2>
            ${formatLongDate(
              parseDate(dateKey)
            )}
          </h2>

          <div class="number-entry">

            <label for="editNumber">
              How many?
            </label>

            <input
              id="editNumber"
              type="number"
              min="0"
              max="1000000000"
              step="1"
              value="${
                Number(entry.count) || 0
              }"
              inputmode="numeric"
            >

            <div class="modal-actions">

              <button
                class="modal-close"
                id="editCancel"
              >
                Cancel
              </button>

              <button
                class="primary-button"
                id="editSave"
              >
                Save
              </button>

            </div>

            <p
              id="editError"
              class="error-text"
            ></p>

          </div>

        `;

        document
          .getElementById("editCancel")
          .addEventListener(
            "click",
            closeModal
          );

        document
          .getElementById("editSave")
          .addEventListener(
            "click",
            () => {

              const value =
                Number(
                  document
                    .getElementById(
                      "editNumber"
                    )
                    .value
                );

              if (
                !Number.isInteger(value) ||
                value < 0 ||
                value > 1000000000
              ) {

                document
                  .getElementById(
                    "editError"
                  )
                  .textContent =
                    "Enter a whole number from 0 upward.";

                return;

              }

              saveDailyEntry(
                dateKey,
                "success",
                value
              );

              closeModal();

            }
          );

        document
          .getElementById(
            "editNumber"
          )
          .focus();

      }
    );

  document
    .getElementById("editNo")
    .addEventListener(
      "click",
      () => {

        saveDailyEntry(
          dateKey,
          "unsuccessful",
          0
        );

        closeModal();

      }
    );

  document
    .getElementById("editDelete")
    .addEventListener(
      "click",
      () => {

        delete data.entries[dateKey];

        saveData();

        closeModal();

        renderAll();

      }
    );

  document
    .getElementById("editClose")
    .addEventListener(
      "click",
      closeModal
    );

}

function calculateMonthlyStats(
  year,
  month
) {

  const prefix =
    `${year}-${String(
      month + 1
    ).padStart(2, "0")}-`;

  const entries =
    Object.entries(
      getEntries()
    )
      .filter(
        ([key]) =>
          key.startsWith(prefix)
      )
      .map(
        ([, entry]) =>
          entry
      );

  const totalCompleted =
    entries.reduce(
      (sum, entry) =>
        sum +
        (Number(entry.count) || 0),
      0
    );

  const successfulDays =
    entries.filter(
      isSuccess
    ).length;

  const unsuccessfulDays =
    entries.filter(
      entry =>
        entry.status ===
        "unsuccessful"
    ).length;

  const average =
    successfulDays
      ? totalCompleted /
        successfulDays
      : 0;

  const bestDay =
    entries.length
      ? Math.max(
          ...entries.map(
            entry =>
              Number(entry.count) || 0
          )
        )
      : 0;

  return {

    totalCompleted,

    activeDays:
      entries.length,

    successfulDays,

    unsuccessfulDays,

    average,

    bestDay

  };

}

function renderMonthlyStats() {

  const stats =
    calculateMonthlyStats(
      calendarDate.getFullYear(),
      calendarDate.getMonth()
    );

  document
    .getElementById(
      "monthlyTitle"
    )
    .textContent =
      formatMonth(
        calendarDate
      );

  document
    .getElementById(
      "monthlyTotal"
    )
    .textContent =
      stats.totalCompleted
        .toLocaleString();

  document
    .getElementById(
      "monthlyActive"
    )
    .textContent =
      stats.activeDays
        .toLocaleString();

  document
    .getElementById(
      "monthlySuccessful"
    )
    .textContent =
      stats.successfulDays
        .toLocaleString();

  document
    .getElementById(
      "monthlyUnsuccessful"
    )
    .textContent =
      stats.unsuccessfulDays
        .toLocaleString();

  document
    .getElementById(
      "monthlyAverage"
    )
    .textContent =
      stats.average.toFixed(1);

  document
    .getElementById(
      "monthlyBest"
    )
    .textContent =
      stats.bestDay.toLocaleString();

}

function renderAchievements() {

  const stats =
    calculateOverallStats();

  const container =
    document.getElementById(
      "achievements"
    );

  container.innerHTML =
    ACHIEVEMENTS.map(
      achievement => {

        const unlocked =
          achievement.test(
            stats
          );

        return `

          <article
            class="
              achievement
              ${
                unlocked
                  ? "unlocked"
                  : ""
              }
            "
          >

            <div class="achievement-icon">
              ${
                unlocked
                  ? "🏆"
                  : "○"
              }
            </div>

            <div class="achievement-title">
              ${achievement.title}
            </div>

            <div class="achievement-description">
              ${achievement.description}
            </div>

          </article>

        `;

      }
    ).join("");

}

function renderGoal() {

  const goal =
    normalizeGoal(
      data.settings.goal
    );

  const total =
    calculateTotalCompleted();

  const percentage =
    goal
      ? Math.min(
          100,
          Math.round(
            (total / goal) *
            100
          )
        )
      : 0;

  document
    .getElementById(
      "goalTarget"
    )
    .textContent =
      `${goal.toLocaleString()} COMPLETED`;

  document
    .getElementById(
      "goalProgressText"
    )
    .textContent =
      `${Math.min(
        total,
        goal
      ).toLocaleString()} / ${goal.toLocaleString()}`;

  document
    .getElementById(
      "goalPercentage"
    )
    .textContent =
      `${percentage}%`;

  document
    .getElementById(
      "goalBar"
    )
    .style
    .width =
      `${percentage}%`;

}

function openGoalModal() {

  const goal =
    normalizeGoal(
      data.settings.goal
    );

  openModal(`

    <div class="modal-card">

      <span class="eyebrow">
        GOAL
      </span>

      <h2>
        Set current goal
      </h2>

      <p class="modal-description">
        Choose a target number.
      </p>

      <div class="number-entry">

        <label for="goalInput">
          Target
        </label>

        <input
          id="goalInput"
          type="number"
          min="1"
          max="1000000000"
          step="1"
          value="${goal}"
          inputmode="numeric"
        >

        <p
          id="goalError"
          class="error-text"
        ></p>

      </div>

      <div class="modal-actions">

        <button
          class="modal-close"
          id="goalCancel"
        >
          Cancel
        </button>

        <button
          class="primary-button"
          id="goalSave"
        >
          Save
        </button>

      </div>

    </div>

  `);

  document
    .getElementById("goalCancel")
    .addEventListener(
      "click",
      closeModal
    );

  document
    .getElementById("goalSave")
    .addEventListener(
      "click",
      () => {

        const value =
          Number(
            document
              .getElementById(
                "goalInput"
              )
              .value
          );

        if (
          !Number.isInteger(value) ||
          value <= 0 ||
          value > 1000000000
        ) {

          document
            .getElementById(
              "goalError"
            )
            .textContent =
              "Enter a whole number greater than 0.";

          return;

        }

        data.settings.goal =
          value;

        saveData();

        closeModal();

        renderGoal();

      }
    );

  document
    .getElementById(
      "goalInput"
    )
    .focus();

}

function openSettings() {

  openModal(`

    <div class="modal-card">

      <span class="eyebrow">
        SETTINGS
      </span>

      <h2>
        Settings
      </h2>

      <div class="settings-section">

        <h3>
          PRIVACY
        </h3>

        <div class="settings-list">

          <div class="settings-row">

            <div>
              <strong>
                Quick Hide
              </strong>

              <span>
                Hide the dashboard instantly.
              </span>
            </div>

            <div class="settings-control">

              <button
                class="small-button"
                id="settingsHide"
              >
                Hide
              </button>

            </div>

          </div>

        </div>

      </div>

      <div class="settings-section">

        <h3>
          HISTORY
        </h3>

        <div class="settings-list">

          <div class="settings-row">

            <div>
              <strong>
                Edit History
              </strong>

              <span>
                Modify recorded dates.
              </span>
            </div>

            <div class="settings-control">

              <button
                class="small-button"
                id="editModeButton"
              >
                ${
                  editMode
                    ? "On"
                    : "Edit"
                }
              </button>

            </div>

          </div>

        </div>

      </div>

      <div class="settings-section">

        <h3>
          GOALS
        </h3>

        <div class="settings-list">

          <div class="settings-row">

            <div>
              <strong>
                Daily Goal
              </strong>

              <span>
                Current target:
                ${
                  data.settings.goal
                    .toLocaleString()
                }
              </span>

            </div>

            <div class="settings-control">

              <button
                class="small-button"
                id="settingsGoal"
              >
                Change
              </button>

            </div>

          </div>

        </div>

      </div>

      <div class="settings-section">

        <h3>
          DATA
        </h3>

        <div class="settings-buttons">

          <button
            class="secondary-button"
            id="exportButton"
          >
            Export Backup
          </button>

          <button
            class="secondary-button"
            id="importButton"
          >
            Import Backup
          </button>

          <button
            class="
              secondary-button
              danger-button
            "
            id="clearButton"
          >
            Clear All Data
          </button>

          <input
            id="importFile"
            type="file"
            accept=".json,application/json"
            hidden
          >

        </div>

      </div>

      <div class="settings-section">

        <h3>
          APPEARANCE
        </h3>

        <div class="settings-list">

          <div class="settings-row">

            <div>

              <strong>
                Theme
              </strong>

              <span>
                Choose the display style.
              </span>

            </div>

            <div class="settings-control">

              <select id="themeSelect">

                <option
                  value="dark"
                  ${
                    data.settings.theme ===
                    "dark"
                      ? "selected"
                      : ""
                  }
                >
                  Dark
                </option>

                <option
                  value="light"
                  ${
                    data.settings.theme ===
                    "light"
                      ? "selected"
                      : ""
                  }
                >
                  Light
                </option>

                <option
                  value="system"
                  ${
                    data.settings.theme ===
                    "system"
                      ? "selected"
                      : ""
                  }
                >
                  System
                </option>

              </select>

            </div>

          </div>

        </div>

      </div>

      <div class="modal-actions">

        <button
          class="modal-close"
          id="settingsClose"
        >
          Close
        </button>

      </div>

    </div>

  `);

  document
    .getElementById(
      "settingsClose"
    )
    .addEventListener(
      "click",
      closeModal
    );

  document
    .getElementById(
      "settingsHide"
    )
    .addEventListener(
      "click",
      () => {

        closeModal();

        quickHide();

      }
    );

  document
    .getElementById(
      "editModeButton"
    )
    .addEventListener(
      "click",
      () => {

        editMode =
          !editMode;

        closeModal();

        renderAll();

      }
    );

  document
    .getElementById(
      "settingsGoal"
    )
    .addEventListener(
      "click",
      () => {

        closeModal();

        openGoalModal();

      }
    );

  document
    .getElementById(
      "themeSelect"
    )
    .addEventListener(
      "change",
      event => {

        data.settings.theme =
          event.target.value;

        saveData();

        applyTheme();

      }
    );

  document
    .getElementById(
      "exportButton"
    )
    .addEventListener(
      "click",
      exportData
    );

  document
    .getElementById(
      "importButton"
    )
    .addEventListener(
      "click",
      () => {

        document
          .getElementById(
            "importFile"
          )
          .click();

      }
    );

  document
    .getElementById(
      "importFile"
    )
    .addEventListener(
      "change",
      handleImport
    );

  document
    .getElementById(
      "clearButton"
    )
    .addEventListener(
      "click",
      confirmClearData
    );

}

function exportData() {

  const backup = {

    version: 2,

    entries:
      data.entries,

    settings:
      data.settings

  };

  const blob =
    new Blob(
      [
        JSON.stringify(
          backup,
          null,
          2
        )
      ],
      {
        type:
          "application/json"
      }
    );

  const url =
    URL.createObjectURL(
      blob
    );

  const anchor =
    document.createElement(
      "a"
    );

  anchor.href = url;

  anchor.download =
    `wa-backup-${todayKey()}.json`;

  document.body.appendChild(
    anchor
  );

  anchor.click();

  anchor.remove();

  URL.revokeObjectURL(
    url
  );

}

function handleImport(event) {

  const file =
    event.target.files?.[0];

  if (!file) {
    return;
  }

  const reader =
    new FileReader();

  reader.onload =
    () => {

      try {

        const imported =
          JSON.parse(
            reader.result
          );

        if (
          !isValidBackup(
            imported
          )
        ) {

          throw new Error(
            "Invalid"
          );

        }

        openModal(`

          <div class="modal-card">

            <span class="eyebrow">
              DATA
            </span>

            <h2>
              Import backup?
            </h2>

            <p class="modal-description">
              The current local data will be replaced.
            </p>

            <div class="modal-actions">

              <button
                class="modal-close"
                id="importCancel"
              >
                Cancel
              </button>

              <button
                class="primary-button"
                id="importConfirm"
              >
                Import
              </button>

            </div>

          </div>

        `);

        document
          .getElementById(
            "importCancel"
          )
          .addEventListener(
            "click",
            closeModal
          );

        document
          .getElementById(
            "importConfirm"
          )
          .addEventListener(
            "click",
            () => {

              data = {

                version: 2,

                entries:
                  sanitizeEntries(
                    imported.entries
                  ),

                settings: {

                  goal:
                    normalizeGoal(
                      imported
                        .settings
                        .goal
                    ),

                  theme:
                    [
                      "dark",
                      "light",
                      "system"
                    ].includes(
                      imported
                        .settings
                        .theme
                    )
                      ? imported
                          .settings
                          .theme
                      : "dark",

                  autoLock: 0

                }

              };

              saveData();

              closeModal();

              applyTheme();

              renderAll();

            }
          );

      } catch {

        openModal(`

          <div class="modal-card">

            <span class="eyebrow">
              DATA
            </span>

            <h2>
              Import failed
            </h2>

            <p class="modal-description">
              The selected file could not be used.
            </p>

            <div class="modal-actions">

              <button
                class="modal-close"
                id="importErrorClose"
              >
                Close
              </button>

            </div>

          </div>

        `);

        document
          .getElementById(
            "importErrorClose"
          )
          .addEventListener(
            "click",
            closeModal
          );

      }

    };

  reader.readAsText(
    file
  );

  event.target.value =
    "";

}

function isValidBackup(value) {

  return Boolean(

    value &&

    typeof value ===
      "object" &&

    typeof value.entries ===
      "object" &&

    value.entries !== null &&

    typeof value.settings ===
      "object" &&

    value.settings !== null

  );

}

function sanitizeEntries(
  entries
) {

  const clean = {};

  for (
    const [key, value]
    of Object.entries(
      entries || {}
    )
  ) {

    if (
      !parseDate(key)
    ) {
      continue;
    }

    if (
      !value ||
      typeof value !==
        "object"
    ) {
      continue;
    }

    const status =
      value.status ===
      "success"

        ? "success"

        : value.status ===
          "unsuccessful"

          ? "unsuccessful"

          : null;

    if (!status) {
      continue;
    }

    const rawCount =
      Number(
        value.count
      );

    clean[key] = {

      status,

      count:
        status ===
        "success"

          ? (
              Number.isFinite(
                rawCount
              )
                ? Math.max(
                    0,
                    Math.floor(
                      rawCount
                    )
                  )
                : 0
            )

          : 0

    };

  }

  return clean;

}

function confirmClearData() {

  openModal(`

    <div class="modal-card">

      <span class="eyebrow">
        DATA
      </span>

      <h2>
        Clear all data?
      </h2>

      <p class="modal-description">
        This cannot be undone.
      </p>

      <div class="modal-actions">

        <button
          class="modal-close"
          id="clearCancel"
        >
          Cancel
        </button>

        <button
          class="
            primary-button
            danger-button
          "
          id="clearConfirm"
        >
          Clear
        </button>

      </div>

    </div>

  `);

  document
    .getElementById(
      "clearCancel"
    )
    .addEventListener(
      "click",
      closeModal
    );

  document
    .getElementById(
      "clearConfirm"
    )
    .addEventListener(
      "click",
      () => {

        data =
          createDefaultData();

        saveData();

        editMode =
          false;

        closeModal();

        applyTheme();

        renderAll();

      }
    );

}

function quickHide() {

  hiddenMode =
    true;

  document
    .getElementById(
      "hideScreen"
    )
    .classList
    .remove(
      "hidden"
    );

}

function quickShow() {

  hiddenMode =
    false;

  document
    .getElementById(
      "hideScreen"
    )
    .classList
    .add(
      "hidden"
    );

}

function applyTheme() {

  const theme =
    data?.settings?.theme ||
    "dark";

  let isLight =
    false;

  if (
    theme === "light"
  ) {

    isLight =
      true;

  } else if (
    theme === "system"
  ) {

    isLight =
      window.matchMedia &&
      window.matchMedia(
        "(prefers-color-scheme: light)"
      ).matches;

  }

  document.body
    .classList
    .toggle(
      "light",
      isLight
    );

}

function renderMotivation() {

  const index =
    Math.floor(
      Math.random() *
      MOTIVATION.length
    );

  document
    .getElementById(
      "motivationMessage"
    )
    .textContent =
      MOTIVATION[index];

}

function openModal(
  content
) {

  closeModal();

  const root =
    document.getElementById(
      "modalRoot"
    );

  root.innerHTML = `

    <div
      class="modal-backdrop"
      id="modalBackdrop"
    >

      ${content}

    </div>

  `;

  const backdrop =
    document.getElementById(
      "modalBackdrop"
    );

  backdrop.addEventListener(
    "click",
    event => {

      if (
        event.target ===
        backdrop
      ) {

        closeModal();

      }

    }
  );

  currentModalCleanup =
    () => {

      root.innerHTML =
        "";

      currentModalCleanup =
        null;

    };

}

function closeModal() {

  if (
    currentModalCleanup
  ) {

    currentModalCleanup();

  } else {

    document
      .getElementById(
        "modalRoot"
      )
      .innerHTML =
        "";

  }

}