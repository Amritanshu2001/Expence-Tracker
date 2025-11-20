const STORAGE_KEY = "expenses_v1";
const USERNAME_KEY = "username";
const BUDGET_KEY = "monthlyBudget";
const LAST_UPDATE_KEY = "expenses_last_update";

function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

function saveExpenses(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  localStorage.setItem(LAST_UPDATE_KEY, Date.now());
}

function formatCurrency(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

function getUsername() {
  return localStorage.getItem(USERNAME_KEY) || "friend";
}

function setUsername(name) {
  if (typeof name !== "string") return;
  localStorage.setItem(USERNAME_KEY, name);
  localStorage.setItem("username_last_update", Date.now());
}

function getMonthlyBudget() {
  const raw = localStorage.getItem(BUDGET_KEY);
  return raw ? Number(raw) : 30000;
}

function setMonthlyBudget(n) {
  const val = Number(n) || 0;
  localStorage.setItem(BUDGET_KEY, String(val));
  localStorage.setItem("budget_last_update", Date.now());
}

function computeStats(expenses) {
  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const byCat = {};

  expenses.forEach((e) => {
    const c = e.category || "Misc";
    byCat[c] = (byCat[c] || 0) + Number(e.amount || 0);
  });

  const topCategory =
    Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a])[0] || "—";

  return { total, byCat, topCategory };
}

window.API = {
  loadExpenses,
  saveExpenses,
  formatCurrency,
  computeStats,
  STORAGE_KEY,
  getUsername,
  setUsername,
  getMonthlyBudget,
  setMonthlyBudget,
};

window.ExpenseApp = window.API;

function $id(id) {
  return document.getElementById(id);
}

function fmt(n) {
  return window.API.formatCurrency(n);
}

function renderTable(expenses) {
  const tbody =
    document.querySelector("#table-main tbody") ||
    document.querySelector("#expenses-table tbody");

  if (!tbody) return;

  tbody.innerHTML = "";

  expenses.slice(0, 8).forEach((e) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${e.date || ""}</td>
      <td>${e.category || ""}</td>
      <td>${e.mode || e.desc || ""}</td>
      <td class="right">${fmt(e.amount)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderSummary(byCat) {
  const list = $id("summary-list");
  if (!list) return;

  list.innerHTML = "";

  const entries = Object.keys(byCat)
    .map((cat) => ({ cat, amt: byCat[cat] }))
    .sort((a, b) => b.amt - a.amt);

  if (entries.length === 0) {
    list.innerHTML = `<div class="summary-item">No spending yet</div>`;
    return;
  }

  entries.forEach((item) => {
    const div = document.createElement("div");
    div.className = "summary-item";
    div.innerHTML = `
      <div>${item.cat}</div>
      <div>${fmt(item.amt)}</div>
    `;
    list.appendChild(div);
  });
}

function renderStats(stats) {
  const totalEl = $id("total-expenses");
  if (totalEl) totalEl.textContent = fmt(stats.total);

  const budget = getMonthlyBudget();
  const remaining = budget - stats.total;

  const budgetEl = $id("budget-remaining");
  const warnEl = $id("budget-warning");

  if (budgetEl) budgetEl.textContent = fmt(remaining);

  if (remaining < 0) {
    budgetEl?.classList.add("negative");
    if (warnEl) warnEl.style.display = "block";
  } else {
    budgetEl?.classList.remove("negative");
    if (warnEl) warnEl.style.display = "none";
  }

  const topEl = $id("top-category");
  if (topEl) topEl.textContent = stats.topCategory;
}

function refreshUsername() {
  const u = getUsername();
  if ($id("username")) $id("username").textContent = u;
  if ($id("small-username")) $id("small-username").textContent = u;
}

function renderDashboard() {
  const expenses = loadExpenses();
  expenses.forEach((e) => (e.amount = Number(e.amount) || 0));

  const stats = computeStats(expenses);

  renderTable(expenses);
  renderStats(stats);
  renderSummary(stats.byCat);
}

function setupModal() {
  const modal = $id("settings-modal");
  const openBtn = $id("open-settings");
  const saveBtn = $id("settings-save");
  const cancelBtn = $id("settings-cancel");
  const inputName = $id("settings-username");
  const inputBudget = $id("settings-budget");

  function open() {
    inputName.value = getUsername();
    inputBudget.value = getMonthlyBudget();
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
  }

  function close() {
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
  }

  openBtn?.addEventListener("click", open);
  cancelBtn?.addEventListener("click", close);

  saveBtn?.addEventListener("click", () => {
    setUsername(inputName.value.trim());
    setMonthlyBudget(Number(inputBudget.value));
    refreshUsername();
    renderDashboard();
    close();
  });
}

function renderReport() {
  const body = document.querySelector("#report-table tbody");
  if (!body) return;

  const expenses = loadExpenses().sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  body.innerHTML = "";

  expenses.forEach((e) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${e.date}</td>
      <td>${e.category}</td>
      <td>${e.mode}</td>
      <td class="right">${fmt(e.amount)}</td>
      <td><button class="delete-btn" data-id="${e.id}">DELETE</button></td>
    `;
    body.appendChild(tr);
  });

  const total = expenses.reduce((s, x) => s + Number(x.amount || 0), 0);

  const t = $id("report-total");
  if (t) t.textContent = fmt(total);

  const delAll = $id("delete-all");
  if (delAll) delAll.disabled = expenses.length === 0;
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;

  const id = Number(btn.getAttribute("data-id"));
  if (!confirm("Delete this expense?")) return;

  const updated = loadExpenses().filter((x) => x.id !== id);
  saveExpenses(updated);

  renderReport();
});

document.addEventListener("DOMContentLoaded", () => {
  if (!$id("budget-warning")) {
    const warn = document.createElement("div");
    warn.id = "budget-warning";
    warn.style.display = "none";
    warn.textContent = "⚠️ You are out of budget! Please Extend Your Budget ";
    document.body.appendChild(warn);
  }

  refreshUsername();
  setupModal();
  renderDashboard();
  renderReport();

  window.addEventListener("storage", () => {
    refreshUsername();
    renderDashboard();
    renderReport();
  });
});
