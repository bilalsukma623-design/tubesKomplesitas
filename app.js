"use strict";
const $ = id => document.getElementById(id);
const normalize = text => String(text ?? "").trim().toLowerCase();
const escapeHtml = t => String(t || "-").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ===== Algoritma (tanpa fungsi pencarian bawaan) ===== */
function linearSearch(data, key) {
  let steps = 0;
  for (let i = 0; i < data.length; i++) {
    steps++;
    if (data[i].key === key) return { book: data[i], steps };
  }
  return { book: null, steps };
}

function binarySearch(data, key, low = 0, high = data.length - 1, steps = 0) {
  if (low > high) return { book: null, steps };          // basis: tidak ketemu
  const mid = Math.floor((low + high) / 2);
  steps++;                                               // 1 elemen diperiksa = 1 langkah
  if (data[mid].key === key) return { book: data[mid], steps };
  return key < data[mid].key
    ? binarySearch(data, key, low, mid - 1, steps)
    : binarySearch(data, key, mid + 1, high, steps);
}

function mergeSort(a) {
  if (a.length <= 1) return a;
  const m = a.length >> 1;
  const left = mergeSort(a.slice(0, m)), right = mergeSort(a.slice(m));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length)
    out.push(right[j].key < left[i].key ? right[j++] : left[i++]);
  while (i < left.length) out.push(left[i++]);
  while (j < right.length) out.push(right[j++]);
  return out;
}

/* ===== Strategy Pattern: kontrak sama { name, prepare(data), search(data, key) } ===== */
const strategies = {
  linear: { name: "Linear Search", prepare: data => data, search: (d, k) => linearSearch(d, k) },
  binary: { name: "Binary Search", prepare: data => mergeSort(data), search: (d, k) => binarySearch(d, k) }
};

/* ===== Import data ===== */
const COLUMNS = ["Title", "Authors", "Category", "Publisher"];

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') continue;
      field += text.slice(start, i);
      if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      start = i + 1;
    } else if (c === '"') {
      quoted = true; start = i + 1;
    } else if (c === "," || c === "\n") {
      field += text.slice(start, i);
      row.push(c === "\n" ? field.replace(/\r$/, "") : field);
      field = ""; start = i + 1;
      if (c === "\n") { rows.push(row); row = []; }
    }
  }
  field += text.slice(start);
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function toBooks(rows) {
  const header = (rows[0] || []).map(h => normalize(h).replace("\ufeff", ""));
  const col = {};
  header.forEach((h, i) => col[h] = i);
  if (col.title === undefined) throw new Error("Kolom Title tidak ditemukan di baris pertama.");
  const books = [];
  for (let r = 1; r < rows.length; r++) {
    const book = {};
    for (const name of COLUMNS) book[name] = String(rows[r][col[name.toLowerCase()]] ?? "").trim();
    if (book.Title) { book.key = normalize(book.Title); books.push(book); }
  }
  return books;
}

let books = [], prepared = {}, sortTime = 0;

$("file").onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  ["search", "random", "test"].forEach(id => $(id).disabled = true);
  $("status").textContent = "Membaca dan mengurutkan data, tunggu sebentar…";
  await new Promise(r => setTimeout(r, 50));
  try {
    let rows;
    if (/\.csv$/i.test(file.name)) rows = parseCSV(await file.text());
    else {
      const wb = XLSX.read(await file.arrayBuffer());
      rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
    }
    books = toBooks(rows);
    if (!books.length) throw new Error("Tidak ada data buku.");
    prepared.linear = strategies.linear.prepare(books);
    const t = performance.now();
    prepared.binary = strategies.binary.prepare(books);
    sortTime = performance.now() - t;
    ["search", "random", "test"].forEach(id => $(id).disabled = false);
    $("status").textContent = `${books.length.toLocaleString("id-ID")} buku dimuat. Pengurutan (Merge Sort): ${sortTime.toFixed(0)} ms.`;
  } catch (err) {
    $("status").textContent = "Gagal membaca file: " + err.message;
  }
};

/* ===== Pencarian ===== */
function runSearch() {
  const key = normalize($("query").value);
  if (!key || $("search").disabled) return;
  const mode = $("mode").value, strategy = strategies[mode];
  const t = performance.now();
  const { book, steps } = strategy.search(prepared[mode], key);
  const ms = performance.now() - t;
  const info = book
    ? `<strong>${escapeHtml(book.Title)}</strong><br>Penulis: ${escapeHtml(book.Authors)}<br>Kategori: ${escapeHtml(book.Category)}<br>Penerbit: ${escapeHtml(book.Publisher)}`
    : "<strong>Buku tidak tersedia</strong><br>Periksa ejaan dan ketik judul lengkap.";
  $("result").innerHTML = `<div class="card">${info}<p>${strategy.name}: <b>${steps.toLocaleString("id-ID")}</b> langkah perbandingan, ${ms.toFixed(3)} ms</p></div>`;
}
$("search").onclick = runSearch;
$("query").onkeydown = e => { if (e.key === "Enter") runSearch(); };
$("random").onclick = () => { $("query").value = books[Math.floor(Math.random() * books.length)].Title; runSearch(); };

