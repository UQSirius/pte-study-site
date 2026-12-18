const STORE_KEY = "pte-tracker-v1";
const TARGET_KEY = "pte-tracker-target";
const SKILLS = ["overall", "speaking", "writing", "reading", "listening"];
const SVG_NS = "http://www.w3.org/2000/svg";

let entries = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");

const form = document.getElementById("entry-form");
const metric = document.getElementById("metric");
const target = document.getElementById("target");
const chart = document.getElementById("chart");
const chartEmpty = document.getElementById("chart-empty");
const tbody = document.getElementById("entries");

form.date.valueAsDate = new Date();
target.value = localStorage.getItem(TARGET_KEY) || "";

function save() {
  entries.sort((a, b) => a.date.localeCompare(b.date));
  localStorage.setItem(STORE_KEY, JSON.stringify(entries));
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const entry = { date: form.date.value, source: form.source.value, notes: form.notes.value.trim() };
  SKILLS.forEach((skill) => {
    entry[skill] = form[skill].value === "" ? null : Number(form[skill].value);
  });
  entries.push(entry);
  save();
  SKILLS.forEach((skill) => { form[skill].value = ""; });
  form.notes.value = "";
});

metric.addEventListener("change", render);
target.addEventListener("input", () => {
  localStorage.setItem(TARGET_KEY, target.value);
  render();
});

function cell(row, text, className) {
  const td = row.insertCell();
  td.textContent = text;
  if (className) td.className = className;
}

function renderTable() {
  tbody.innerHTML = "";
  entries.slice().reverse().forEach((entry) => {
    const row = tbody.insertRow();
    cell(row, entry.date);
    cell(row, entry.source);
    SKILLS.forEach((skill) => cell(row, entry[skill] ?? "–", "num"));
    cell(row, entry.notes);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Delete";
    button.addEventListener("click", () => {
      if (confirm("Delete the result from " + entry.date + "?")) {
        entries.splice(entries.indexOf(entry), 1);
        save();
      }
    });
    row.insertCell().append(button);
  });
}

function el(name, attrs, parent) {
  const node = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  parent.append(node);
  return node;
}

function renderChart() {
  chart.innerHTML = "";
  const key = metric.value;
  const points = entries.filter((e) => e[key] != null);
  chartEmpty.hidden = points.length > 0;
  if (!points.length) return;

  const W = 720, H = 300, left = 36, right = 16, top = 16, bottom = 30;
  const goal = target.value === "" ? null : Number(target.value);
  const values = points.map((p) => p[key]).concat(goal == null ? [] : [goal]);
  const yMin = Math.max(10, Math.floor((Math.min(...values) - 5) / 10) * 10);
  const yMax = Math.min(90, Math.ceil((Math.max(...values) + 5) / 10) * 10);
  const times = points.map((p) => Date.parse(p.date));
  const tMin = Math.min(...times), tMax = Math.max(...times);
  const x = (t) => tMax === tMin ? (left + W - right) / 2 : left + (t - tMin) / (tMax - tMin) * (W - left - right);
  const y = (v) => top + (yMax - v) / (yMax - yMin) * (H - top - bottom);

  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${metric.selectedOptions[0].text} score over time` }, chart);
  const axis = el("g", { class: "axis" }, svg);
  for (let v = yMin; v <= yMax; v += 10) {
    el("line", { class: "gridline", x1: left, x2: W - right, y1: y(v), y2: y(v) }, axis);
    el("text", { x: left - 6, y: y(v) + 4, "text-anchor": "end" }, axis).textContent = v;
  }
  const first = points[0].date, last = points[points.length - 1].date;
  el("text", { x: x(tMin), y: H - 8, "text-anchor": first === last ? "middle" : "start" }, axis).textContent = first;
  if (first !== last) el("text", { x: x(tMax), y: H - 8, "text-anchor": "end" }, axis).textContent = last;

  if (goal != null && goal >= yMin && goal <= yMax) {
    el("line", { class: "target", x1: left, x2: W - right, y1: y(goal), y2: y(goal) }, svg);
    el("text", { class: "target-label", x: W - right, y: y(goal) - 5, "text-anchor": "end" }, svg).textContent = "Target " + goal;
  }

  const coords = points.map((p, i) => [x(times[i]), y(p[key])]);
  el("polyline", { class: "line", points: coords.map((c) => c.join(",")).join(" ") }, svg);
  coords.forEach(([cx, cy]) => el("circle", { class: "dot", cx, cy, r: 4 }, svg));

  // Hover layer: crosshair on the nearest result, tooltip with its details.
  const crosshair = el("line", { class: "crosshair", y1: top, y2: H - bottom, visibility: "hidden" }, svg);
  const tooltip = document.createElement("div");
  tooltip.className = "tooltip";
  tooltip.hidden = true;
  chart.append(tooltip);
  const hit = el("rect", { x: left, y: 0, width: W - left - right, height: H, fill: "transparent" }, svg);
  hit.addEventListener("pointermove", (event) => {
    const box = svg.getBoundingClientRect();
    const px = (event.clientX - box.left) * W / box.width;
    let nearest = 0;
    coords.forEach(([cx], i) => {
      if (Math.abs(cx - px) < Math.abs(coords[nearest][0] - px)) nearest = i;
    });
    const p = points[nearest];
    const [cx, cy] = coords[nearest];
    crosshair.setAttribute("x1", cx);
    crosshair.setAttribute("x2", cx);
    crosshair.setAttribute("visibility", "visible");
    tooltip.innerHTML = "";
    const head = document.createElement("strong");
    head.textContent = p[key] + " ";
    tooltip.append(head, `${p.date} · ${p.source}`);
    if (p.notes) {
      const notes = document.createElement("div");
      notes.className = "small";
      notes.textContent = p.notes;
      tooltip.append(notes);
    }
    tooltip.hidden = false;
    const scale = box.width / W;
    const tipLeft = Math.min(cx * scale + 12, box.width - tooltip.offsetWidth - 4);
    tooltip.style.left = Math.max(0, tipLeft) + "px";
    tooltip.style.top = Math.max(0, cy * scale - tooltip.offsetHeight - 10) + "px";
  });
  hit.addEventListener("pointerleave", () => {
    crosshair.setAttribute("visibility", "hidden");
    tooltip.hidden = true;
  });
}

function render() {
  renderTable();
  renderChart();
}

document.getElementById("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "pte-scores-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("import").addEventListener("change", (event) => {
  const file = event.target.files[0];
  file.text().then((text) => {
    const imported = JSON.parse(text);
    if (!Array.isArray(imported) || !imported.every((e) => typeof e.date === "string" && typeof e.overall === "number")) {
      alert("This file is not a score-tracker export.");
      return;
    }
    if (confirm(`Replace your ${entries.length} saved results with ${imported.length} from the file?`)) {
      entries = imported;
      save();
    }
    event.target.value = "";
  });
});

render();
