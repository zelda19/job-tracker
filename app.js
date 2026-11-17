// ---------- config ----------
const STORAGE_KEY = "applications";
const STATUSES = ["applied", "followed-up", "interview", "offer", "rejected", "ghosted"];
const CSV_COLUMNS = ["id", "company", "role", "dateApplied", "followUpDate", "status", "notes"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FOLLOW_UP_DAYS = 7;

// ---------- storage ----------
let applications = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

// ---------- dates ----------
// All dates are "YYYY-MM-DD" strings. Parse as LOCAL midnight to avoid off-by-one bugs.
function toDateString(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayString() {
  return toDateString(new Date());
}

function parseDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function daysBetween(fromStr, toStr) {
  return Math.round((parseDate(toStr) - parseDate(fromStr)) / 86400000);
}

function daysSince(dateStr) {
  return daysBetween(dateStr, todayString());
}

function addDays(dateStr, n) {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + n);
  return toDateString(d);
}

function isDue(app) {
  const open = app.status === "applied" || app.status === "followed-up";
  return open && app.followUpDate <= todayString();
}

function formatDaysAgo(n) {
  if (n === 0) return "today";
  if (n === 1) return "1 day ago";
  return `${n} days ago`;
}

// ---------- csv ----------
function toCSV(apps) {
  const escape = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const rows = apps.map((a) => CSV_COLUMNS.map((c) => escape(a[c])).join(","));
  return [CSV_COLUMNS.join(","), ...rows].join("\r\n");
}

// Handles quoted fields, commas and newlines inside quotes, and "" escapes.
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

// ---------- stats ----------
function computeStats(apps) {
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const a of apps) {
    if (a.status in counts) counts[a.status]++;
  }
  const total = apps.length;
  const responded = counts.interview + counts.offer + counts.rejected;
  return {
    total,
    counts,
    interviews: counts.interview,
    offers: counts.offer,
    due: apps.filter(isDue).length,
    responseRate: total ? Math.round((responded / total) * 100) : 0,
    offerRate: total ? Math.round((counts.offer / total) * 100) : 0,
  };
}

// ---------- render ----------
function renderStats(stats) {
  const tiles = [
    ["Total applications", stats.total, "total"],
    ["Interviews", stats.interviews, "interviews"],
    ["Offers", stats.offers, "offers"],
    ["Response rate", `${stats.responseRate}%`, "response"],
    ["Follow-ups due", stats.due, "due"],
  ];
  document.getElementById("stats").replaceChildren(
    ...tiles.map(([label, value, name]) => {
      const tile = document.createElement("div");
      tile.className = `tile tile-${name}`;
      const l = document.createElement("span");
      l.className = "tile-label";
      l.textContent = label;
      const v = document.createElement("strong");
      v.className = "tile-value";
      v.textContent = value;
      tile.append(l, v);
      return tile;
    })
  );
}

function renderStageTable(stats) {
  const rows = STATUSES.map((s) => {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.className = `stage stage-${s}`;
    name.textContent = s;
    const count = document.createElement("td");
    count.textContent = stats.counts[s];
    tr.append(name, count);
    return tr;
  });
  document.getElementById("stage-body").replaceChildren(...rows);
  document.getElementById("offer-rate").textContent = `${stats.offerRate}%`;
}

function renderChart(stats) {
  const max = Math.max(1, ...Object.values(stats.counts));
  const cols = STATUSES.map((s) => {
    const col = document.createElement("div");
    col.className = "chart-col";

    const track = document.createElement("div");
    track.className = "chart-track";
    const count = document.createElement("span");
    count.className = "chart-count";
    count.textContent = stats.counts[s];
    const bar = document.createElement("div");
    bar.className = `chart-bar stage-${s}`;
    bar.style.height = `${Math.round((stats.counts[s] / max) * 150)}px`;
    track.append(count, bar);

    const label = document.createElement("span");
    label.className = "chart-label";
    label.textContent = s;

    col.append(track, label);
    return col;
  });
  document.getElementById("chart").replaceChildren(...cols);
}

function createCard(app) {
  const card = document.createElement("article");
  card.className = "card" + (isDue(app) ? " due" : "");
  card.style.borderLeftColor = `var(--c-${app.status})`;

  const title = document.createElement("h3");
  title.textContent = `${app.company} — ${app.role}`;

  const meta = document.createElement("p");
  let text = `Follow up: ${app.followUpDate}`;
  if (isDue(app)) {
    const overdue = daysSince(app.followUpDate);
    text += overdue > 0 ? ` (${overdue} day${overdue === 1 ? "" : "s"} overdue)` : " (due today)";
  }
  meta.textContent = text;

  const select = document.createElement("select");
  select.setAttribute("aria-label", `Status for ${app.company} — ${app.role}`);
  for (const s of STATUSES) {
    const option = document.createElement("option");
    option.value = s;
    option.textContent = s;
    option.selected = s === app.status;
    select.append(option);
  }
  select.addEventListener("change", () => updateStatus(app.id, select.value));

  card.append(title, meta, select);

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Details";
  const applied = document.createElement("p");
  applied.textContent = `Applied ${formatDaysAgo(daysSince(app.dateApplied))}`;
  details.append(summary, applied);
  if (app.notes) {
    const notes = document.createElement("p");
    notes.className = "notes";
    notes.textContent = app.notes;
    details.append(notes);
  }
  card.append(details);
  return card;
}

