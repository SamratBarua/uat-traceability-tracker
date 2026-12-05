/**
 * Made-up sample project: a fictional library app called "BookNook".
 * Not based on any real client, employer or system.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SAMPLE_DATA = factory();
})(typeof self !== "undefined" ? self : this, function () {
  return {
    project: "BookNook Library App (sample)",
    requirements: [
      { id: "REQ-001", title: "Member can sign in with email and password", priority: "High" },
      { id: "REQ-002", title: "Member can search the catalog by title or author", priority: "High" },
      { id: "REQ-003", title: "Member can place a hold on a checked-out book", priority: "High" },
      { id: "REQ-004", title: "Member gets an email when a hold is ready", priority: "Medium" },
      { id: "REQ-005", title: "Member can renew a loan up to 2 times", priority: "Medium" },
      { id: "REQ-006", title: "Staff can export overdue items to CSV", priority: "Low" },
      { id: "REQ-007", title: "Pages meet WCAG 2.1 AA contrast", priority: "Medium" },
    ],
    tests: [
      { id: "TC-001", requirementId: "REQ-001", title: "Valid sign-in goes to dashboard", status: "Pass", tester: "A. Rivera", notes: "" },
      { id: "TC-002", requirementId: "REQ-001", title: "Wrong password shows error, no lockout before 5 tries", status: "Pass", tester: "A. Rivera", notes: "" },
      { id: "TC-003", requirementId: "REQ-002", title: "Search by exact title returns the book first", status: "Pass", tester: "J. Chen", notes: "" },
      { id: "TC-004", requirementId: "REQ-002", title: "Search by partial author name", status: "Fail", tester: "J. Chen", notes: "'tolk' returns no results; expected Tolkien titles" },
      { id: "TC-005", requirementId: "REQ-003", title: "Hold button appears only on checked-out items", status: "Pass", tester: "M. Okafor", notes: "" },
      { id: "TC-006", requirementId: "REQ-003", title: "Hold queue position shown after placing hold", status: "Not Run", tester: "M. Okafor", notes: "" },
      { id: "TC-007", requirementId: "REQ-004", title: "Hold-ready email sent within 15 minutes", status: "Blocked", tester: "M. Okafor", notes: "Test mail server not set up in UAT" },
      { id: "TC-008", requirementId: "REQ-005", title: "Third renewal attempt is refused with message", status: "Pass", tester: "J. Chen", notes: "" },
      { id: "TC-009", requirementId: "REQ-006", title: "CSV export opens in Excel with correct columns", status: "Not Run", tester: "A. Rivera", notes: "" },
    ],
  };
});
