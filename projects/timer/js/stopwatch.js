// Модуль секундомера: хранит состояние и считает время

let startTime = 0;     // момент последнего «Старт» (Date.now())
let elapsed = 0;       // время, накопленное до последней паузы
let intervalId = null; // идентификатор интервала, null — секундомер стоит
let laps = 0;

// Текущее время секундомера. Считается от часов компьютера, а не от числа
// срабатываний интервала, поэтому не сбивается, когда вкладка в фоне.
export function getTime() {
  return intervalId === null ? elapsed : elapsed + (Date.now() - startTime);
}

export function isRunning() {
  return intervalId !== null;
}

// onTick вызывается каждые 10 мс, чтобы обновить табло
export function start(onTick) {
  if (intervalId !== null) return;   // уже идёт: второй интервал не запускаем
  startTime = Date.now();
  intervalId = setInterval(() => onTick(getTime()), 10);
}

export function pause() {
  if (intervalId === null) return;
  elapsed += Date.now() - startTime;
  clearInterval(intervalId);
  intervalId = null;
}

export function reset() {
  clearInterval(intervalId);
  intervalId = null;
  elapsed = 0;
  laps = 0;
}

// возвращает номер круга и время на момент нажатия
export function lap() {
  laps += 1;
  return { number: laps, time: getTime() };
}
