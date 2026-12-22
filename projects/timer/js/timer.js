// Модуль таймера обратного отсчёта

let intervalId = null;

// Каждую секунду вызывает onTick(осталось), в конце — onFinish().
// Обе функции передаёт main.js: это функции обратного вызова.
export function startTimer(totalSeconds, onTick, onFinish) {
  stopTimer();
  const end = Date.now() + totalSeconds * 1000;
  onTick(totalSeconds);

  intervalId = setInterval(() => {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    onTick(left);
    if (left === 0) {
      stopTimer();
      onFinish();
    }
  }, 1000);
}

export function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
}
