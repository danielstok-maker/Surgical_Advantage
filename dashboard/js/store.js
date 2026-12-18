/* The store: research snapshot (read-only) + rep data.
   Rep data is keyed by the stable IDs, so a new research import can add or refresh facilities but never touches
   stage, owner, notes or activity.
   Where rep data lives:
   - On the claude.ai link: the page's shared store (`db`), one document per record, live for everyone on the team.
   - Opened from disk: this browser's localStorage (single person; use Export/Restore to move it). */
(function () {
  const LOCAL_KEY = "sa_crm_v1";
  const ME_KEY = "sa_crm_me";
  const R = { sites: [], accounts: [], chains: [], contacts: [], issues: [], areas: [] }; // research
  const listeners = new Set();

  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const nowIso = () => new Date().toISOString();
  const uid = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const daysBetween = (a, b) => Math.floor((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const clone = (x) => JSON.parse(JSON.stringify(x));

  /* Collections of rep data. Each record is one document `<collection>/<id>` in the shared store. */
  const COLS = ["manual", "accounts", "opportunities", "stage_changes", "activities", "contacts", "contact_edits",
                "documents", "issue_resolutions", "users", "roles", "meta", "audit", "messages"];
  function blank() {
    const D = Object.fromEntries(COLS.map((c) => [c, {}]));
    return D;
  }
  let D = blank();

  /* Defaults are derived, never written on load: the first real edit stores them. */
  const users = () => { const u = Object.values(D.users); return u.length ? u.sort((a, b) => (a.order || 99) - (b.order || 99) || a.id.localeCompare(b.id)) : clone(SA.DEFAULT_USERS); };
  const roles = () => (Object.keys(D.roles).length ? Object.fromEntries(Object.values(D.roles).map((r) => [r.name, r.perms])) : clone(SA.DEFAULT_ROLES));
  const settings = () => Object.assign({ stall: Object.fromEntries(SA.STAGES.map((s) => [s.key, s.stall])) }, (D.meta.settings || {}));
  const researchSeen = () => D.meta.research_seen || null;

  /* ------------------------------------------------------------ backends */
  let mode = "local";          // "shared" once the db answers
  let db = null, storageOk = true, sharedStatus = "connecting", sharedError = "";
  function emit() { listeners.forEach((fn) => fn()); }

  function loadLocal() {
    try { const s = localStorage.getItem(LOCAL_KEY); if (s) { const x = JSON.parse(s); if (x && x.users && !Array.isArray(x.users)) D = Object.assign(blank(), x); } }
    catch (e) { storageOk = false; }
  }
  let saveTimer = null;
  function saveLocal() {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(D)); storageOk = true; } catch (e) { storageOk = false; }
  }
  const saveListeners = new Set();
  function saved(ok, msg) { saveListeners.forEach((fn) => fn({ ok, msg, at: Date.now() })); }
  const writing = {};           // one write at a time per document
  async function writeDoc(col, id, val) {
    const key = col + "/" + id;
    while (writing[key]) await writing[key];
    const p = (async () => {
      try {
        const ref = db.doc(key);
        if (val == null) await ref.delete(); else await ref.set(clone(val));
        return { ok: true };
      } catch (e) {
        if (e && e.code === "unavailable") { await new Promise((r) => setTimeout(r, 400 + Math.random() * 600)); try { const ref = db.doc(key); if (val == null) await ref.delete(); else await ref.set(clone(val)); return { ok: true }; } catch (e2) { e = e2; } }
        sharedError = (e && (e.code === "quota_exceeded" ? "The shared store is full: " : "Couldn't save: ") + (e.message || e.code)) || "Couldn't save.";
        if (e && e.code === "invalid_argument") sharedError = "Couldn't save: you can view but not change the shared data (ask for Contributor access).";
        emit();
        return { ok: false, msg: sharedError };
      }
    })();
    writing[key] = p; const r = await p; if (writing[key] === p) delete writing[key];
    if (col !== "audit") saved(r.ok, r.msg);
    return r;
  }
  function put(col, id, val) {          // local echo + persist; returns a promise of {ok, msg}
    if (val == null) delete D[col][id]; else D[col][id] = val;
    let done;
    if (mode === "shared") done = writeDoc(col, id, val);
    else { saveLocal(); done = Promise.resolve(storageOk ? { ok: true, local: true } : { ok: false, msg: "Couldn't save: this browser blocks storage, so the change lasts only until the page closes." }); if (col !== "audit") done.then((r) => saved(r.ok, r.msg)); }
    caches();
    emit();
    return done;
  }
  async function connectShared() {
    if (!window.claude || !window.claude.use) { sharedStatus = "off"; return; }
    let api = null;
    try { api = await window.claude.use("db"); } catch (e) { api = null; }
    if (!api) { sharedStatus = "off"; emit(); return; }
    db = api; mode = "shared"; D = blank(); caches();
    let pending = new Set(COLS);
    const timer = setTimeout(() => { if (pending.size) { sharedStatus = "slow"; emit(); } }, 10000);
    COLS.forEach((col) => {
      db.collection(col).onSnapshot((snap) => {
        const m = {}; snap.docs.forEach((d) => { if (d.exists) m[d.id] = d.data(); });
        // keep our own unconfirmed writes visible
        D[col] = m;
        if (!snap.metadata.fromCache) { pending.delete(col); if (!pending.size) { clearTimeout(timer); sharedStatus = "live"; } }
        caches(); if (col === "users") applyTheme(); emit();
      }, (e) => { sharedStatus = "error"; sharedError = (e && e.message) || "Lost the shared store."; emit(); });
    });
    emit();
  }

  /* ------------------------------------------------------------ indexes */
  let IX = {};
  function index() {
    IX = { site: {}, account: {}, chain: {}, issuesBySite: {}, contactsByAccount: {}, chainByName: {} };
    R.sites.forEach((s) => (IX.site[s.id] = s));
    R.accounts.forEach((a) => (IX.account[a.id] = a));
    R.chains.forEach((c) => { IX.chain[c.id] = c; IX.chainByName[c.name] = c; });
    R.issues.forEach((i) => (IX.issuesBySite[i.site_id] = IX.issuesBySite[i.site_id] || []).push(i));
    R.contacts.forEach((c) => (IX.contactsByAccount[c.account_id] = IX.contactsByAccount[c.account_id] || []).push(c));
  }
  /* Accounts added by hand (collection "manual"): merged into the research lists so every view treats them alike.
     Each one must say where its information came from. IDs: SA-M… / SI-M…, permanent like the research ones. */
  const RS = { sites: [], accounts: [] };   // the research snapshot as delivered
  let manualSig = "";
  function mergeManual() {
    const list = Object.values(D.manual || {}).filter((m) => m && m.id && !m.deleted);
    const sig = list.map((m) => m.id + (m.updated || "")).sort().join("|");
    if (sig === manualSig && R.accounts.length) return;
    manualSig = sig;
    const ms = list.map((m) => ({
      id: m.site_id, account_id: m.id, chain_id: "", kind: "primary", manual: true, facility: m.facility, tier: m.tier,
      type: m.type || m.category, category: m.category, specialties: m.specialties || "", address: m.address, address_primary: m.address,
      city: m.city || "", zip: m.zip || "", state: m.state, area: m.area || "", area_slug: m.area_slug || "",
      phone: m.phone || "", phone_primary: (m.phone || "").replace(/\D/g, "").slice(0, 10), website: m.website || "", website_note: m.website ? "" : "Not given",
      website_status: m.website ? "found" : "unknown", email: m.email || "", contact_text: m.contact_text || "", notes: m.notes || "",
      chain_raw: "", chain_parent: "", chain_others: [], chain_unsure: false, research_status: "Added in the CRM",
      sources: m.sources || [], source_note: m.source_note, added_by: m.added_by, added_at: m.added_at,
      flags: [], size_signal: [], lat: null, lng: null, geo_precision: "", source_file: "", searched_on: "",
      mentioned_states: [], referral_source: false, medicare: null }));
    const ma = list.map((m) => ({
      id: m.id, kind: "facility", manual: true, name: m.facility, tier: m.tier, category: m.category, state: m.state, area: m.area || "",
      area_slug: m.area_slug || "", chain_id: "", site_ids: [m.site_id], pitch_via_chain: false,
      suggested_priority: { A: "P1", B: "P2" }[m.tier] || "P3", states: [m.state], areas: m.area ? [m.area] : [], mentioned_states: [], multi_state: false }));
    R.sites = RS.sites.concat(ms); R.accounts = RS.accounts.concat(ma);
    index();
    if (SA.search) SA.search.invalidate();
  }
  function addAccount(f) {
    const id = uid("SA-M"), sid = id.replace(/^SA-M/, "SI-M");
    const rec = Object.assign({}, f, { id, site_id: sid, added_by: me().id, added_at: nowIso() });
    const done = put("manual", id, rec);
    audit("Account", id, "added by hand", null, f.facility + " · source: " + f.source_note, id);
    return { id, done };
  }

  let C = {};                    // caches derived from rep data
  function caches() {
    if (RS.sites.length) mergeManual();
    C = { lastAct: {}, children: {}, oppByAcc: {} };
    Object.values(D.activities).forEach((x) => { if (!C.lastAct[x.account_id] || C.lastAct[x.account_id] < x.date) C.lastAct[x.account_id] = x.date; });
    Object.entries(D.accounts).forEach(([id, v]) => { if (v.parent_account_id) (C.children[v.parent_account_id] = C.children[v.parent_account_id] || []).push(id); });
    Object.values(D.opportunities).forEach((o) => { if (!o.superseded) C.oppByAcc[o.account_id] = o; });
  }

  /* ------------------------------------------------------------ permissions */
  // "Viewing as": a person, optionally in their Rep view (same person and same accounts, Rep permissions,
  // no admin pages). Stored as "U-002" or "U-002:rep".
  let meId = null, repView = false;
  try { const v = localStorage.getItem(ME_KEY) || ""; meId = v.split(":")[0] || null; repView = v.endsWith(":rep"); } catch (e) {}
  function me() {
    const u = users(); const base = u.find((x) => x.id === meId && x.active) || u[0];
    return repView && base.role !== "Rep" ? Object.assign({}, base, { role: "Rep", overrides: {}, rep_view: true, real_role: base.role }) : base;
  }
  function can(perm, user) {
    user = user || me();
    if (!user || !user.active) return false;
    if (user.overrides && perm in user.overrides) return !!user.overrides[perm];
    return !!(roles()[user.role] || {})[perm];
  }
  function canEditAccount(acc, user) {
    user = user || me();
    const owner = acc.owner_id;
    return owner && owner !== user.id ? can("edit_any", user) : can("edit_own", user) || can("edit_any", user);
  }

  /* ------------------------------------------------------------ opportunities */
  // Facility accounts pitched directly, and corporate accounts of chains that own sites, have one open opportunity.
  // A facility grouped under a parent account is pitched through the parent.
  function pitchable(a) {
    if ((D.accounts[a.id] || {}).parent_account_id) return false;
    return a.kind === "corporate" ? !!a.has_c_sites : !a.pitch_via_chain;
  }
  function oppIdFor(accId) { return "OP-" + accId.replace(/^SA-/, "") + "-1"; }
  function startDate() { const s = researchSeen(); return (s && s.first) || today(); }
  function openOpp(accId) {
    const a = IX.account[accId];
    if (!a || !pitchable(a)) return null;
    return C.oppByAcc[accId] || { id: oppIdFor(accId), account_id: accId, stage: "targeted", stage_entered: startDate(), checks: {}, created: startDate(), is_default: true };
  }
  function writeOpp(o) { const c = Object.assign({}, o); delete c.is_default; put("opportunities", c.id, c); return c; }

  /* ------------------------------------------------------------ audit: one document per day */
  const SESSION = Math.random().toString(36).slice(2, 8);   // one audit document per day per open page: no write races
  function audit(entity, id, field, from, to, accId) {
    const day = today() + "_" + SESSION;
    const doc = D.audit[day] ? clone(D.audit[day]) : { day: today(), entries: [] };
    doc.entries.push({ at: nowIso(), by: me().id, entity, id, field, from: from === undefined ? null : from, to: to === undefined ? null : to, account_id: accId || "" });
    put("audit", day, doc);
  }
  const auditEntries = () => Object.values(D.audit).flatMap((d) => d.entries || []);

  /* ------------------------------------------------------------ joined account view */
  function accountView(id) {
    const a = IX.account[id];
    if (!a) return null;
    const rep = D.accounts[id] || {};
    const sites = a.site_ids.map((s) => IX.site[s]).filter(Boolean);
    const s0 = sites[0] || {};
    const opp = openOpp(id);
    let parentOpp = null, via = "";
    if (!opp && rep.parent_account_id) { parentOpp = openOpp(rep.parent_account_id); via = "parent"; }
    else if (!opp && a.pitch_via_chain && a.chain_id) { parentOpp = openOpp(IX.chain[a.chain_id].account_id); via = "chain"; }
    const o = opp || parentOpp;
    const st = settings().stall;
    const days = o && !["lost", "not_now"].includes(o.stage) ? daysBetween(o.stage_entered, today()) : null;
    const issues = a.site_ids.flatMap((s) => IX.issuesBySite[s] || []).filter((i) => !D.issue_resolutions[i.id]);
    const chain = a.chain_id ? IX.chain[a.chain_id] : null;
    const kids = C.children[id] || [];
    const allSites = sites.concat(kids.flatMap((k) => (IX.account[k] ? IX.account[k].site_ids.map((s) => IX.site[s]) : [])));
    const states = a.kind === "corporate" ? (chain ? chain.states : []) : [...new Set(allSites.map((s) => s.state))].sort();
    const areas = a.kind === "corporate" ? (chain ? chain.areas : []) : [...new Set(allSites.map((s) => s.area).filter(Boolean))];
    return {
      ...a, rep, sites, site: s0, chain, children: kids, all_sites: allSites, states, areas,
      multi_state: states.length > 1, mentions: (a.mentioned_states || []).filter((x) => !states.includes(x)),
      owner_id: rep.owner_id || "", priority: rep.priority || a.suggested_priority, priority_is_suggested: !rep.priority,
      new_build: !!rep.new_build, parent_account_id: rep.parent_account_id || "",
      opp, parent_opp: parentOpp, via, stage: o ? o.stage : "", days_in_stage: days,
      stalled: days != null && st[o.stage] != null && days > st[o.stage],
      next_step: rep.next_step || "", next_step_date: rep.next_step_date || "",
      next_due: !!rep.next_step_date && rep.next_step_date <= today(),
      issues, flags: new Set(issues.map((i) => i.kind)),
      website: s0.website || "", phone: s0.phone || "", area: a.area || s0.area || "", state: a.state || s0.state || "",
      last_activity: C.lastAct[id] || "",
    };
  }

  /* ------------------------------------------------------------ mutations (all audited) */
  function setAccount(id, patch) {
    const cur = D.accounts[id] || {};
    const changed = Object.entries(patch).filter(([k, v]) => JSON.stringify(cur[k] ?? "") !== JSON.stringify(v ?? ""));
    if (!changed.length) return;
    put("accounts", id, Object.assign({}, cur, patch, { updated: nowIso(), updated_by: me().id }));
    changed.forEach(([k, v]) => { if (k !== "qual") audit("Account", id, k, cur[k], v, id); });
    if (changed.some(([k]) => k === "qual")) audit("Account", id, "qualifying facts", null, null, id);
  }
  function moveStage(accId, to, { reason = "", skipped = [], lost_reason = "", revisit_date = "" } = {}) {
    const o = openOpp(accId);
    if (!o) return;
    const from = o.stage;
    const ch = { id: uid("SC"), opportunity_id: o.id, account_id: accId, from, to, at: nowIso(), date: today(), by: me().id,
                 days_in_from: daysBetween(o.stage_entered, today()), skipped_checks: skipped, reason, lost_reason, revisit_date };
    put("stage_changes", ch.id, ch);
    const n = Object.assign({}, o, { stage: to, stage_entered: today() });
    if (to === "lost" || to === "not_now") { n.lost_reason = lost_reason; n.revisit_date = revisit_date; n.closed_from = from; }
    else { n.lost_reason = ""; n.revisit_date = ""; }
    writeOpp(n);
  }
  function toggleCheck(accId, stageKey, idx) {
    const o = openOpp(accId);
    const checks = Object.assign({}, o.checks);
    const k = stageKey + ":" + idx;
    const on = !checks[k];
    if (on) checks[k] = { by: me().id, at: nowIso() }; else delete checks[k];
    writeOpp(Object.assign({}, o, { checks }));
    audit("Opportunity", o.id, "checkpoint", on ? null : k, on ? k : null, accId);
  }
  function logActivity(x) {
    const a = Object.assign({ id: uid("AC"), by: me().id, created: nowIso() }, x);
    put("activities", a.id, a); return a;
  }
  function updateActivity(id, patch) {
    const a = D.activities[id]; if (!a) return;
    put("activities", id, Object.assign({}, a, patch, { edited: nowIso(), edited_by: me().id }));
    audit("Activity", id, "edited", null, null, a.account_id);
  }
  function deleteActivity(id) {
    const a = D.activities[id]; if (!a) return;
    put("activities", id, null); audit("Activity", id, "deleted", a.type + " " + a.date, null, a.account_id);
  }
  function addContact(c) {
    const x = Object.assign({ id: uid("CT"), source: "rep", verified: true, created: nowIso(), by: me().id }, c);
    put("contacts", x.id, x); audit("Contact", x.id, "added", null, x.name, x.account_id); return x;
  }
  function editContact(id, patch, accId) {
    if (id.startsWith("RC-")) put("contact_edits", id, Object.assign({}, D.contact_edits[id], patch));
    else { const c = D.contacts[id]; if (c) put("contacts", id, Object.assign({}, c, patch)); }
    audit("Contact", id, Object.keys(patch).join(", "), null, null, accId);
  }
  function contactsFor(accId) {
    const rc = (IX.contactsByAccount[accId] || []).map((c) => Object.assign({}, c, D.contact_edits[c.id] || {}));
    return rc.concat(Object.values(D.contacts).filter((c) => c.account_id === accId));
  }
  function resolveIssue(id, status, note, accId) {
    put("issue_resolutions", id, status ? { status, note: note || "", by: me().id, at: nowIso() } : null);
    audit("Issue", id, "resolution", null, status, accId);
  }

  /* ------------------------------------------------------------ timeline for one account */
  function timeline(accId) {
    const ids = new Set([accId].concat(C.children[accId] || []));
    const acts = Object.values(D.activities).filter((x) => ids.has(x.account_id)).map((x) => ({ kind: "activity", at: x.date + "T" + (x.created || "").slice(11), x }));
    const moves = Object.values(D.stage_changes).filter((x) => ids.has(x.account_id)).map((x) => ({ kind: "stage", at: x.at, x }));
    const changes = auditEntries().filter((e) => ids.has(e.account_id) && e.entity !== "Activity" && e.entity !== "Opportunity").map((x) => ({ kind: "change", at: x.at, x }));
    return acts.concat(moves, changes).sort((a, b) => b.at.localeCompare(a.at));
  }

  /* ------------------------------------------------------------ import latest */
  function siteHash(s) {
    const keys = ["facility", "tier", "type", "address", "phone", "website", "contact_text", "email", "notes", "chain_raw", "research_status"];
    let h = 5381; const t = keys.map((k) => s[k] || "").join("|");
    for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function pendingImport() {
    const seen = researchSeen();
    if (!seen) return { first: true, added: RS.sites, changed: [], gone: [], generated_at: R.generated_at };
    if (seen.generated_at === R.generated_at) return null;
    const added = [], changed = [], gone = [];
    const now = new Set();
    RS.sites.forEach((s) => {
      now.add(s.id);
      if (!(s.id in seen.hashes)) added.push(s);
      else if (seen.hashes[s.id] !== siteHash(s)) changed.push(s);
    });
    Object.keys(seen.hashes).forEach((id) => { if (!now.has(id)) gone.push(id); });
    if (!added.length && !changed.length && !gone.length) return null;
    return { added, changed, gone, generated_at: R.generated_at };
  }
  function acceptImport() {
    const prev = researchSeen();
    return put("meta", "research_seen", { generated_at: R.generated_at, first: (prev && prev.first) || today(), at: nowIso(), by: me().id,
                                    hashes: Object.fromEntries(RS.sites.map((s) => [s.id, siteHash(s)])) })
      .then((r) => { if (r.ok) audit("Import", R.generated_at, "accepted", null, R.sites.length + " sites"); return r; });
  }

  /* ------------------------------------------------------------ users, roles, settings */
  function saveUser(u) { const all = users(); if (!Object.keys(D.users).length) all.forEach((x) => x.id !== u.id && put("users", x.id, x)); put("users", u.id, u); audit("User", u.id, "saved", null, u.name); }
  function saveRole(name, perms) { const all = roles(); if (!Object.keys(D.roles).length) Object.entries(all).forEach(([n, p]) => n !== name && put("roles", n, { name: n, perms: p })); put("roles", name, { name, perms }); audit("Role", name, "saved", null, null); }
  /* Team messages: internal notes from one person to another, shown on the recipient's dashboard. Nothing is ever sent outside the CRM. */
  function sendMessage(to, text, accId) {
    const m = { id: uid("MSG"), from: me().id, to, text: text.trim(), account_id: accId || "", at: nowIso(), read_at: "" };
    return put("messages", m.id, m);
  }
  function markRead(id, read = true) { const m = D.messages[id]; if (m) put("messages", id, Object.assign({}, m, { read_at: read ? nowIso() : "" })); }
  const inbox = (uidv) => Object.values(D.messages).filter((m) => m.to === (uidv || me().id)).sort((x, y) => y.at.localeCompare(x.at));
  const outbox = (uidv) => Object.values(D.messages).filter((m) => m.from === (uidv || me().id)).sort((x, y) => y.at.localeCompare(x.at));
  function saveSettings(patch) { put("meta", "settings", Object.assign({}, D.meta.settings || {}, patch)); audit("Settings", "settings", Object.keys(patch).join(", "), null, null); }

  /* ------------------------------------------------------------ export (one table per entity) */
  function exportTables() {
    const names = Object.fromEntries(users().map((u) => [u.id, u.name]));
    const Account = R.accounts.map((a) => {
      const v = accountView(a.id), q = v.rep.qual || {};
      return { id: a.id, kind: a.kind, name: a.name, tier: a.tier, category: a.category, state: v.state, area: v.area,
               chain_id: a.chain_id, parent_account_id: v.parent_account_id, owner_id: v.owner_id, owner: names[v.owner_id] || "",
               priority: v.priority, new_build: v.new_build, stage: v.stage, days_in_stage: v.days_in_stage,
               next_step: v.next_step, next_step_date: v.next_step_date, current_gpo: q.current_gpo || "", gpo_end_date: q.gpo_end || "",
               distributors: q.distributors || "", top_categories: q.categories || "", site_ids: a.site_ids.join(" "),
               website: v.website, phone: v.phone, referral_source: !!a.referral_source, medicare_2024_office_services: a.medicare_total || "", open_issue_count: v.issues.length };
    });
    const Site = R.sites.map((s) => ({ id: s.id, account_id: s.account_id, chain_id: s.chain_id, facility: s.facility, tier: s.tier,
      type: s.type, category: s.category, specialties: s.specialties, address: s.address, city: s.city, state: s.state, zip: s.zip,
      area: s.area, phone: s.phone, website: s.website, email: s.email, contact_text: s.contact_text, notes: s.notes,
      chain_raw: s.chain_raw, research_status: s.research_status, website_status: s.website_status || "", referral_source: !!s.referral_source,
      medicare_2024_office_services: s.medicare ? s.medicare.total : "", size_signal: s.size_signal.join("; "),
      sources: s.sources.join(" ; "), flags: s.flags.map((f) => f.kind + " (" + f.field + ")").join("; "), lat: s.lat, lng: s.lng,
      source_file: s.source_file }));
    const Chain = R.chains.map((c) => ({ id: c.id, name: c.name, account_id: c.account_id, site_count: c.site_ids.length,
      tiers: c.tiers.join(""), states: c.states.join(" "), aliases: c.aliases.join(" | ") }));
    const Contact = R.accounts.flatMap((a) => contactsFor(a.id).map((c) => ({ id: c.id, account_id: c.account_id, site_id: c.site_id || "",
      name: c.name, role: c.role, role_kind: c.role_kind, phone: c.phone || "", email: c.email || "", source: c.source,
      verified: !!c.verified, decision_maker: !!c.decision_maker, hidden: !!c.hidden, source_note: c.source_note || "", notes: c.notes || "" })));
    const Opportunity = R.accounts.map((a) => openOpp(a.id)).filter(Boolean).map((o) => ({ id: o.id, account_id: o.account_id,
      stage: o.stage, stage_entered: o.stage_entered, path: (D.accounts[o.account_id] || {}).new_build ? "new_build" : "standard",
      checks_done: Object.keys(o.checks || {}).join(" "), lost_reason: o.lost_reason || "", revisit_date: o.revisit_date || "" }));
    const StageChange = Object.values(D.stage_changes).map((c) => Object.assign({}, c, { skipped_checks: (c.skipped_checks || []).join(" | ") }));
    const Activity = Object.values(D.activities).map((x) => ({ id: x.id, account_id: x.account_id, contact_id: x.contact_id || "", type: x.type,
      date: x.date, outcome: x.outcome || "", notes: x.notes || "", by: x.by, created: x.created }));
    const Document = Object.values(D.documents).map((d) => ({ id: d.id, account_id: d.account_id, name: d.name, kind: d.kind, size: d.size,
      uploaded_by: d.by, uploaded_at: d.at, note: d.note || "" }));
    const User = users().map((u) => ({ id: u.id, name: u.name, role: u.role, active: u.active, overrides: JSON.stringify(u.overrides || {}) }));
    return { Account, Site, Chain, Contact, Opportunity, StageChange, Activity, Document, User };
  }
  function toCSV(rows) {
    if (!rows.length) return "";
    const cols = Object.keys(rows[0]);
    const esc = (v) => { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [cols.join(",")].concat(rows.map((r) => cols.map((c) => esc(r[c])).join(","))).join("\n");
  }
  async function restore(obj) {   // write every record of an exported rep-data file
    let n = 0;
    for (const col of COLS) {
      const m = obj[col]; if (!m || typeof m !== "object") continue;
      for (const [id, v] of Object.entries(m)) { put(col, id, v); n++; if (mode === "shared" && n % 20 === 0) await new Promise((r) => setTimeout(r, 300)); }
    }
    return n;
  }

  /* ------------------------------------------------------------ appearance: light by default, navy glass opt-in per person */
  // Saved with the person's user record (shared store on the claude.ai link), so it works even where the browser
  // blocks its own storage and follows the person across devices. Browser storage and memory are fallbacks only.
  const memTheme = {};
  function themeFor(id) {
    const u = users().find((x) => x.id === id);
    if (u && u.prefs && u.prefs.theme) return u.prefs.theme === "navy" ? "navy" : "light";
    if (memTheme[id]) return memTheme[id];
    try { return localStorage.getItem("sa_crm_theme_" + id) === "navy" ? "navy" : "light"; } catch (e) { return "light"; }
  }
  // The claude.ai viewer stamps <html style="color-scheme: light|dark"> from the viewer's own theme, and an inline style beats
  // any stylesheet. So the CRM writes its own choice inline with !important, and writes it again whenever the viewer changes it.
  let guard = null;
  function applyTheme() {
    const h = document.documentElement, t = themeFor(me().id), want = t === "navy" ? "dark" : "light";
    if (t === "navy") h.dataset.saTheme = "navy"; else delete h.dataset.saTheme;
    if (h.style.getPropertyValue("color-scheme") !== want || h.style.getPropertyPriority("color-scheme") !== "important") h.style.setProperty("color-scheme", want, "important");
    if (!guard && window.MutationObserver) {
      guard = new MutationObserver(() => { const w = themeFor(me().id) === "navy" ? "dark" : "light"; if (h.style.getPropertyValue("color-scheme") !== w || h.style.getPropertyPriority("color-scheme") !== "important") h.style.setProperty("color-scheme", w, "important"); });
      guard.observe(h, { attributes: true, attributeFilter: ["style"] });
    }
  }

  /* ------------------------------------------------------------ boot */
  async function boot() {
    let snap = window.SA_RESEARCH;
    if (!snap) { try { const r = await fetch("data/research.json"); if (r.ok) snap = await r.json(); } catch (e) { /* opened from disk */ } }
    if (!snap) {
      await new Promise((ok, bad) => { const s = document.createElement("script"); s.src = "data/research.js"; s.onload = ok; s.onerror = () => bad(new Error("data/research.js missing")); document.head.appendChild(s); });
      snap = window.SA_RESEARCH;
    }
    Object.assign(R, snap);
    RS.sites = snap.sites; RS.accounts = snap.accounts;
    index();
    loadLocal(); caches(); applyTheme();
    connectShared();               // lights up later if this page runs on claude.ai with the shared store
  }

  SA.store = {
    boot, R: () => R, D: () => D, IX: () => IX, me, users, roles, settings, can, canEditAccount, accountView, openOpp, pitchable,
    setAccount, addAccount, moveStage, toggleCheck, logActivity, updateActivity, deleteActivity, addContact, editContact, contactsFor,
    resolveIssue, timeline, pendingImport, acceptImport, saveUser, saveRole, saveSettings, exportTables, toCSV, restore, audit,
    auditEntries, today, daysBetween, uid, sendMessage, markRead, inbox, outbox,
    mode: () => mode, sharedStatus: () => sharedStatus, sharedError: () => sharedError, clearError() { sharedError = ""; emit(); },
    storageOk: () => storageOk,
    setUser(v) { meId = v.split(":")[0]; repView = v.endsWith(":rep"); try { localStorage.setItem(ME_KEY, v); } catch (e) {} applyTheme(); emit(); },
    viewKey: () => me().id + (repView ? ":rep" : ""),
    theme: (id) => themeFor(id || me().id),
    setTheme(id, t) {
      memTheme[id] = t;
      try { localStorage.setItem("sa_crm_theme_" + id, t); } catch (e) {}
      const u = users().find((x) => x.id === id);
      if (u) saveUser(Object.assign({}, u, { prefs: Object.assign({}, u.prefs, { theme: t }) }));
      applyTheme(); emit();
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    onSave(fn) { saveListeners.add(fn); return () => saveListeners.delete(fn); },
    ready: () => mode !== "shared" || sharedStatus === "live",
    resetLocal() { D = blank(); caches(); saveLocal(); emit(); },
  };
})();
