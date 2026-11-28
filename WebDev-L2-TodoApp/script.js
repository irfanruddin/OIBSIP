const STORAGE_KEY = "oibsip-todo-tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");
const pendingEmpty = document.getElementById("pendingEmpty");
const completedEmpty = document.getElementById("completedEmpty");
const statusMessage = document.getElementById("statusMessage");

let tasks = loadTasks();
let editingTaskId = null;

function isValidTask(task) {
  return (
    task !== null &&
    typeof task === "object" &&
    typeof task.id === "string" &&
    typeof task.text === "string" &&
    task.text.trim() !== "" &&
    typeof task.createdAt === "string" &&
    !Number.isNaN(Date.parse(task.createdAt)) &&
    (task.completedAt === null ||
      (typeof task.completedAt === "string" && !Number.isNaN(Date.parse(task.completedAt))))
  );
}

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (savedTasks === null) {
      return [];
    }

    const parsedTasks = JSON.parse(savedTasks);

    if (!Array.isArray(parsedTasks)) {
      throw new Error("Saved tasks are not in the expected format.");
    }

    const validTasks = parsedTasks.filter(isValidTask);
    if (validTasks.length !== parsedTasks.length) {
      setStatus("Some saved tasks were invalid and couldn't be displayed.");
    }

    return validTasks;
  } catch (error) {
    console.error("Unable to load saved tasks:", error);
    setStatus("Saved tasks couldn't be loaded. You can still add tasks in this session.");
    return [];
  }
}

function setStatus(message) {
  statusMessage.textContent = message;
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    setStatus("");
  } catch (error) {
    console.error("Unable to save tasks:", error);
    setStatus("Changes couldn't be saved in this browser. They may not persist after refresh.");
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function createButton(label, action, className = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.className = `task-button ${className}`.trim();
  return button;
}

function renderTask(task) {
  const item = document.createElement("li");
  item.className = "task-item";
  item.dataset.taskId = task.id;

  if (editingTaskId === task.id) {
    const editForm = document.createElement("form");
    editForm.className = "edit-form";
    editForm.dataset.taskId = task.id;

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.value = task.text;
    editInput.maxLength = 500;
    editInput.setAttribute("aria-label", "Edit task");
    editInput.required = true;

    const editActions = document.createElement("div");
    editActions.className = "task-actions";
    const saveButton = createButton("Save", "save", "save-button");
    saveButton.type = "submit";
    editActions.append(
      saveButton,
      createButton("Cancel", "cancel", "secondary-button")
    );

    editForm.append(editInput, editActions);
    item.append(editForm);
    return item;
  }

  const content = document.createElement("div");
  content.className = "task-content";

  const completionLabel = document.createElement("label");
  completionLabel.className = "task-check";
  const completionCheckbox = document.createElement("input");
  completionCheckbox.type = "checkbox";
  completionCheckbox.checked = Boolean(task.completedAt);
  completionCheckbox.setAttribute(
    "aria-label",
    task.completedAt ? `Mark ${task.text} as pending` : `Mark ${task.text} as complete`
  );
  const checkmark = document.createElement("span");
  checkmark.className = "checkmark";
  checkmark.setAttribute("aria-hidden", "true");
  completionLabel.append(completionCheckbox, checkmark);

  const details = document.createElement("div");
  details.className = "task-details";

  const text = document.createElement("p");
  text.className = "task-text";
  text.textContent = task.text;
  details.append(text);

  const timestamps = document.createElement("p");
  timestamps.className = "task-timestamps";
  const added = document.createElement("time");
  added.dateTime = task.createdAt;
  added.textContent = `Added ${formatDate(task.createdAt)}`;
  timestamps.append(added);

  if (task.completedAt) {
    const completed = document.createElement("time");
    completed.dateTime = task.completedAt;
    completed.textContent = `Completed ${formatDate(task.completedAt)}`;
    timestamps.append(document.createTextNode(" · "), completed);
  }

  details.append(timestamps);
  content.append(completionLabel, details);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  actions.append(
    createButton("Edit", "edit", "secondary-button"),
    createButton("Delete", "delete", "delete-button")
  );

  item.append(content, actions);
  return item;
}

function render() {
  const pending = tasks.filter((task) => task.completedAt === null);
  const completed = tasks.filter((task) => task.completedAt !== null);

  pendingCount.textContent = `${pending.length} pending`;
  completedCount.textContent = `${completed.length} completed`;
  pendingEmpty.hidden = pending.length > 0;
  completedEmpty.hidden = completed.length > 0;

  pendingTasks.replaceChildren(...pending.map(renderTask));
  completedTasks.replaceChildren(...completed.map(renderTask));

  if (editingTaskId !== null) {
    const editItem = [...document.querySelectorAll(".task-item")].find(
      (item) => item.dataset.taskId === editingTaskId
    );
    const editInput = editItem?.querySelector("input");
    editInput?.focus();
    editInput?.select();
  }
}

function createId() {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (text === "") {
    taskInput.focus();
    return;
  }

  tasks.push({
    id: createId(),
    text,
    createdAt: new Date().toISOString(),
    completedAt: null,
  });
  taskInput.value = "";
  render();
  saveTasks();
  taskInput.focus();
});

function handleTaskClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const item = button.closest(".task-item");
  const task = tasks.find((currentTask) => currentTask.id === item?.dataset.taskId);
  if (!task) {
    return;
  }

  switch (button.dataset.action) {
    case "edit":
      editingTaskId = task.id;
      render();
      break;
    case "cancel":
      editingTaskId = null;
      render();
      break;
    case "delete":
      tasks = tasks.filter((currentTask) => currentTask.id !== task.id);
      editingTaskId = null;
      render();
      saveTasks();
      break;
  }
}

pendingTasks.addEventListener("click", handleTaskClick);
completedTasks.addEventListener("click", handleTaskClick);

function handleTaskChange(event) {
  const checkbox = event.target;
  if (!(checkbox instanceof HTMLInputElement) || checkbox.type !== "checkbox") {
    return;
  }

  const item = checkbox.closest(".task-item");
  const task = tasks.find((currentTask) => currentTask.id === item?.dataset.taskId);
  if (!task) {
    return;
  }

  task.completedAt = checkbox.checked ? new Date().toISOString() : null;
  editingTaskId = null;
  render();
  saveTasks();
}

pendingTasks.addEventListener("change", handleTaskChange);
completedTasks.addEventListener("change", handleTaskChange);

function handleEditSubmit(event) {
  const editForm = event.target.closest(".edit-form");
  if (!editForm) {
    return;
  }

  event.preventDefault();
  const task = tasks.find((currentTask) => currentTask.id === editForm.dataset.taskId);
  const editedText = editForm.querySelector("input").value.trim();

  if (!task || editedText === "") {
    setStatus("A task can't be empty. Enter some text or cancel editing.");
    return;
  }

  task.text = editedText;
  editingTaskId = null;
  render();
  saveTasks();
}

pendingTasks.addEventListener("submit", handleEditSubmit);
completedTasks.addEventListener("submit", handleEditSubmit);

render();
