// Список дел. Практическая работа №11, Қонысбай Бекдияр, ТИБ-24Р

const form = document.querySelector("#form");
const input = document.querySelector("#input");
const priority = document.querySelector("#priority");
const formError = document.querySelector("#formError");
const list = document.querySelector("#list");
const counter = document.querySelector("#counter");
const filterButtons = document.querySelectorAll(".filter");

let currentFilter = "all";   // выбранный фильтр запоминаем, чтобы применять его к новым задачам

// ===== Замыкание: номера задач =====
// count живёт внутри createCounter, снаружи его не изменить.
// Номера только растут, поэтому после удаления не повторяются.
function createCounter() {
  let count = 0;
  return () => ++count;
}
const nextId = createCounter();

// ===== Создание задачи =====
function createTask(text, level) {
  const li = document.createElement("li");
  li.classList.add(level);
  li.dataset.id = nextId();

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.setAttribute("aria-label", "Выполнено");

  const num = document.createElement("small");
  num.className = "num";
  num.textContent = `#${li.dataset.id}`;

  const span = document.createElement("span");
  span.textContent = text;              // только textContent: теги покажутся как текст

  const del = document.createElement("button");
  del.type = "button";
  del.className = "delete";
  del.textContent = "✕";
  del.setAttribute("aria-label", "Удалить задачу");

  li.append(checkbox, num, span, del);
  return li;
}

// ===== Счётчик =====
function updateCounter() {
  const total = list.querySelectorAll("li").length;
  const done = list.querySelectorAll("li.done").length;
  counter.textContent = `Всего: ${total} · Выполнено: ${done} · Осталось: ${total - done}`;
}

// ===== Фильтр =====
function applyFilter(filter) {
  list.querySelectorAll("li").forEach((li) => {
    const isDone = li.classList.contains("done");
    const hide = (filter === "active" && isDone) || (filter === "done" && !isDone);
    li.classList.toggle("hidden", hide);
  });
}

// ===== Отправка формы =====
form.addEventListener("submit", (event) => {
  event.preventDefault();                 // страница не перезагружается
  const text = input.value.trim();
  if (text === "") {
    formError.textContent = "Введите текст задачи";
    input.focus();
    return;
  }
  formError.textContent = "";

  const li = createTask(text, priority.value);
  if (priority.value === "high") {
    list.prepend(li);                     // важные задачи наверх
  } else {
    list.append(li);
  }

  input.value = "";
  input.focus();
  applyFilter(currentFilter);
  updateCounter();
});

// убираем сообщение об ошибке, как только начали печатать
input.addEventListener("input", () => {
  formError.textContent = "";
});

// ===== Делегирование: один обработчик на весь список =====
list.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  if (!li) return;

  if (event.target.matches('input[type="checkbox"]')) {
    li.classList.toggle("done", event.target.checked);
    applyFilter(currentFilter);
    updateCounter();
  }

  if (event.target.closest(".delete")) {
    if (confirm("Удалить задачу?")) {
      li.remove();
      updateCounter();
    }
  }
});

// ===== Редактирование по двойному щелчку =====
list.addEventListener("dblclick", (event) => {
  const span = event.target.closest("li span");
  if (!span) return;

  const oldText = span.textContent;
  const field = document.createElement("input");
  field.className = "edit";
  field.value = oldText;
  span.replaceWith(field);
  field.focus();
  field.select();

  // функция обратного вызова: возвращает span с новым или старым текстом
  let finished = false;
  const finish = (save) => {
    if (finished) return;   // replaceWith убирает поле, браузер шлёт blur — второй раз не выполняем
    finished = true;
    const newText = field.value.trim();
    span.textContent = save && newText !== "" ? newText : oldText;
    field.replaceWith(span);
  };

  field.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });
  field.addEventListener("blur", () => finish(false));   // щелчок мимо поля — отмена
});

// ===== Кнопки-фильтры =====
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    applyFilter(currentFilter);
  });
});

updateCounter();
