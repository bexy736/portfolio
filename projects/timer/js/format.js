// Модуль форматирования времени

// pad(7) → "07", pad(5, 3) → "005"
export function pad(n, len = 2) {
  return String(n).padStart(len, "0");
}

// миллисекунды → "03:07.45" (минуты, секунды, сотые)
export function formatStopwatch(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${pad(minutes)}:${pad(seconds)}.${pad(hundredths)}`;
}

// секунды → "04:59"
export function formatTimer(seconds) {
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

// промис, который выполнится через ms миллисекунд
export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
