const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");
const SAMPLE = require("../sample-data.js");

const reqs = [
  { id: "REQ-001", title: "A", priority: "High" },
  { id: "REQ-002", title: "B", priority: "Low" },
  { id: "REQ-003", title: "C", priority: "Medium" },
];
const tests = [
  { id: "TC-001", requirementId: "REQ-001", status: "Pass" },
  { id: "TC-002", requirementId: "REQ-001", status: "Pass" },
  { id: "TC-003", requirementId: "REQ-002", status: "Fail" },
  { id: "TC-004", requirementId: "REQ-002", status: "Not Run" },
  { id: "TC-005", requirementId: "REQ-999", status: "Blocked" },
];

test("statusCounts counts every status", () => {
  assert.deepEqual(L.statusCounts(tests), { "Not Run": 1, Pass: 2, Fail: 1, Blocked: 1 });
});

test("passRate ignores tests not run", () => {
  assert.equal(L.passRate(tests), 50); // 2 of 4 executed
  assert.equal(L.passRate([]), 0);
});

test("executionRate", () => {
  assert.equal(L.executionRate(tests), 80);
});

test("requirementState rules", () => {
  assert.equal(L.requirementState([]), "Not Covered");
  assert.equal(L.requirementState([{ status: "Pass" }, { status: "Fail" }]), "Failing");
  assert.equal(L.requirementState([{ status: "Pass" }, { status: "Blocked" }]), "Blocked");
  assert.equal(L.requirementState([{ status: "Pass" }]), "Verified");
  assert.equal(L.requirementState([{ status: "Pass" }, { status: "Not Run" }]), "In Progress");
});

test("coverage and orphans", () => {
  assert.equal(L.coverage(reqs, tests), 66.7);
  assert.deepEqual(L.orphanTests(reqs, tests).map((t) => t.id), ["TC-005"]);
});

test("readiness explains why it is not ready", () => {
  const r = L.readiness(reqs, tests);
  assert.equal(r.ready, false);
  assert.match(r.reasons.join(" "), /REQ-002/);
  const ok = L.readiness([reqs[0]], tests.slice(0, 2));
  assert.deepEqual(ok, { ready: true, reasons: [] });
});

test("nextId pads and skips gaps", () => {
  assert.equal(L.nextId(["TC-001", "TC-007", "X-100"], "TC"), "TC-008");
  assert.equal(L.nextId([], "REQ"), "REQ-001");
});

test("CSV export escapes commas and quotes", () => {
  const csv = L.matrixToCsv([{ id: "REQ-1", title: 'Say "hi", then go', priority: "High" }], []);
  assert.equal(csv.split("\n")[1], 'REQ-1,"Say ""hi"", then go",High,Not Covered,,0,0,0,0');
});

test("sample data has no orphan tests", () => {
  assert.equal(L.orphanTests(SAMPLE.requirements, SAMPLE.tests).length, 0);
});
