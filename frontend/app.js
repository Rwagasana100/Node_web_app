const statusBox = document.querySelector("#status");
const refreshButton = document.querySelector("#refresh");

// ===== Backend Status =====
async function loadStatus() {
  statusBox.textContent = "Loading...";
  try {
    const response = await fetch("/api");
    const data = await response.json();
    statusBox.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    statusBox.textContent = `Could not reach backend: ${error.message}`;
  }
}

refreshButton.addEventListener("click", loadStatus);
loadStatus();

// ===== Counter Widget =====
let count = parseInt(localStorage.getItem("counter")) || 0;
const counterDisplay = document.querySelector("#counter");
const incrementBtn = document.querySelector("#incrementBtn");
const decrementBtn = document.querySelector("#decrementBtn");
const resetBtn = document.querySelector("#resetBtn");

function updateCounter() {
  counterDisplay.textContent = count;
  localStorage.setItem("counter", count);
  counterDisplay.style.transform = "scale(1.1)";
  setTimeout(() => {
    counterDisplay.style.transform = "scale(1)";
  }, 100);
}

incrementBtn.addEventListener("click", () => {
  count++;
  updateCounter();
});

decrementBtn.addEventListener("click", () => {
  count--;
  updateCounter();
});

resetBtn.addEventListener("click", () => {
  count = 0;
  updateCounter();
});

updateCounter();

// ===== Todo List Widget =====
const todoInput = document.querySelector("#todoInput");
const addTodoBtn = document.querySelector("#addTodoBtn");
const todoList = document.querySelector("#todoList");

let todos = JSON.parse(localStorage.getItem("todos")) || [];

function renderTodos() {
  todoList.innerHTML = "";
  todos.forEach((todo, index) => {
    const li = document.createElement("li");
    li.className = `todo-item ${todo.completed ? "completed" : ""}`;
    li.innerHTML = `
      <input type="checkbox" ${todo.completed ? "checked" : ""} class="todo-checkbox" data-index="${index}">
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="todo-delete" data-index="${index}">×</button>
    `;
    todoList.appendChild(li);
  });

  document.querySelectorAll(".todo-checkbox").forEach(cb => {
    cb.addEventListener("change", (e) => {
      todos[e.target.dataset.index].completed = e.target.checked;
      localStorage.setItem("todos", JSON.stringify(todos));
      renderTodos();
    });
  });

  document.querySelectorAll(".todo-delete").forEach(btn => {
    btn.addEventListener("click", (e) => {
      todos.splice(e.target.dataset.index, 1);
      localStorage.setItem("todos", JSON.stringify(todos));
      renderTodos();
    });
  });
}

addTodoBtn.addEventListener("click", () => {
  if (todoInput.value.trim()) {
    todos.push({ text: todoInput.value.trim(), completed: false });
    localStorage.setItem("todos", JSON.stringify(todos));
    todoInput.value = "";
    renderTodos();
  }
});

todoInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTodoBtn.click();
});

renderTodos();

// ===== Theme Switcher =====
const lightBtn = document.querySelector("#lightBtn");
const darkBtn = document.querySelector("#darkBtn");
const autoBtn = document.querySelector("#autoBtn");

const currentTheme = localStorage.getItem("theme") || "light";
applyTheme(currentTheme);

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  
  if (theme === "dark") {
    document.documentElement.style.colorScheme = "dark";
    document.documentElement.style.background = "#0f1419";
    document.documentElement.style.color = "#e1e8f0";
  } else if (theme === "light") {
    document.documentElement.style.colorScheme = "light";
    document.documentElement.style.background = "#f5f7fb";
    document.documentElement.style.color = "#172033";
  } else if (theme === "auto") {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.style.colorScheme = prefersDark ? "dark" : "light";
  }

  updateThemeButtons(theme);
  localStorage.setItem("theme", theme);
}

function updateThemeButtons(theme) {
  [lightBtn, darkBtn, autoBtn].forEach(btn => btn.classList.remove("active"));
  if (theme === "light") lightBtn.classList.add("active");
  if (theme === "dark") darkBtn.classList.add("active");
  if (theme === "auto") autoBtn.classList.add("active");
}

lightBtn.addEventListener("click", () => applyTheme("light"));
darkBtn.addEventListener("click", () => applyTheme("dark"));
autoBtn.addEventListener("click", () => applyTheme("auto"));

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
