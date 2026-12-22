// Калькулятор. Практическая работа №10, Қонысбай Бекдияр, ТИБ-24Р

// ===== Глобальное состояние: нужно нескольким функциям =====
let current = "0";        // число на экране (строкой)
let previous = null;      // первое число
let operator = null;      // выбранное действие
let startNew = false;     // следующая цифра начинает новое число
const history = [];       // история: массив объектов { a, b, op, result }

const display = document.getElementById("display");
const expression = document.getElementById("expression");

// ===== Маленькие стрелочные функции =====
const round = (x) => Math.round(x * 1e8) / 1e8;
const symbol = (op) => ({ "+": "+", "-": "−", "*": "×", "/": "÷", "%": "%" })[op];

// ===== Экран =====
function updateDisplay() {
  display.textContent = current;
  expression.textContent = operator ? `${previous} ${symbol(operator)}` : "";
}

// ===== Ввод =====
function inputDigit(d) {
  if (startNew || current === "0" || current === "Ошибка") {
    current = d;
    startNew = false;
  } else if (current.length < 15) {
    current += d;
  }
  updateDisplay();
}

function inputDot() {
  if (startNew || current === "Ошибка") {
    current = "0";
    startNew = false;
  }
  if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function chooseOperator(op) {
  if (current === "Ошибка") return;
  // второе действие подряд: сначала считаем то, что уже набрано
  if (operator !== null && !startNew) {
    equals();
    if (current === "Ошибка") return;
  }
  previous = Number(current);
  operator = op;
  startNew = true;
  updateDisplay();
}

// ===== Вычисление =====
function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? "Ошибка" : a / b;
    case "%": return b === 0 ? "Ошибка" : a % b;
  }
}

function equals() {
  if (operator === null) return;
  const a = previous;
  const b = Number(current);
  let result = calculate(a, b, operator);
  if (typeof result === "number") {
    result = round(result);
  }

  history.push({ a, b, op: operator, result });
  current = String(result);
  previous = null;
  operator = null;
  startNew = true;
  updateDisplay();
  showHistory();
}

// ===== Сброс и удаление =====
function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  startNew = false;
  updateDisplay();
}

function backspace() {
  if (startNew || current === "Ошибка") {
    current = "0";
    startNew = false;
  } else {
    current = current.slice(0, -1);
    if (current === "" || current === "-") {
      current = "0";
    }
  }
  updateDisplay();
}

// ===== История и статистика =====
function showHistory() {
  const list = document.getElementById("history");
  list.innerHTML = "";
  history.slice(-5).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.a} ${symbol(item.op)} ${item.b} = ${item.result}`;
    list.append(li);
  });

  const stats = document.getElementById("stats");
  if (history.length === 0) {
    stats.textContent = "Операций пока нет";
    return;
  }
  const sum = history
    .filter((h) => typeof h.result === "number")
    .reduce((total, h) => total + h.result, 0);
  const additions = history.filter((h) => h.op === "+").length;
  stats.textContent = `Операций: ${history.length}, сумма результатов: ${round(sum)}, сложений: ${additions}`;
}

function clearHistory() {
  history.length = 0;
  showHistory();
}

// ===== События мыши =====
document.querySelectorAll(".digit").forEach((btn) => {
  btn.addEventListener("click", (event) => inputDigit(event.target.dataset.value));
});

document.querySelectorAll(".op").forEach((btn) => {
  btn.addEventListener("click", (event) => chooseOperator(event.target.dataset.op));
});

document.getElementById("dotBtn").addEventListener("click", inputDot);
document.getElementById("clearBtn").addEventListener("click", clearAll);
document.getElementById("backBtn").addEventListener("click", backspace);
document.getElementById("equalsBtn").addEventListener("click", equals);
document.getElementById("clearHistoryBtn").addEventListener("click", clearHistory);

// ===== Клавиатура =====
function handleKey(event) {
  const key = event.key;
  if (key >= "0" && key <= "9") {
    inputDigit(key);
  } else if (key === "." || key === ",") {
    inputDot();
  } else if (["+", "-", "*", "/", "%"].includes(key)) {
    chooseOperator(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();   // иначе Enter ещё раз «нажмёт» кнопку, на которой фокус
    equals();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape") {
    clearAll();
  }
}

document.addEventListener("keydown", handleKey);
