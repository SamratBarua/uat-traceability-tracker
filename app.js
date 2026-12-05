/* UI layer: reads/writes state in localStorage and renders with TraceLogic. */
(function () {
  "use strict";
  const L = window.TraceLogic;
  const KEY = "uat-trace-tracker-v1";

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Array.isArray(saved.requirements)) return saved;
    } catch (e) { /* fall through to sample */ }
    return clone(window.SAMPLE_DATA);
  }
  let state = load();
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

  const $ = (sel) => document.querySelector(sel);
  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") node.className = v; else node.setAttribute(k, v);
    }
    for (const kid of kids) node.append(kid instanceof Node ? kid : document.createTextNode(kid ?? ""));
    return node;
  }
  const slug = (s) => s.toLowerCase().replace(/\s+/g, "-");

  function renderSummary() {
    const { requirements, tests } = state;
    $("#projectName").textContent = state.project;
    $("#mCoverage").textContent = L.coverage(requirements, tests) + "%";
    $("#mExecuted").textContent = L.executionRate(tests) + "%";
    $("#mPass").textContent = L.passRate(tests) + "%";
    const r = L.readiness(requirements, tests);
    $("#mReady").textContent = r.ready ? "Ready" : "Not ready";
    $("#readyCard").className = "card " + (r.ready ? "ok" : "bad");
    const ul = $("#readyReasons");
    ul.replaceChildren(...r.reasons.map((x) => el("li", {}, x)));
  }

  function renderMatrix() {
    const body = $("#matrix tbody");
    body.replaceChildren(...L.traceabilityMatrix(state.requirements, state.tests).map((row) =>
      el("tr", {},
        el("td", {}, row.requirement.id),
        el("td", {}, row.requirement.title),
        el("td", {}, row.requirement.priority),
        el("td", {}, ...row.tests.map((t) => el("span", { class: "chip " + slug(t.status), title: t.title }, t.id))),
        el("td", {}, el("span", { class: "state " + slug(row.state) }, row.state))
      )
    ));
  }

  function renderTests() {
    const filter = $("#statusFilter").value;
    const body = $("#tests tbody");
    const rows = state.tests.filter((t) => !filter || t.status === filter).map((t) => {
      const sel = el("select", { "aria-label": "Status for " + t.id });
      for (const s of L.STATUSES) {
        const o = el("option", { value: s }, s);
        if (s === t.status) o.selected = true;
        sel.append(o);
      }
      sel.addEventListener("change", () => { t.status = sel.value; save(); render(); });
      const notes = el("input", { value: t.notes || "", "aria-label": "Notes for " + t.id });
      notes.addEventListener("change", () => { t.notes = notes.value; save(); });
      const del = el("button", { class: "ghost small", "aria-label": "Delete " + t.id }, "Delete");
      del.addEventListener("click", () => {
        state.tests = state.tests.filter((x) => x.id !== t.id); save(); render();
      });
      return el("tr", {}, el("td", {}, t.id), el("td", {}, t.requirementId), el("td", {}, t.title),
        el("td", {}, t.tester || ""), el("td", {}, sel), el("td", {}, notes), el("td", {}, del));
    });
    body.replaceChildren(...rows);
  }

  function renderForms() {
    const reqSel = $("#testForm [name=requirementId]");
    reqSel.replaceChildren(...state.requirements.map((r) => el("option", { value: r.id }, r.id + " - " + r.title)));
  }

  function render() { renderSummary(); renderMatrix(); renderTests(); renderForms(); }

  // One-time setup
  for (const s of L.STATUSES) $("#statusFilter").append(el("option", { value: s }, s));
  for (const p of L.PRIORITIES) $("#reqForm [name=priority]").append(el("option", { value: p }, p));
  $("#statusFilter").addEventListener("change", renderTests);

  $("#reqForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.requirements.push({
      id: L.nextId(state.requirements.map((r) => r.id), "REQ"),
      title: f.get("title").trim(), priority: f.get("priority"),
    });
    e.target.reset(); save(); render();
  });
  $("#testForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.tests.push({
      id: L.nextId(state.tests.map((t) => t.id), "TC"),
      requirementId: f.get("requirementId"), title: f.get("title").trim(),
      tester: f.get("tester").trim(), status: "Not Run", notes: "",
    });
    e.target.reset(); save(); render();
  });
  $("#exportCsv").addEventListener("click", () => {
    const blob = new Blob([L.matrixToCsv(state.requirements, state.tests)], { type: "text/csv" });
    const a = el("a", { href: URL.createObjectURL(blob), download: "traceability-matrix.csv" });
    document.body.append(a); a.click(); a.remove();
  });
  $("#resetData").addEventListener("click", () => {
    if (confirm("Replace your data with the sample project?")) { state = clone(window.SAMPLE_DATA); save(); render(); }
  });

  render();
})();