function renderBoard(apps) {
  // Keep the existing statuses and stored records; only their presentation changes.
  const columns = STATUSES.map((status) => {
    const column = document.createElement("section");
    column.className = "board-column";
    column.dataset.status = status;
    const heading = document.createElement("header");
    heading.className = "column-heading";
    const title = document.createElement("h3");
    title.id = `column-${status}`;
    column.setAttribute("aria-labelledby", title.id);
    const dot = document.createElement("span");
    dot.className = "column-dot";
    dot.style.background = `var(--c-${status})`;
    dot.setAttribute("aria-hidden", "true");
    title.append(dot, status.replaceAll("-", " "));
    const matching = apps.filter((app) => app.status === status);
    const count = document.createElement("span");
    count.className = "column-count";
    count.textContent = matching.length;
    heading.append(title, count);
    const cards = document.createElement("div");
    cards.className = "column-cards";
    if (matching.length) {
      cards.append(...matching.map(createCard));
    } else {
      const empty = document.createElement("p");
      empty.className = "column-empty";
      empty.textContent = "No applications";
      cards.append(empty);
    }
    column.append(heading, cards);
    return column;
  });
  document.getElementById("app-list").replaceChildren(...columns);
}

function render() {
  const stats = computeStats(applications);
  renderStats(stats);
  renderStageTable(stats);
  renderChart(stats);

  const dueSection = document.getElementById("due-section");
  const dueList = document.getElementById("due-list");

  const due = applications.filter(isDue).sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));
  dueList.replaceChildren(...due.map(createCard));
  dueSection.hidden = due.length === 0;

  const all = [...applications].sort((a, b) => b.dateApplied.localeCompare(a.dateApplied));
  renderBoard(all);
}

// ---------- actions ----------
function addApplication(data) {
  applications.push({
    id: Date.now().toString(),
    company: data.company.trim(),
    role: data.role.trim(),
    dateApplied: data.dateApplied,
    followUpDate: data.followUpDate,
    status: "applied",
    notes: (data.notes || "").trim(),
  });
  save();
  render();
}

function updateStatus(id, status) {
  const app = applications.find((a) => a.id === id);
  if (!app) return;
  app.status = status;
  save();
  render();
}

function exportCSV() {
  // BOM at the start makes Excel read the file as UTF-8
  const blob = new Blob(["\uFEFF" + toCSV(applications)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `applications-${todayString()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function importCSV(file) {
  const text = (await file.text()).replace(/^\uFEFF/, "");
  const [header, ...rows] = parseCSV(text);
  if (!header) return alert("That file is empty.");

  const idx = Object.fromEntries(header.map((h, i) => [h.trim(), i]));
  const required = ["company", "role", "dateApplied", "followUpDate"];
  const missing = required.filter((c) => !(c in idx));
  if (missing.length) return alert(`Missing column(s): ${missing.join(", ")}`);

  const imported = [];
  let skipped = 0;

  for (const r of rows) {
    if (!r.some((x) => x.trim())) continue; // blank row
    const get = (c) => (c in idx ? (r[idx[c]] ?? "").trim() : "");
    const app = {
      id: /^\d+$/.test(get("id")) ? get("id") : (Date.now() + imported.length).toString(),
      company: get("company"),
      role: get("role"),
      dateApplied: get("dateApplied"),
      followUpDate: get("followUpDate"),
      status: STATUSES.includes(get("status")) ? get("status") : "applied",
      notes: get("notes"),
    };
    if (!app.company || !app.role || !DATE_RE.test(app.dateApplied) || !DATE_RE.test(app.followUpDate)) {
      skipped++;
      continue;
    }
    imported.push(app);
  }

  const msg = `Replace your ${applications.length} saved application(s) with ${imported.length} from the file?` +
    (skipped ? ` (${skipped} row(s) skipped: bad dates or missing company/role)` : "");
  if (!confirm(msg)) return;

  applications = imported;
  save();
  render();
}

// ---------- init ----------
function init() {
  const form = document.getElementById("app-form");
  const dateApplied = form.elements.dateApplied;
  const followUpDate = form.elements.followUpDate;

  function updateNavigation() {
    const current = location.hash || "#dashboard";
    for (const link of document.querySelectorAll(".sidebar-nav a")) {
      const active = link.getAttribute("href") === current;
      link.classList.toggle("is-current", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  window.addEventListener("hashchange", updateNavigation);
  updateNavigation();

  function setDefaultDates() {
    dateApplied.value = todayString();
    followUpDate.value = addDays(dateApplied.value, FOLLOW_UP_DAYS);
  }

  dateApplied.addEventListener("change", () => {
    if (DATE_RE.test(dateApplied.value)) {
      followUpDate.value = addDays(dateApplied.value, FOLLOW_UP_DAYS);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    addApplication(Object.fromEntries(new FormData(form)));
    form.reset();
    setDefaultDates();
  });

  document.getElementById("export-btn").addEventListener("click", exportCSV);
  document.getElementById("import-input").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) importCSV(file);
    event.target.value = "";
  });

  setDefaultDates();
  render();
}

init();
