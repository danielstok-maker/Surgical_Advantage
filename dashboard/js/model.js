/* Surgical Advantage CRM: the data model. Plain entities with stable IDs, so Base44 (or anything else) can import them.
   Account · Site · Chain · Contact · Opportunity · StageChange · Activity · Document · User · Role
   Research fields come from dashboard/data/research.json (read-only). Rep fields live in the store (js/store.js). */
window.SA = window.SA || {};

SA.STAGES = [
  { key: "targeted", n: 1, name: "Targeted", stall: 14,
    checks: ["Decision maker named", "Phone confirmed"] },
  { key: "contacted", n: 2, name: "Contacted", stall: 14,
    checks: ["Real conversation (call or visit)", "Interest shown"] },
  { key: "qualified", n: 3, name: "Qualified", stall: 14,
    checks: ["Current GPO and contract end date known", "Main distributors known", "Monthly supply spend known", "Top categories known"] },
  { key: "invoices", n: 4, name: "Invoices received", stall: 14, manual: true,
    checks: ["3 months of invoices (or top 20 items by spend) in hand"],
    newBuild: { name: "Opening list received", checks: ["Opening order list or preference cards in hand"] } },
  { key: "report_approved", n: 5, name: "Report approved", stall: 14, manual: true,
    checks: ["All matches reviewed", "Coverage % known", "Signed off by Daniel or Yaakov"] },
  { key: "report_delivered", n: 6, name: "Report delivered", stall: 14,
    checks: ["Walked through the report with the decision maker"] },
  { key: "signed", n: 7, name: "Membership signed", stall: 14,
    checks: ["GPO membership agreement signed"] },
  { key: "onboarding", n: 8, name: "Onboarding", stall: 30,
    checks: ["Distributor loaded with contract pricing", "First order at GPO price checked on the invoice"] },
  { key: "savings_verified", n: 9, name: "Savings verified", stall: 90,
    checks: ["60–90 days of new invoices compared with the report"] },
];
SA.CLOSED = [
  { key: "lost", name: "Lost" },
  { key: "not_now", name: "Not now" },
];
SA.LOST_REASONS = ["Locked into another GPO", "Covered by a corporate / health-system contract", "No interest", "Too small / not a fit",
  "Closed or not operating", "Duplicate of another account", "Other"];

SA.stage = (key) => SA.STAGES.find((s) => s.key === key) || SA.CLOSED.find((s) => s.key === key);
SA.stageName = (key, newBuild) => {
  const s = SA.stage(key);
  if (!s) return key || "—";
  return newBuild && s.newBuild ? s.newBuild.name : s.name;
};
SA.stageChecks = (key, newBuild) => {
  const s = SA.stage(key);
  if (!s || !s.checks) return [];
  return newBuild && s.newBuild ? s.newBuild.checks : s.checks;
};

SA.ACTIVITY_TYPES = [
  { key: "call", name: "Call" }, { key: "visit", name: "Visit" }, { key: "email", name: "Email (logged)" },
  { key: "note", name: "Note" },
];
SA.PRIORITIES = ["P1", "P2", "P3"];
SA.TIERS = { A: "A · independent vascular / IR / OBL", B: "B · independent ASC", C: "C · chain / hospital-owned" };

/* Permissions: every role has a set; any user can have per-person overrides on top (Admin → Users). */
SA.PERMISSIONS = [
  { key: "edit_own", name: "Edit accounts they own" },
  { key: "edit_any", name: "Edit accounts owned by others" },
  { key: "assign_owner", name: "Assign or change owner" },
  { key: "move_stage", name: "Move accounts through the pipeline" },
  { key: "skip_checkpoint", name: "Move on without every checkpoint ticked (with a reason)" },
  { key: "close_reopen", name: "Mark Lost / Not now, and reopen" },
  { key: "log_activity", name: "Log calls, visits, emails, notes" },
  { key: "edit_others_activity", name: "Edit or delete other people's activity" },
  { key: "manage_contacts", name: "Add and edit contacts" },
  { key: "add_accounts", name: "Add new accounts by hand (with their source)" },
  { key: "upload_documents", name: "Upload documents" },
  { key: "merge_accounts", name: "Group sites under a parent account" },
  { key: "run_import", name: "Run “Import latest”" },
  { key: "resolve_quality", name: "Resolve data-quality items" },
  { key: "export", name: "Export to Excel / CSV / JSON" },
  { key: "view_reports", name: "See team activity reports" },
  { key: "manage_users", name: "Manage users, roles and settings" },
];
SA.DEFAULT_ROLES = {
  Admin: Object.fromEntries(SA.PERMISSIONS.map((p) => [p.key, true])),
  Rep: {
    edit_own: true, edit_any: true, assign_owner: false, move_stage: true, skip_checkpoint: true, close_reopen: true,
    log_activity: true, edit_others_activity: false, manage_contacts: true, add_accounts: true, upload_documents: true, merge_accounts: true,
    run_import: false, resolve_quality: false, export: true, view_reports: false, manage_users: false,
  },
};
/* The team. Owner choices are exactly these three, plus unselected (the default for every account).
   All three are Admins; there are no Reps yet (the Rep role stays, for new hires added in Admin).
   IDs are permanent (U-003 was a demo user and is retired, never reused). First names only; no sign-in yet. */
SA.DEFAULT_USERS = [
  { id: "U-002", name: "Yaakov", initials: "Y", role: "Admin", active: true, order: 1, overrides: {} },
  { id: "U-001", name: "Daniel", initials: "D", role: "Admin", active: true, order: 2, overrides: {} },
  { id: "U-004", name: "Avi", initials: "A", role: "Admin", active: true, order: 3, overrides: {} },
];

SA.ISSUE_KINDS = {
  status_uncertain: { name: "Status uncertain", rank: 1 },
  possible_duplicate: { name: "Possible duplicate", rank: 2 },
  chain_conflict: { name: "Chain conflict", rank: 3 },
  chain_unsure: { name: "Chain link unconfirmed", rank: 4 },
  chain_unmapped: { name: "Chain not mapped to a parent", rank: 5 },
  verify: { name: "Verify flag", rank: 6 },
  website_missing: { name: "No website", rank: 7 },
};
