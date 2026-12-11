/* The store: research snapshot (read-only) + rep data (this browser). Rep data is keyed by the stable IDs, so a new
   research import can add or refresh facilities but can never touch stage, owner, notes or activity. */
(function () {
  const KEY = "sa_crm_v1";
  const R = { sites: [], accounts: [], chains: [], contacts: [], issues: [], areas: [] }; // research
  let D = null; // rep data
  const listeners = new Set();

  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const nowIso = () => new Date().toISOString();
  const uid = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const daysBetween = (a, b) => Math.floor((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);

  function blank() {
    return {
      version: 1, created: nowIso(), currentUserId: "U-001",
      users: JSON.parse(JSON.stringify(SA.DEFAULT_USERS)), roles: JSON.parse(JSON.stringify(SA.DEFAULT_ROLES)),
      settings: { stall: Object.fromEntries(SA.STAGES.map((s) => [s.key, s.stall])) },
      accounts: {},        // id -> {owner_id, priority, parent_account_id, new_build, next_step, next_step_date, qual:{...}}
      opportunities: {},   // id -> Opportunity (only stored once changed; defaults are derived)
      stage_changes: [], activities: [], contacts: [], contact_edits: {}, documents: [],
      issue_resolutions: {}, audit: [], research_seen: null, saved_views: [],
    };
  }
  function load() {
    try { const s = localStorage.getItem(KEY); if (s) D = Object.assign(blank(), JSON.parse(s)); } catch (e) { /* storage blocked */ }
    if (!D) D = blank();
  }
  let saveTimer = null, storageOk = true;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(D)); storageOk = true; } catch (e) { storageOk = false; }
    }, 150);
    listeners.forEach((fn) => fn());
  }

  /* ------------------------------------------------------------ indexes */
  let IX = {};
  function index() {
    IX = { site: {}, account: {}, chain: {}, sitesByAccount: {}, issuesBySite: {}, contactsByAccount: {}, chainByName: {} };
    R.sites.forEach((s) => (IX.site[s.id] = s));
    R.accounts.forEach((a) => (IX.account[a.id] = a));
    R.chains.forEach((c) => { IX.chain[c.id] = c; IX.chainByName[c.name] = c; });
    R.issues.forEach((i) => (IX.issuesBySite[i.site_id] = IX.issuesBySite[i.site_id] || []).push(i));
    R.contacts.forEach((c) => (IX.contactsByAccount[c.account_id] = IX.contactsByAccount[c.account_id] || []).push(c));
  }

  /* ------------------------------------------------------------ permissions */
  function me() { return D.users.find((u) => u.id === D.currentUserId) || D.users[0]; }
  function can(perm, user) {
    user = user || me();
    if (!user || !user.active) return false;
    if (user.overrides && perm in user.overrides) return !!user.overrides[perm];
    return !!(D.roles[user.role] || {})[perm];
  }
  function canEditAccount(acc, user) {
    user = user || me();
    const owner = acc.owner_id;
    return owner && owner !== user.id ? can("edit_any", user) : can("edit_own", user) || can("edit_any", user);
  }

  /* ------------------------------------------------------------ opportunities */
  // Facility accounts pitched directly, and corporate accounts of chains that own sites, have one open opportunity.
  function pitchable(a) { return a.kind === "corporate" ? !!a.has_c_sites : !a.pitch_via_chain; }
  function oppIdFor(accId) { return "OP-" + accId.replace(/^SA-/, "") + "-1"; }
  function defaultOpp(a) {
    return { id: oppIdFor(a.id), account_id: a.id, stage: "targeted", stage_entered: (D.research_seen && D.research_seen.first) || today(),
             checks: {}, lost_reason: "", revisit_date: "", created: (D.research_seen && D.research_seen.first) || today(), is_default: true };
  }
  function openOpp(accId) {
    const stored = Object.values(D.opportunities).filter((o) => o.account_id === accId);
    const open = stored.find((o) => !o.closed_superseded);
    if (open) return open;
    const a = IX.account[accId];
    return a && pitchable(a) ? defaultOpp(a) : null;
  }
  function writeOpp(o) { const c = Object.assign({}, o); delete c.is_default; D.opportunities[c.id] = c; return c; }

  /* ------------------------------------------------------------ audit */
  function audit(entity, id, field, from, to) {
    D.audit.push({ at: nowIso(), by: me().id, entity, id, field, from: from === undefined ? null : from, to: to === undefined ? null : to });
    if (D.audit.length > 5000) D.audit.splice(0, D.audit.length - 5000);
  }

  /* ------------------------------------------------------------ joined account view */
  function accountView(id) {
    const a = IX.account[id];
    if (!a) return null;
    const rep = D.accounts[id] || {};
    const children = Object.entries(D.accounts).filter(([, v]) => v.parent_account_id === id).map(([k]) => k);
    const siteIds = a.site_ids.slice();
    const sites = siteIds.map((s) => IX.site[s]).filter(Boolean);
    const s0 = sites[0] || {};
    const opp = openOpp(id);
    let parentOpp = null;
    if (!opp && a.pitch_via_chain && a.chain_id) parentOpp = openOpp(IX.chain[a.chain_id].account_id);
    if (!opp && rep.parent_account_id) parentOpp = openOpp(rep.parent_account_id);
    const o = opp || parentOpp;
    const stall = o && D.settings.stall[o.stage];
    const days = o && !["lost", "not_now"].includes(o.stage) ? daysBetween(o.stage_entered, today()) : null;
    const issues = siteIds.flatMap((s) => IX.issuesBySite[s] || []).filter((i) => !(D.issue_resolutions[i.id]));
    const chain = a.chain_id ? IX.chain[a.chain_id] : null;
    return {
      ...a, rep, sites, site: s0, chain, children,
      owner_id: rep.owner_id || "", priority: rep.priority || a.suggested_priority, priority_is_suggested: !rep.priority,
      new_build: !!rep.new_build, parent_account_id: rep.parent_account_id || "",
      opp, parent_opp: parentOpp, stage: o ? o.stage : "", days_in_stage: days, stalled: days != null && stall != null && days > stall,
      next_step: rep.next_step || "", next_step_date: rep.next_step_date || "",
      next_due: !!rep.next_step_date && rep.next_step_date <= today(),
      issues, flags: new Set(issues.map((i) => i.kind)),
      website: s0.website || "", phone: s0.phone || "", area: a.area || s0.area || "", state: a.state || s0.state || "",
      last_activity: lastActivity(id),
    };
  }
  let actIx = null;
  function lastActivity(id) {
    if (!actIx) { actIx = {}; D.activities.forEach((x) => { if (!actIx[x.account_id] || actIx[x.account_id] < x.date) actIx[x.account_id] = x.date; }); }
    return actIx[id] || "";
  }

  /* ------------------------------------------------------------ mutations (all audited) */
  function setAccount(id, patch) {
    const cur = D.accounts[id] || {};
    Object.entries(patch).forEach(([k, v]) => { if ((cur[k] || "") !== (v || "")) audit("Account", id, k, cur[k], v); });
    D.accounts[id] = Object.assign({}, cur, patch);
    save();
  }
  function moveStage(accId, to, { reason = "", skipped = [], lost_reason = "", revisit_date = "" } = {}) {
    const o = openOpp(accId);
    if (!o) return;
    const from = o.stage;
    const ch = { id: uid("SC"), opportunity_id: o.id, account_id: accId, from, to, at: nowIso(), date: today(), by: me().id,
                 days_in_from: daysBetween(o.stage_entered, today()), skipped_checks: skipped, reason };
    D.stage_changes.push(ch);
    const n = Object.assign({}, o, { stage: to, stage_entered: today() });
    if (to === "lost" || to === "not_now") { n.lost_reason = lost_reason; n.revisit_date = revisit_date; n.closed_from = from; }
    else { n.lost_reason = ""; n.revisit_date = ""; }
    writeOpp(n);
    audit("Opportunity", o.id, "stage", from, to);
    save();
  }
  function toggleCheck(accId, stageKey, idx) {
    const o = openOpp(accId);
    const checks = Object.assign({}, o.checks);
    const k = stageKey + ":" + idx;
    checks[k] = checks[k] ? null : { by: me().id, at: nowIso() };
    if (!checks[k]) delete checks[k];
    writeOpp(Object.assign({}, o, { checks }));
    audit("Opportunity", o.id, "check " + k, !checks[k], !!checks[k]);
    save();
  }
  function logActivity(x) {
    const a = Object.assign({ id: uid("AC"), by: me().id, created: nowIso() }, x);
    D.activities.push(a); actIx = null;
    audit("Activity", a.id, "created", null, a.type);
    save(); return a;
  }
  function updateActivity(id, patch) {
    const a = D.activities.find((x) => x.id === id); if (!a) return;
    Object.assign(a, patch, { edited: nowIso() }); actIx = null; audit("Activity", id, "edited", null, null); save();
  }
  function deleteActivity(id) { D.activities = D.activities.filter((x) => x.id !== id); actIx = null; audit("Activity", id, "deleted", null, null); save(); }
  function addContact(c) {
    const x = Object.assign({ id: uid("CT"), source: "rep", verified: true, created: nowIso(), by: me().id }, c);
    D.contacts.push(x); audit("Contact", x.id, "created", null, x.name); save(); return x;
  }
  function editContact(id, patch) {
    if (id.startsWith("RC-")) { D.contact_edits[id] = Object.assign({}, D.contact_edits[id], patch); }
    else { const c = D.contacts.find((x) => x.id === id); if (c) Object.assign(c, patch); }
    audit("Contact", id, Object.keys(patch).join(","), null, null); save();
  }
  function contactsFor(accId) {
    const rc = (IX.contactsByAccount[accId] || []).map((c) => Object.assign({}, c, D.contact_edits[c.id] || {})).filter((c) => !c.hidden);
    return rc.concat(D.contacts.filter((c) => c.account_id === accId && !c.hidden));
  }
  function resolveIssue(id, status, note) {
    if (!status) delete D.issue_resolutions[id];
    else D.issue_resolutions[id] = { status, note: note || "", by: me().id, at: nowIso() };
    audit("Issue", id, "resolution", null, status); save();
  }

  /* ------------------------------------------------------------ import latest */
  function siteHash(s) {
    const keys = ["facility", "tier", "type", "address", "phone", "website", "contact_text", "email", "notes", "chain_raw", "research_status"];
    return keys.map((k) => s[k] || "").join("|");
  }
  function pendingImport() {
    const seen = D.research_seen;
    if (!seen) return null;
    if (seen.generated_at === R.generated_at) return null;
    const added = [], changed = [], gone = [];
    const now = new Set();
    R.sites.forEach((s) => {
      now.add(s.id);
      if (!(s.id in seen.hashes)) added.push(s);
      else if (seen.hashes[s.id] !== siteHash(s)) changed.push(s);
    });
    Object.keys(seen.hashes).forEach((id) => { if (!now.has(id)) gone.push(id); });
    return { added, changed, gone, generated_at: R.generated_at };
  }
  function acceptImport() {
    D.research_seen = { generated_at: R.generated_at, first: (D.research_seen && D.research_seen.first) || today(), at: nowIso(),
                        hashes: Object.fromEntries(R.sites.map((s) => [s.id, siteHash(s)])) };
    audit("Import", R.generated_at, "accepted", null, R.sites.length + " sites");
    save();
  }

  /* ------------------------------------------------------------ export (one table per entity) */
  function exportTables() {
    const users = Object.fromEntries(D.users.map((u) => [u.id, u.name]));
    const Account = R.accounts.map((a) => {
      const v = accountView(a.id);
      return { id: a.id, kind: a.kind, name: a.name, tier: a.tier, category: a.category, state: v.state, area: v.area,
               chain_id: a.chain_id, parent_account_id: v.parent_account_id, owner_id: v.owner_id, owner: users[v.owner_id] || "",
               priority: v.priority, new_build: v.new_build, stage: v.stage, days_in_stage: v.days_in_stage,
               next_step: v.next_step, next_step_date: v.next_step_date, site_ids: a.site_ids.join(" "),
               website: v.website, phone: v.phone, open_issue_count: v.issues.length };
    });
    const Site = R.sites.map((s) => ({ id: s.id, account_id: s.account_id, chain_id: s.chain_id, facility: s.facility, tier: s.tier,
      type: s.type, category: s.category, specialties: s.specialties, address: s.address, city: s.city, state: s.state, zip: s.zip,
      area: s.area, phone: s.phone, website: s.website, email: s.email, contact_text: s.contact_text, notes: s.notes,
      chain_raw: s.chain_raw, research_status: s.research_status, size_signal: s.size_signal.join("; "),
      sources: s.sources.join(" ; "), flags: s.flags.map((f) => f.kind + " (" + f.field + ")").join("; "), lat: s.lat, lng: s.lng,
      source_file: s.source_file }));
    const Chain = R.chains.map((c) => ({ id: c.id, name: c.name, account_id: c.account_id, site_count: c.site_ids.length,
      tiers: c.tiers.join(""), states: c.states.join(" "), aliases: c.aliases.join(" | ") }));
    const Contact = R.accounts.flatMap((a) => contactsFor(a.id).map((c) => ({ id: c.id, account_id: c.account_id, site_id: c.site_id || "",
      name: c.name, role: c.role, role_kind: c.role_kind, phone: c.phone || "", email: c.email || "", source: c.source,
      verified: !!c.verified, decision_maker: !!c.decision_maker, source_note: c.source_note || "" })));
    const Opportunity = R.accounts.map((a) => openOpp(a.id)).filter(Boolean).concat(
      Object.values(D.opportunities).filter((o) => o.closed_superseded)).map((o) => ({ id: o.id, account_id: o.account_id,
      stage: o.stage, stage_entered: o.stage_entered, path: (D.accounts[o.account_id] || {}).new_build ? "new_build" : "standard",
      checks_done: Object.keys(o.checks || {}).join(" "), lost_reason: o.lost_reason || "", revisit_date: o.revisit_date || "" }));
    const StageChange = D.stage_changes.map((c) => Object.assign({}, c, { skipped_checks: (c.skipped_checks || []).join(" | ") }));
    const Activity = D.activities.map((x) => ({ id: x.id, account_id: x.account_id, contact_id: x.contact_id || "", type: x.type,
      date: x.date, outcome: x.outcome || "", notes: x.notes || "", by: x.by, created: x.created }));
    const Document = D.documents.map((d) => ({ id: d.id, account_id: d.account_id, name: d.name, kind: d.kind, size: d.size,
      uploaded_by: d.by, uploaded_at: d.at, note: d.note || "" }));
    const User = D.users.map((u) => ({ id: u.id, name: u.name, role: u.role, active: u.active, overrides: JSON.stringify(u.overrides || {}) }));
    return { Account, Site, Chain, Contact, Opportunity, StageChange, Activity, Document, User };
  }
  function toCSV(rows) {
    if (!rows.length) return "";
    const cols = Object.keys(rows[0]);
    const esc = (v) => { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [cols.join(",")].concat(rows.map((r) => cols.map((c) => esc(r[c])).join(","))).join("\n");
  }

  /* ------------------------------------------------------------ boot */
  async function boot() {
    let snap = window.SA_RESEARCH;
    if (!snap) {
      try { const r = await fetch("data/research.json"); snap = await r.json(); } catch (e) { /* fall back to the .js copy */ }
    }
    if (!snap) {
      await new Promise((ok, bad) => { const s = document.createElement("script"); s.src = "data/research.js"; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
      snap = window.SA_RESEARCH;
    }
    Object.assign(R, snap);
    index();
    load();
    if (!D.research_seen) acceptImport(); // first run: take the snapshot as-is
  }

  SA.store = {
    boot, R: () => R, D: () => D, IX: () => IX, me, can, canEditAccount, accountView, openOpp, pitchable,
    setAccount, moveStage, toggleCheck, logActivity, updateActivity, deleteActivity, addContact, editContact, contactsFor,
    resolveIssue, pendingImport, acceptImport, exportTables, toCSV, audit, save, today, daysBetween, uid,
    storageOk: () => storageOk,
    setUser(id) { D.currentUserId = id; save(); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    replaceRepData(obj) { D = Object.assign(blank(), obj); actIx = null; save(); },
    resetRepData() { D = blank(); actIx = null; acceptImport(); },
  };
})();
