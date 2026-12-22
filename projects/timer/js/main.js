// Главный модуль: связывает кнопки с функциями других модулей
// Практическая работа №12, Қонысбай Бекдияр, ТИБ-24Р
import { formatStopwatch, formatTimer, delay } from "./format.js";
import * as stopwatch from "./stopwatch.js";
import { startTimer, stopTimer } from "./timer.js";

const $ = (id) => document.getElementById(id);
const pageTitle = document.title;

// ===================== Секундомер =====================
const swDisplay = $("swDisplay");
const swStart = $("swStart");
const swPause = $("swPause");
const swLap = $("swLap");
const swReset = $("swReset");
const lapsList = $("laps");

const showStopwatch = (ms) => {
  swDisplay.textContent = formatStopwatch(ms);
};

// какие кнопки доступны в каждом состоянии
function updateStopwatchButtons() {
  const running = stopwatch.isRunning();
  const hasTime = stopwatch.getTime() > 0;
  swStart.disabled = running;
  swPause.disabled = !running;
  swLap.disabled = !running;
  swReset.disabled = running || !hasTime;
  swStart.textContent = !running && hasTime ? "Продолжить" : "Старт";
}

swStart.addEventListener("click", () => {
  stopwatch.start(showStopwatch);
  updateStopwatchButtons();
});

swPause.addEventListener("click", () => {
  stopwatch.pause();
  showStopwatch(stopwatch.getTime());
  updateStopwatchButtons();
});

swLap.addEventListener("click", () => {
  const { number, time } = stopwatch.lap();
  const li = document.createElement("li");
  li.textContent = `Круг ${number} — ${formatStopwatch(time)}`;
  lapsList.append(li);
});

swReset.addEventListener("click", () => {
  stopwatch.reset();
  showStopwatch(0);
  lapsList.innerHTML = "";
  updateStopwatchButtons();
});

// ===================== Таймер =====================
const tMin = $("tMin");
const tSec = $("tSec");
const tDisplay = $("tDisplay");
const tStart = $("tStart");
const tStop = $("tStop");
const tMessage = $("tMessage");

let cancelled = false;   // «Стоп» во время отсчёта 3… 2… 1…

function showMessage(text, isError = false) {
  tMessage.textContent = text;
  tMessage.classList.toggle("error", isError);
}

function resetTimerView() {
  tDisplay.classList.remove("warning", "finished");
  document.title = pageTitle;
}

// проверка ввода: возвращает число секунд или null
function readSeconds() {
  const min = Number(tMin.value);
  const sec = Number(tSec.value);
  if (!Number.isInteger(min) || !Number.isInteger(sec)) {
    showMessage("Введите целые числа", true);
    return null;
  }
  if (min < 0) {
    showMessage("Минуты не могут быть отрицательными", true);
    return null;
  }
  if (sec < 0 || sec > 59) {
    showMessage("Секунды должны быть от 0 до 59", true);
    return null;
  }
  if (min * 60 + sec === 0) {
    showMessage("Время должно быть больше нуля", true);
    return null;
  }
  return min * 60 + sec;
}

const onTick = (left) => {
  tDisplay.textContent = formatTimer(left);
  tDisplay.classList.toggle("warning", left <= 10);
};

const onFinish = () => {
  tDisplay.classList.remove("warning");
  tDisplay.classList.add("finished");
  showMessage("Время вышло!");
  document.title = "⏰ Время вышло!";
  tStart.disabled = false;
  tStop.disabled = true;
};

tStart.addEventListener("click", async () => {
  const total = readSeconds();
  if (total === null) return;

  resetTimerView();
  showMessage("");
  cancelled = false;
  tStart.disabled = true;
  tStop.disabled = false;

  // асинхронный отсчёт перед стартом
  for (const word of ["3…", "2…", "1…", "Поехали!"]) {
    if (cancelled) return;
    tDisplay.textContent = word;
    await delay(word === "Поехали!" ? 600 : 1000);
  }
  if (cancelled) return;

  startTimer(total, onTick, onFinish);
});

tStop.addEventListener("click", () => {
  cancelled = true;
  stopTimer();
  resetTimerView();
  // остановили во время «3… 2… 1…» — возвращаем на табло введённое время
  if (!tDisplay.textContent.includes(":")) {
    tDisplay.textContent = formatTimer(Number(tMin.value) * 60 + Number(tSec.value));
  }
  showMessage("Таймер остановлен");
  tStart.disabled = false;
  tStop.disabled = true;
});

// пока таймер не идёт, табло показывает введённое время
[tMin, tSec].forEach((field) => {
  field.addEventListener("input", () => {
    if (!tStop.disabled) return;
    const total = Number(tMin.value) * 60 + Number(tSec.value);
    if (Number.isInteger(total) && total >= 0) tDisplay.textContent = formatTimer(total);
  });
});

// для проверки в консоли (модули не видны из консоли напрямую)
window.format = { formatStopwatch, formatTimer };