/* ===== Pengujian ===== */
const SIZES = [100, 200, 400, 600, 800, 1000];
const CASES = ["Best", "Average", "Worst"];

// Sampling merata; diduplikasi bila data kurang dari n
function sample(n) {
  const step = Math.max(1, Math.floor(books.length / n));
  return Array.from({ length: n }, (_, i) => books[(i * step) % books.length]);
}

function targets(type, mode, data) {
  if (type === "Best") return [data[mode === "linear" ? 0 : (data.length - 1) >> 1].key];
  if (type === "Worst") return ["\uffff"];                 // pasti tidak ada
  return Array.from({ length: 50 }, (_, i) => data[Math.floor((i + 0.5) * data.length / 50)].key);
}

function measure(strategy, data, keys) {
  let count = 0, steps = 0;
  const start = performance.now();
  do {
    for (let i = 0; i < 500; i++, count++) steps += strategy.search(data, keys[count % keys.length]).steps;
  } while (performance.now() - start < 20);
  return { us: (performance.now() - start) * 1000 / count, steps: steps / count };
}

function chart(type, results) {
  const max = Math.max(...results.flatMap(r => [r.linear.us, r.binary.us])) || 1;
  const x = n => 45 + (n - 100) / 900 * 260, y = v => 170 - v / max * 140;
  const line = (mode, color) =>
    `<polyline fill="none" stroke="${color}" stroke-width="2.5" points="${results.map(r => `${x(r.n)},${y(r[mode].us)}`).join(" ")}"/>` +
    results.map(r => `<circle cx="${x(r.n)}" cy="${y(r[mode].us)}" r="3" fill="${color}"/>`).join("");
  return `<svg viewBox="0 0 320 205" role="img" aria-label="${type} case">
    <text x="45" y="14" font-weight="bold">${type} case (µs)</text>
    <path d="M45 25V170H310" fill="none" stroke="#999"/>
    <text x="42" y="34" text-anchor="end">${max.toFixed(2)}</text><text x="42" y="173" text-anchor="end">0</text>
    ${SIZES.map(n => `<text x="${x(n)}" y="184" text-anchor="middle">${n}</text>`).join("")}
    ${line("linear", "#c0562f")}${line("binary", "#14483d")}
    <text x="45" y="201" fill="#c0562f">● Linear</text><text x="120" y="201" fill="#14483d">● Binary</text></svg>`;
}

$("test").onclick = async () => {
  $("test").disabled = true;
  $("test").textContent = "Menguji…";
  await new Promise(r => setTimeout(r, 50));
  let html = "<tr><th>Kasus</th><th>n</th><th>Linear µs</th><th>Linear langkah</th><th>Binary µs</th><th>Binary langkah</th><th>Sorting µs</th></tr>";
  let charts = "", note = "";
  for (const type of CASES) {
    const results = SIZES.map(n => {
      const data = sample(n), r = { n };
      let t = performance.now(), reps = 0;
      do { mergeSort(data); reps++; } while (performance.now() - t < 20);
      r.sort = (performance.now() - t) * 1000 / reps;
      for (const mode in strategies) {
        const d = strategies[mode].prepare(data);
        r[mode] = measure(strategies[mode], d, targets(type, mode, d));
      }
      html += `<tr><td>${type}</td><td>${n}</td><td>${r.linear.us.toFixed(3)}</td><td>${r.linear.steps.toFixed(1)}</td><td>${r.binary.us.toFixed(3)}</td><td>${r.binary.steps.toFixed(1)}</td><td>${r.sort.toFixed(1)}</td></tr>`;
      return r;
    });
    charts += chart(type, results);
    const last = results[results.length - 1], saving = last.linear.us - last.binary.us;
    if (type === "Average" && saving > 0)
      note = `Titik impas (n = 1000, average case): Binary Search + sorting lebih hemat setelah sekitar ${Math.ceil(last.sort / saving)} pencarian.`;
  }
  $("charts").innerHTML = charts;
  $("table").innerHTML = html;
  $("breakEven").textContent = note;
  $("test").disabled = false;
  $("test").textContent = "Jalankan pengujian";
};
