// Игра «Угадай число». Практическая работа №9, Қонысбай Бекдияр, ТИБ-24Р

// ---------- Элементы страницы ----------
const level = document.getElementById("level");
const input = document.getElementById("guess");
const hint = document.getElementById("hint");
const counter = document.getElementById("counter");
const historyText = document.getElementById("history");
const bar = document.getElementById("bar");
const newBtn = document.getElementById("newBtn");
const checkBtn = document.getElementById("checkBtn");

// ---------- Состояние игры ----------
let secret;              // загаданное число
let max;                 // верхняя граница
let maxAttempts;         // лимит попыток
let attempts = 0;        // сделано попыток
let history = "";        // история попыток
let isGameOver = true;   // пока не нажали «Новая игра», играть нельзя

// ---------- Новая игра ----------
newBtn.addEventListener("click", () => {
  switch (level.value) {
    case "easy":
      max = 10;
      maxAttempts = 4;
      break;
    case "hard":
      max = 1000;
      maxAttempts = 10;
      break;
    default:             // medium
      max = 100;
      maxAttempts = 7;
  }

  secret = Math.floor(Math.random() * max) + 1;
  attempts = 0;
  history = "";
  isGameOver = false;

  hint.textContent = `Я загадал число от 1 до ${max}. Ваш ход!`;
  hint.style.color = "blue";
  counter.textContent = `Попытка 0 из ${maxAttempts}`;
  historyText.textContent = "";
  bar.textContent = "";
  input.value = "";

  console.log("Загадано число:", secret);
});

// ---------- Проверка числа ----------
checkBtn.addEventListener("click", () => {
  // игра не начата или уже закончилась: попытку не считаем
  if (isGameOver) {
    if (secret === undefined) {
      hint.textContent = "Сначала нажмите «Новая игра»";
    }
    return;
  }

  const guess = Number(input.value);

  // пустое поле проверяем отдельно, потому что Number("") равно 0
  if (input.value === "" || isNaN(guess)) {
    hint.textContent = "Ошибка: введите число";
    hint.style.color = "blue";
    return;
  }
  if (!Number.isInteger(guess) || guess < 1 || guess > max) {
    hint.textContent = `Ошибка: нужно целое число от 1 до ${max}`;
    hint.style.color = "blue";
    return;
  }

  attempts++;
  const isWin = guess === secret;
  let message;

  if (isWin) {
    const word = attempts === 1 ? "попытку" : attempts < 5 ? "попытки" : "попыток";
    message = `Поздравляю! Вы угадали число ${secret} за ${attempts} ${word}`;
    history += `${guess} ✓`;
    isGameOver = true;
  } else {
    if (guess < secret) {
      message = "Загаданное число больше.";
      history += `${guess} ↑ `;
    } else {
      message = "Загаданное число меньше.";
      history += `${guess} ↓ `;
    }
    if (Math.abs(guess - secret) < 5) {
      message += " Очень близко!";
    }
    if (attempts === maxAttempts) {
      message = `Вы проиграли, было загадано число ${secret}`;
      isGameOver = true;
    }
  }

  hint.textContent = message;
  hint.style.color = isWin ? "green" : isGameOver ? "red" : "blue";
  counter.textContent = `Попытка ${attempts} из ${maxAttempts}`;
  historyText.textContent = `История: ${history}`;
  input.value = "";

  // ---------- Отчёт после конца игры: ■ потрачено, □ осталось ----------
  if (isGameOver) {
    let squares = "";
    for (let i = 1; i <= maxAttempts; i++) {
      squares += i <= attempts ? "■" : "□";
    }
    bar.textContent = squares;
  }
});
