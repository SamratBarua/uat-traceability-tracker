/**
 * Core logic for the UAT Traceability Tracker.
 * Pure functions only, so they run in the browser and in Node tests.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TraceLogic = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const STATUSES = ["Not Run", "Pass", "Fail", "Blocked"];
  const PRIORITIES = ["High", "Medium", "Low"];

  /** Count test cases by status. */
  function statusCounts(tests) {
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const t of tests) {
      if (counts[t.status] === undefined) counts[t.status] = 0;
      counts[t.status] += 1;
    }
    return counts;
  }

  /** Pass rate among executed tests (Pass + Fail + Blocked), as 0-100. */
  function passRate(tests) {
    const executed = tests.filter((t) => t.status !== "Not Run");
    if (executed.length === 0) return 0;
    const passed = executed.filter((t) => t.status === "Pass").length;
    return Math.round((passed / executed.length) * 1000) / 10;
  }

  /** Share of tests that have been run at all, as 0-100. */
  function executionRate(tests) {
    if (tests.length === 0) return 0;
    const run = tests.filter((t) => t.status !== "Not Run").length;
    return Math.round((run / tests.length) * 1000) / 10;
  }

  /**
   * Coverage state of one requirement, derived from its linked tests:
   *  - "Not Covered": no tests linked
   *  - "Failing": any linked test failed
   *  - "Blocked": any linked test blocked (and none failed)
   *  - "Verified": every linked test passed
   *  - "In Progress": otherwise (some not run yet)
   */
  function requirementState(linkedTests) {
    if (linkedTests.length === 0) return "Not Covered";
    if (linkedTests.some((t) => t.status === "Fail")) return "Failing";
    if (linkedTests.some((t) => t.status === "Blocked")) return "Blocked";
    if (linkedTests.every((t) => t.status === "Pass")) return "Verified";
    return "In Progress";
  }

  /** Build the requirements traceability matrix (one row per requirement). */
  function traceabilityMatrix(requirements, tests) {
    return requirements.map((req) => {
      const linked = tests.filter((t) => t.requirementId === req.id);
      return {
        requirement: req,
        tests: linked,
        counts: statusCounts(linked),
        state: requirementState(linked),
      };
    });
  }

  /** Percent of requirements with at least one linked test. */
  function coverage(requirements, tests) {
    if (requirements.length === 0) return 0;
    const covered = requirements.filter((r) =>
      tests.some((t) => t.requirementId === r.id)
    ).length;
    return Math.round((covered / requirements.length) * 1000) / 10;
  }

  /** Tests that point at a requirement id that does not exist. */
  function orphanTests(requirements, tests) {
    const ids = new Set(requirements.map((r) => r.id));
    return tests.filter((t) => !ids.has(t.requirementId));
  }

  /**
   * Go-live readiness: a simple, explainable rule set a UAT lead might use.
   * Ready when every High requirement is Verified and nothing is Failing.
   */
  function readiness(requirements, tests) {
    const rows = traceabilityMatrix(requirements, tests);
    const reasons = [];
    const highNotVerified = rows.filter(
      (r) => r.requirement.priority === "High" && r.state !== "Verified"
    );
    const failing = rows.filter((r) => r.state === "Failing");
    if (highNotVerified.length) {
      reasons.push(
        `${highNotVerified.length} high-priority requirement(s) not verified: ` +
          highNotVerified.map((r) => r.requirement.id).join(", ")
      );
    }
    if (failing.length) {
      reasons.push(
        `${failing.length} requirement(s) with failing tests: ` +
          failing.map((r) => r.requirement.id).join(", ")
      );
    }
    return { ready: reasons.length === 0, reasons };
  }

  /** Next free id with a prefix, e.g. nextId(["TC-001","TC-007"], "TC") -> "TC-008". */
  function nextId(existingIds, prefix) {
    let max = 0;
    const re = new RegExp("^" + prefix + "-(\\d+)$");
    for (const id of existingIds) {
      const m = re.exec(id);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    }
    return `${prefix}-${String(max + 1).padStart(3, "0")}`;
  }

  /** Escape one CSV field (RFC 4180 style). */
  function csvField(value) {
    const s = value === null || value === undefined ? "" : String(value);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  /** Export the matrix as CSV text. */
  function matrixToCsv(requirements, tests) {
    const header = [
      "Requirement ID", "Requirement", "Priority", "State",
      "Test IDs", "Pass", "Fail", "Blocked", "Not Run",
    ];
    const lines = [header.map(csvField).join(",")];
    for (const row of traceabilityMatrix(requirements, tests)) {
      lines.push(
        [
          row.requirement.id, row.requirement.title, row.requirement.priority,
          row.state, row.tests.map((t) => t.id).join(" "),
          row.counts["Pass"], row.counts["Fail"], row.counts["Blocked"], row.counts["Not Run"],
        ].map(csvField).join(",")
      );
    }
    return lines.join("\n");
  }

  return {
    STATUSES, PRIORITIES, statusCounts, passRate, executionRate,
    requirementState, traceabilityMatrix, coverage, orphanTests,
    readiness, nextId, csvField, matrixToCsv,
  };
});
