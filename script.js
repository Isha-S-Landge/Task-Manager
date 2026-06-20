// ─────────────────────────────────────────────
//  TASK MANAGER — script.js
//  All logic: Create, Read, Update, Delete
// ─────────────────────────────────────────────

// ─── DATA ────────────────────────────────────
let tasks = [
  { id: 1, title: "Prepare mock interview notes", priority: "high",   category: "Study",    deadline: getTomorrow(), done: false },
  { id: 2, title: "Organise document folder",      priority: "medium", category: "Personal", deadline: getTomorrow(), done: false },
  { id: 3, title: "Review C++ basics",             priority: "high",   category: "Study",    deadline: "",            done: true  },
];

let currentFilter = "all";
let nextId = 4;

// ─── HELPERS ─────────────────────────────────

// Returns tomorrow's date in YYYY-MM-DD format
function getTomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

// Checks if a deadline date has already passed
function isOverdue(deadline) {
  if (!deadline) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(deadline) < today;
}

// Formats date string to readable format e.g. "21 Jun 2025"
function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// ─── CREATE — Add a new task ──────────────────
function addTask() {
  const title = document.getElementById("task-title").value.trim();

  // Validation: title must not be empty
  if (!title) {
    alert("Please enter a task title!");
    document.getElementById("task-title").focus();
    return;
  }

  // Build the new task object
  const newTask = {
    id:       nextId++,
    title:    title,
    priority: document.getElementById("task-priority").value,
    category: document.getElementById("task-category").value,
    deadline: document.getElementById("task-deadline").value,
    done:     false
  };

  tasks.unshift(newTask); // add to top of the list
  document.getElementById("task-title").value = ""; // clear input
  render();
}

// ─── UPDATE — Toggle task complete/incomplete ─
function toggleDone(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done; // flip true <-> false
  }
  render();
}

// ─── DELETE — Remove a task ───────────────────
function deleteTask(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks = tasks.filter(t => t.id !== id); // keep all except this one
    render();
  }
}

// ─── FILTER — Show specific tasks ────────────
function setFilter(filterName, btn) {
  currentFilter = filterName;

  // Remove active class from all buttons, add to clicked one
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  render();
}

// ─── READ — Render tasks on screen ───────────
function render() {

  // 1. Update stat counters
  const total   = tasks.length;
  const done    = tasks.filter(t => t.done).length;
  const pending = total - done;

  document.getElementById("s-total").textContent   = total;
  document.getElementById("s-done").textContent    = done;
  document.getElementById("s-pending").textContent = pending;

  // 2. Show overdue reminder bar
  const overdues = tasks.filter(t => isOverdue(t.deadline) && !t.done);
  const bar = document.getElementById("reminder-bar");

  if (overdues.length > 0) {
    bar.style.display = "block";
    document.getElementById("reminder-text").textContent =
      overdues.length + " overdue task(s): " + overdues.map(t => t.title).join(", ");
  } else {
    bar.style.display = "none";
  }

  // 3. Apply selected filter
  let filtered = tasks.filter(t => {
    if (currentFilter === "pending") return !t.done;
    if (currentFilter === "done")    return t.done;
    if (currentFilter === "high")    return t.priority === "high" && !t.done;
    if (currentFilter === "overdue") return isOverdue(t.deadline) && !t.done;
    return true; // "all" — show everything
  });

  // 4. Build and inject HTML for each task
  const list = document.getElementById("task-list");

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty">
        <i class="fa-regular fa-circle-check"></i>
        No tasks here!
      </div>`;
    return;
  }

  list.innerHTML = filtered.map(t => `
    <div class="task ${t.done ? "done" : ""}">

      <!-- Complete / Undo button -->
      <button
        class="check-btn ${t.done ? "checked" : ""}"
        onclick="toggleDone(${t.id})"
        title="${t.done ? "Mark as pending" : "Mark as done"}"
      >
        ${t.done ? "✓" : ""}
      </button>

      <!-- Task info -->
      <div class="task-body">
        <div class="task-title">${t.title}</div>
        <div class="task-meta">
          <span class="badge p-${t.priority}">${t.priority.toUpperCase()}</span>
          <span class="badge cat-badge">${t.category}</span>
          ${t.deadline
            ? `<span class="deadline ${isOverdue(t.deadline) && !t.done ? "overdue" : ""}">
                 📅 ${formatDate(t.deadline)}
                 ${isOverdue(t.deadline) && !t.done ? " — OVERDUE" : ""}
               </span>`
            : ""}
        </div>
      </div>

      <!-- Delete button -->
      <button class="delete-btn" onclick="deleteTask(${t.id})" title="Delete task">
        🗑
      </button>

    </div>
  `).join("");
}

// ─── INIT — Run on page load ──────────────────
document.getElementById("task-deadline").value = getTomorrow();
render();
