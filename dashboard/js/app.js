/* Surgical Advantage CRM prototype: views. Preact + htm (no build step). */
{
const { html, render, useState, useEffect, useMemo } = window.htmPreact;
const S = SA.store;

/* ---------------------------------------------------------------- small helpers */
const fmtDate = (d) => { if (!d) return ""; const x = new Date(d.length === 10 ? d + "T12:00:00" : d); return x.toLocaleDateString(undefined, { month: "short", day: "numeric" }); };
const userName = (id) => { const u = S.D().users.find((x) => x.id === id); return u ? u.name : ""; };
const userInit = (id) => { const u = S.D().users.find((x) => x.id === id); return u ? u.initials : ""; };
const linkify = (src) => { const m = /^(https?:\/\/)?([a-z0-9.-]+\.[a-z]{2,})(\/\S*)?/i.exec(src.trim()); return m ? "https://" + m[2] + (m[3] || "") : null; };
const shortArea = (a) => (a || "").replace(/\s*\(.*\)\s*$/, "");
const tierClass = (t) => "tier tier-" + (t || "x");

function useStore() { const [, set] = useState(0); useEffect(() => S.subscribe(() => set((n) => n + 1)), []); }
function useRoute() {
  const [h, set] = useState(location.hash.slice(1) || "accounts");
  useEffect(() => { const f = () => { set(location.hash.slice(1) || "accounts"); window.scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return h;
}
const go = (h) => { location.hash = h; };

/* ---------------------------------------------------------------- shell */
function App() {
  useStore();
  const route = useRoute();
  const [view, arg] = route.split("/");
  const pend = S.pendingImport();
  const nav = [["dashboard", "Dashboard"], ["accounts", "Accounts"], ["pipeline", "Pipeline"], ["chains", "Chains"], ["map", "Map"], ["admin", "Admin"], ["data", "Data & import"]];
  let body;
  if (view === "account") body = html`<${AccountPage} id=${arg} />`;
  else if (view === "accounts") body = html`<${Accounts} />`;
  else if (view === "data") body = html`<${DataPage} />`;
  else body = html`<${Later} view=${view} />`;
  return html`
    <header class="top">
      <div class="top-in">
        <a class="brand" href="#accounts"><b>Surgical Advantage</b><span>CRM prototype</span></a>
        <nav>${nav.map(([k, n]) => html`<a href=${"#" + k} class=${view === k || (k === "accounts" && view === "account") ? "on" : ""}>${n}</a>`)}</nav>
        <label class="who">Viewing as
          <select id="who" value=${S.me().id} onChange=${(e) => S.setUser(e.target.value)}>
            ${S.D().users.filter((u) => u.active).map((u) => html`<option value=${u.id}>${u.name} · ${u.role}</option>`)}
          </select>
        </label>
      </div>
    </header>
    ${pend && html`<div class="banner"><div class="wrap">New research data: ${pend.added.length} new facilities, ${pend.changed.length} changed${pend.gone.length ? ", " + pend.gone.length + " no longer listed" : ""}. <a href="#data">Review and import</a></div></div>`}
    ${!S.storageOk() && html`<div class="banner warn"><div class="wrap">This browser is blocking storage, so changes will be lost when the page closes. Use Data & import → Export rep data to keep them.</div></div>`}
    <main class="wrap">${body}</main>
    <footer class="wrap foot">Prototype. Nothing is ever sent from this tool: calls, visits and emails are logged by hand. Research data is read-only and every facility shows its sources. Changes are saved in this browser only.</footer>`;
}

function Later({ view }) {
  const what = { dashboard: "Step 5: pipeline by stage, per rep, stalled, tasks due.", pipeline: "Step 4: the stage board with checkpoints.",
    chains: "Step 3–4: corporate accounts and their sites.", map: "Step 6: accounts on a map.", admin: "Step 7: users, roles and permissions, activity reports, data-quality queue." }[view];
  return html`<section class="later"><h1>${view ? view[0].toUpperCase() + view.slice(1) : "Not found"}</h1><p>Coming in ${what || "a later step."}</p><p><a href="#accounts">Back to accounts</a></p></section>`;
}

/* ---------------------------------------------------------------- accounts table */
const FILTER_KEY = "sa_crm_filters";
const blankFilters = { q: "", state: "", area: "", tier: "", category: "", chain: "", stage: "", owner: "", priority: "", flag: "", kind: "workable", sort: "tier" };
function loadFilters() { try { return Object.assign({}, blankFilters, JSON.parse(localStorage.getItem(FILTER_KEY) || "{}")); } catch (e) { return Object.assign({}, blankFilters); } }

const VIEWS = [
  { name: "Workable accounts", f: { kind: "workable" } },
  { name: "My accounts", f: { kind: "workable", owner: "@me" } },
  { name: "Tier A", f: { kind: "workable", tier: "A" } },
  { name: "Next step due", f: { kind: "workable", flag: "@due" } },
  { name: "Stalled", f: { kind: "workable", flag: "@stalled" } },
  { name: "Unowned P1", f: { kind: "workable", priority: "P1", owner: "@none" } },
  { name: "Corporate pitches", f: { kind: "corporate" } },
  { name: "Everything", f: { kind: "" } },
];

function Accounts() {
  const [f, setF] = useState(loadFilters);
  const [limit, setLimit] = useState(100);
  const [sel, setSel] = useState(new Set());
  const [showF, setShowF] = useState(() => innerWidth > 700);
  const upd = (patch) => { const n = Object.assign({}, f, patch); setF(n); setLimit(100); try { localStorage.setItem(FILTER_KEY, JSON.stringify(n)); } catch (e) {} };
  const R = S.R();
  const all = useMemo(() => R.accounts.map((a) => S.accountView(a.id)), [S.D().audit.length, S.D().activities.length, S.D().stage_changes.length]);
  const areas = useMemo(() => [...new Set(R.sites.filter((s) => !f.state || s.state === f.state).map((s) => s.area))].sort(), [f.state]);
  const chains = useMemo(() => R.chains.filter((c) => c.site_ids.length > 1).map((c) => c.name).sort(), []);
  const cats = useMemo(() => [...new Set(R.accounts.map((a) => a.category))].sort(), []);
  const meId = S.me().id;

  const q = f.q.trim().toLowerCase();
  let rows = all.filter((a) => {
    if (f.kind === "workable" && (a.kind === "corporate" || a.pitch_via_chain || a.parent_account_id)) return false;
    if (f.kind === "corporate" && a.kind !== "corporate") return false;
    if (f.kind === "chainsites" && !a.pitch_via_chain) return false;
    if (f.state && a.state !== f.state && !(a.kind === "corporate" && a.chain && a.chain.states.includes(f.state))) return false;
    if (f.area && a.area !== f.area) return false;
    if (f.tier && a.tier !== f.tier) return false;
    if (f.category && a.category !== f.category) return false;
    if (f.chain && (!a.chain || a.chain.name !== f.chain)) return false;
    if (f.stage && a.stage !== f.stage) return false;
    if (f.owner === "@me" && a.owner_id !== meId) return false;
    if (f.owner === "@none" && a.owner_id) return false;
    if (f.owner && f.owner[0] !== "@" && a.owner_id !== f.owner) return false;
    if (f.priority && a.priority !== f.priority) return false;
    if (f.flag === "@due" && !a.next_due) return false;
    if (f.flag === "@stalled" && !a.stalled) return false;
    if (f.flag === "@clean" && a.issues.length) return false;
    if (f.flag && f.flag[0] !== "@" && !a.flags.has(f.flag)) return false;
    if (q) {
      const hay = (a.id + " " + a.name + " " + a.sites.map((s) => s.address + " " + s.contact_text + " " + s.phone + " " + s.chain_raw + " " + s.specialties).join(" ")).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const stageN = (k) => (SA.stage(k) || {}).n || (k ? 10 : 11);
  const sorters = {
    tier: (a, b) => (a.tier + a.priority + a.name).localeCompare(b.tier + b.priority + b.name),
    name: (a, b) => a.name.localeCompare(b.name),
    stage: (a, b) => stageN(b.stage) - stageN(a.stage) || (b.days_in_stage || 0) - (a.days_in_stage || 0),
    days: (a, b) => (b.days_in_stage || 0) - (a.days_in_stage || 0),
    next: (a, b) => (a.next_step_date || "9999").localeCompare(b.next_step_date || "9999"),
    area: (a, b) => (a.state + a.area + a.name).localeCompare(b.state + b.area + b.name),
    issues: (a, b) => b.issues.length - a.issues.length,
  };
  rows.sort(sorters[f.sort] || sorters.tier);
  const nActive = ["state", "area", "tier", "category", "chain", "stage", "owner", "priority", "flag"].filter((k) => f[k]).length;
  const tierCount = { A: 0, B: 0, C: 0 }; rows.forEach((a) => (tierCount[a.tier] = (tierCount[a.tier] || 0) + 1));

  const users = S.D().users.filter((u) => u.active);
  const bulk = (patch) => { sel.forEach((id) => { const a = S.accountView(id); if (S.canEditAccount(a)) S.setAccount(id, patch); }); setSel(new Set()); };
  const toggle = (id) => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); setSel(n); };
  const activeView = VIEWS.find((v) => Object.entries(Object.assign({}, blankFilters, v.f)).every(([k, val]) => k === "sort" || f[k] === val));
  const Sel = ({ k, label, opts, all: allLabel }) => html`<label class="fl"><span>${label}</span><select id=${"f-" + k} value=${f[k]} onChange=${(e) => upd({ [k]: e.target.value, ...(k === "state" ? { area: "" } : {}) })}><option value="">${allLabel || "All"}</option>${opts.map((o) => Array.isArray(o) ? html`<option value=${o[0]}>${o[1]}</option>` : html`<option value=${o}>${o}</option>`)}</select></label>`;

  return html`
    <div class="page-head">
      <div><h1>Accounts</h1><p class="sub">${rows.length.toLocaleString()} of ${all.length.toLocaleString()} · ${["A", "B", "C"].filter((t) => tierCount[t]).map((t) => t + " " + tierCount[t]).join(" · ")}</p></div>
      <div class="views">${VIEWS.map((v) => html`<button class=${"chip" + (activeView === v ? " on" : "")} onClick=${() => upd(Object.assign({}, blankFilters, v.f, { q: f.q, sort: f.sort }))}>${v.name}</button>`)}</div>
    </div>
    <div class="fbar"><label class="fl grow"><span>Search</span><input id="f-q" type="search" placeholder="Name, ID, address, contact, phone, chain…" value=${f.q} onInput=${(e) => upd({ q: e.target.value })} /></label>
      <button class=${"btn" + (showF ? " on" : "")} onClick=${() => setShowF(!showF)}>Filters${nActive ? " (" + nActive + ")" : ""}</button>
      ${nActive > 0 && html`<button class="link" onClick=${() => upd(Object.assign({}, blankFilters, { kind: "" }))}>Clear all</button>`}</div>
    ${showF && html`<div class="filters">
      <${Sel} k="state" label="State" opts=${["NY", "NJ", "PA", "CT", "FL"]} />
      <${Sel} k="area" label="Area" opts=${areas} />
      <${Sel} k="tier" label="Tier" opts=${[["A", "A · independent vascular"], ["B", "B · independent ASC"], ["C", "C · chain / hospital"]]} />
      <${Sel} k="category" label="Type" opts=${cats} />
      <${Sel} k="chain" label="Chain" opts=${chains} />
      <${Sel} k="stage" label="Stage" opts=${SA.STAGES.map((s) => [s.key, s.n + ". " + s.name]).concat(SA.CLOSED.map((s) => [s.key, s.name]))} />
      <${Sel} k="owner" label="Owner" opts=${[["@me", "Me"], ["@none", "Unowned"]].concat(users.map((u) => [u.id, u.name]))} all="Anyone" />
      <${Sel} k="priority" label="Priority" opts=${SA.PRIORITIES} all="Any" />
      <${Sel} k="flag" label="Flags" opts=${[["@due", "Next step due"], ["@stalled", "Stalled"], ["@clean", "No open flags"]].concat(Object.entries(SA.ISSUE_KINDS).map(([k, v]) => [k, v.name]))} all="Any" />
      <${Sel} k="kind" label="Show" opts=${[["workable", "Workable accounts"], ["corporate", "Corporate (chain) accounts"], ["chainsites", "Chain-owned sites"]]} all="Everything" />
      <${Sel} k="sort" label="Sort" opts=${[["tier", "Tier, priority"], ["name", "Name"], ["area", "State, area"], ["stage", "Furthest stage"], ["days", "Days in stage"], ["next", "Next step date"], ["issues", "Most flags"]]} all="Tier, priority" />
    </div>`}
    ${sel.size > 0 && html`<div class="bulk"><b>${sel.size} selected</b>
      ${S.can("assign_owner") && html`<select id="bulk-owner" onChange=${(e) => e.target.value && bulk({ owner_id: e.target.value === "-" ? "" : e.target.value })}><option value="">Assign owner…</option><option value="-">Nobody</option>${users.map((u) => html`<option value=${u.id}>${u.name}</option>`)}</select>`}
      <select id="bulk-pri" onChange=${(e) => e.target.value && bulk({ priority: e.target.value })}><option value="">Set priority…</option>${SA.PRIORITIES.map((p) => html`<option>${p}</option>`)}</select>
      <button class="link" onClick=${() => setSel(new Set())}>Clear selection</button></div>`}
    <div class="scroll table-wrap">
      <table class="acc">
        <thead><tr><th class="cb"></th><th>Account</th><th>Tier</th><th>Area</th><th>Stage</th><th>Owner</th><th>Pri</th><th>Next step</th><th>Flags</th></tr></thead>
        <tbody>${rows.slice(0, limit).map((a) => html`<${Row} a=${a} sel=${sel.has(a.id)} toggle=${toggle} />`)}</tbody>
      </table>
    </div>
    ${rows.length > limit && html`<p class="more"><button class="btn" onClick=${() => setLimit(limit + 200)}>Show ${Math.min(200, rows.length - limit)} more</button> <span class="sub">${limit} of ${rows.length} shown</span></p>`}
    ${!rows.length && html`<p class="empty">No accounts match these filters. <button class="link" onClick=${() => upd(Object.assign({}, blankFilters))}>Clear filters</button></p>`}`;
}

function StagePill({ a }) {
  if (!a.stage) return html`<span class="sub">—</span>`;
  const via = !a.opp && a.parent_opp;
  return html`<span class=${"stage st-" + a.stage + (a.stalled ? " stalled" : "")} title=${via ? "Pitched through the chain / parent account" : ""}>
    ${SA.stageName(a.stage, a.new_build)}${a.days_in_stage != null ? html` <small>${a.days_in_stage}d</small>` : ""}${via ? html` <small>via chain</small>` : ""}</span>`;
}

function Row({ a, sel, toggle }) {
  const s = a.site;
  return html`<tr class=${a.next_due ? "due" : ""}>
    <td class="cb"><input type="checkbox" aria-label="Select" checked=${sel} onChange=${() => toggle(a.id)} /></td>
    <td class="name"><a href=${"#account/" + a.id}>${a.name}</a>
      <div class="meta">${a.kind === "corporate" ? html`${a.site_ids.length} sites · ${(a.chain.states || []).join(", ")}` : html`${a.category}${s.city ? " · " + s.city : ""}${a.chain ? html` · <span class="chainref">${a.chain.name}</span>` : ""}`}
        ${a.new_build ? html` · <b class="nb">New build</b>` : ""}</div></td>
    <td><span class=${tierClass(a.tier)}>${a.tier}</span></td>
    <td class="nowrap">${a.kind === "corporate" ? html`<span class="sub">${a.chain.areas.length} areas</span>` : html`${a.state} · ${shortArea(a.area)}`}</td>
    <td><${StagePill} a=${a} /></td>
    <td>${a.owner_id ? html`<span class="av" title=${userName(a.owner_id)}>${userInit(a.owner_id)}</span>` : html`<span class="sub">—</span>`}</td>
    <td><span class=${"pri" + (a.priority_is_suggested ? " sugg" : "")} title=${a.priority_is_suggested ? "Suggested from tier" : "Set by a rep"}>${a.priority}</span></td>
    <td class="next">${a.next_step ? html`${a.next_step} <span class=${a.next_due ? "late" : "sub"}>${fmtDate(a.next_step_date)}</span>` : html`<span class="sub">—</span>`}</td>
    <td><${Flags} a=${a} /></td>
  </tr>`;
}

function Flags({ a }) {
  const f = a.flags, out = [];
  if (f.has("status_uncertain")) out.push(html`<span class="flag red" title="Status uncertain">uncertain</span>`);
  if (f.has("possible_duplicate")) out.push(html`<span class="flag" title="Possible duplicate">dup?</span>`);
  if (f.has("chain_conflict") || f.has("chain_unsure")) out.push(html`<span class="flag" title="Chain link unconfirmed or conflicting">chain?</span>`);
  if (f.has("verify")) out.push(html`<span class="flag light" title=${a.issues.filter((i) => i.kind === "verify").length + " fields to verify"}>verify</span>`);
  if (a.stalled) out.push(html`<span class="flag red">stalled</span>`);
  return out.length ? out : html`<span class="sub">—</span>`;
}

/* ---------------------------------------------------------------- account page (research card for now; full page in step 3) */
function AccountPage({ id }) {
  const a = S.accountView(id);
  if (!a) return html`<section class="later"><h1>No account ${id}</h1><p><a href="#accounts">Back to accounts</a></p></section>`;
  const editable = S.canEditAccount(a);
  const users = S.D().users.filter((u) => u.active);
  const set = (patch) => S.setAccount(id, patch);
  const contacts = S.contactsFor(id);
  return html`
    <p class="crumb"><a href="#accounts">Accounts</a> / ${a.id}</p>
    <div class="acct-head">
      <div>
        <h1>${a.name}</h1>
        <p class="sub"><span class=${tierClass(a.tier)}>${a.tier}</span> ${SA.TIERS[a.tier] || ""} · ${a.category}${a.kind !== "corporate" ? " · " + a.state + " · " + a.area : ""}
          ${a.chain && a.kind !== "corporate" ? html` · Chain: <b>${a.chain.name}</b>${a.site.chain_unsure ? " (unconfirmed)" : ""}` : ""}</p>
      </div>
      <div class="keys">
        <label class="fl"><span>Owner</span><select id="owner" disabled=${!S.can("assign_owner") || !editable} onChange=${(e) => set({ owner_id: e.target.value })}><option value="" selected=${!a.owner_id}>Nobody</option>${users.map((u) => html`<option value=${u.id} selected=${u.id === a.owner_id}>${u.name}</option>`)}</select></label>
        <label class="fl"><span>Priority${a.priority_is_suggested ? " (suggested)" : ""}</span><select id="priority" disabled=${!editable} onChange=${(e) => set({ priority: e.target.value })}>${SA.PRIORITIES.map((p) => html`<option value=${p} selected=${p === a.priority}>${p}</option>`)}</select></label>
        <div class="fl"><span>Stage</span><${StagePill} a=${a} /></div>
      </div>
    </div>
    ${a.pitch_via_chain && html`<p class="note">This site is owned by ${a.chain.name}. The pitch goes to the <a href=${"#account/" + a.chain.account_id}>corporate account</a>; the site is listed here for reference.</p>`}
    <div class="cols">
      <section class="panel">
        <h2>${a.kind === "corporate" ? "Sites in this chain (" + a.sites.length + ")" : "Research"}</h2>
        ${a.kind === "corporate"
          ? html`<ul class="sitelist">${a.sites.map((s) => html`<li><a href=${"#account/" + s.account_id}>${s.facility}</a> <span class=${tierClass(s.tier)}>${s.tier}</span><div class="meta">${s.state} · ${s.area} · ${s.address_primary}</div></li>`)}</ul>
                 <p class="sub">Spellings seen in research: ${a.chain.aliases.join(" · ")}</p>`
          : a.sites.map((s) => html`<${ResearchCard} s=${s} />`)}
      </section>
      <section class="panel">
        <h2>Contacts (${contacts.length})</h2>
        ${contacts.length ? html`<ul class="contacts">${contacts.map((c) => html`<li><b>${c.name}</b>${c.role ? " – " + c.role : ""}
            <div class="meta">${c.role_kind}${c.source === "research" ? html` · <span class="flag light">from research, unverified</span>` : ""}${c.source_note ? " · " + c.source_note : ""}</div></li>`)}</ul>`
          : html`<p class="sub">No named contacts in the research. ${a.site.contact_text ? "Research says: " + a.site.contact_text : ""}</p>`}
        <p class="sub">Adding contacts, logging calls and visits, checkpoints, timeline and documents come in step 3.</p>
        <h2>Open flags (${a.issues.length})</h2>
        ${a.issues.length ? html`<ul class="issues">${a.issues.map((i) => html`<li><span class="flag">${SA.ISSUE_KINDS[i.kind].name}</span> ${i.detail}</li>`)}</ul>` : html`<p class="sub">None.</p>`}
      </section>
    </div>`;
}

function ResearchCard({ s }) {
  const web = s.website && linkify(s.website);
  return html`<dl class="rc">
    <dt>Site ID</dt><dd>${s.id} <span class="sub">· account ${s.account_id}</span></dd>
    <dt>Type</dt><dd>${s.type}</dd>
    <dt>Specialties</dt><dd>${s.specialties || "—"}</dd>
    <dt>Address</dt><dd>${s.address}</dd>
    <dt>Phone</dt><dd>${s.phone}</dd>
    <dt>Website</dt><dd>${web ? html`<a href=${web} target="_blank" rel="noopener">${s.website}</a>` : html`<span class="sub">${s.website_note || "None found"}</span>`}</dd>
    <dt>Email</dt><dd>${s.email}</dd>
    <dt>Contact (as researched)</dt><dd>${s.contact_text}</dd>
    ${s.size_signal.length ? html`<dt>Size signal</dt><dd>${s.size_signal.join(" · ")}</dd>` : ""}
    <dt>Notes</dt><dd>${s.notes || "—"}</dd>
    ${s.chain_raw ? html`<dt>Chain (as researched)</dt><dd>${s.chain_raw}</dd>` : ""}
    <dt>Research status</dt><dd>${s.research_status} <span class="sub">(information only; the CRM stage is what counts)</span></dd>
    <dt>Sources</dt><dd><ul class="src">${s.sources.map((x) => { const u = linkify(x); return html`<li>${u ? html`<a href=${u} target="_blank" rel="noopener">${x}</a>` : x}</li>`; })}</ul></dd>
    <dt>From</dt><dd class="sub">${s.source_file}${s.searched_on ? " · searched " + s.searched_on : ""}</dd>
  </dl>`;
}

/* ---------------------------------------------------------------- data & import page */
function download(name, text, type) {
  const b = new Blob([text], { type: type || "text/plain" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function DataPage() {
  const R = S.R(), D = S.D();
  const pend = S.pendingImport();
  const [msg, setMsg] = useState("");
  const ik = {}; R.issues.forEach((i) => (ik[i.kind] = (ik[i.kind] || 0) + 1));
  const tables = () => S.exportTables();
  const canExport = S.can("export");
  return html`
    <h1>Data & import</h1>
    <div class="cols">
      <section class="panel">
        <h2>Research snapshot</h2>
        <p>Built ${R.generated_at.replace("T", " ")} by <code>dashboard/tools/import_research.py</code> from ${R.counts.areas} areas (every <code>prospects.json</code>, plus Brooklyn's spreadsheet).</p>
        <table class="kv"><tbody>
          <tr><td>Sites (one per research row)</td><td>${R.counts.sites}</td></tr>
          <tr><td>Accounts (one per site + one corporate account per chain)</td><td>${R.counts.accounts}</td></tr>
          <tr><td>Chains (parents, from ${new Set(R.sites.map((s) => s.chain_raw).filter(Boolean)).size} spellings)</td><td>${R.counts.chains}</td></tr>
          <tr><td>Contacts split from research text</td><td>${R.counts.research_contacts}</td></tr>
          <tr><td>Data-quality items</td><td>${R.counts.issues}</td></tr>
        </tbody></table>
        <p class="sub">${Object.entries(ik).sort((a, b) => SA.ISSUE_KINDS[a[0]].rank - SA.ISSUE_KINDS[b[0]].rank).map(([k, n]) => SA.ISSUE_KINDS[k].name + " " + n).join(" · ")}</p>
        <h2>Import latest</h2>
        ${pend ? html`<p><b>${pend.added.length}</b> new facilities, <b>${pend.changed.length}</b> with refreshed research${pend.gone.length ? html`, <b>${pend.gone.length}</b> no longer in the research files (kept, never deleted)` : ""}.</p>
            ${pend.added.length ? html`<details><summary>New (${pend.added.length})</summary><ul class="mini">${pend.added.slice(0, 200).map((s) => html`<li>${s.id} ${s.facility} <span class="sub">${s.state} · ${s.area}</span></li>`)}</ul></details>` : ""}
            ${pend.changed.length ? html`<details><summary>Changed (${pend.changed.length})</summary><ul class="mini">${pend.changed.slice(0, 200).map((s) => html`<li>${s.id} ${s.facility}</li>`)}</ul></details>` : ""}
            <p class="sub">Stage, owner, priority, notes, contacts you added and activity are never touched: they are keyed by the permanent IDs.</p>
            <button class="btn primary" disabled=${!S.can("run_import")} onClick=${() => { S.acceptImport(); setMsg("Imported."); }}>Import</button>${!S.can("run_import") ? html` <span class="sub">Your role can't run imports.</span>` : ""}`
          : html`<p>Up to date with the research snapshot (${(D.research_seen || {}).at ? "accepted " + fmtDate(D.research_seen.at) : ""}).</p>`}
        <p class="sub">To refresh: run the script after research changes on <code>main</code>, then open this page. Permanent IDs live in <code>dashboard/data/id_map.json</code>: SA-xxxxx accounts, SI-xxxxx sites, CH-xxxx chains.</p>
        ${msg && html`<p class="ok">${msg}</p>`}
      </section>
      <section class="panel">
        <h2>Export</h2>
        <p>One table per entity, ready for Excel or a Base44 import.</p>
        ${canExport ? html`
          <div class="exp">${Object.entries(tables()).map(([name, rows]) => html`<div><b>${name}</b> <span class="sub">${rows.length}</span>
            <button class="link" onClick=${() => download(name + ".csv", "﻿" + S.toCSV(rows), "text/csv")}>CSV</button>
            <button class="link" onClick=${() => download(name + ".json", JSON.stringify(rows, null, 1), "application/json")}>JSON</button></div>`)}</div>
          <p class="sub">CSV opens in Excel. If nothing downloads, this page is running inside a viewer that blocks downloads: open <code>dashboard/index.html</code> from the repo instead.</p>`
          : html`<p class="sub">Your role can't export.</p>`}
        <h2>Rep data in this browser</h2>
        <p class="sub">${D.activities.length} activities · ${D.stage_changes.length} stage changes · ${Object.keys(D.accounts).length} accounts edited · ${D.audit.length} logged changes</p>
        <p><button class="btn" onClick=${() => download("sa_crm_rep_data_" + S.today() + ".json", JSON.stringify(D), "application/json")}>Export rep data</button>
          <label class="btn">Restore from file<input type="file" accept=".json" hidden onChange=${async (e) => { const t = await e.target.files[0].text(); try { S.replaceRepData(JSON.parse(t)); setMsg("Restored."); } catch (err) { setMsg("That file isn't a rep-data export."); } }} /></label></p>
        <p><button class="btn danger" onClick=${() => { if (msg === "Press again to wipe") { S.resetRepData(); setMsg("Wiped. Starting fresh."); } else setMsg("Press again to wipe"); }}>Wipe rep data</button></p>
      </section>
    </div>`;
}

/* ---------------------------------------------------------------- boot */
const root = document.getElementById("app");
S.boot().then(() => { root.textContent = ""; render(html`<${App} />`, root); }).catch((e) => { root.textContent = "Could not load the research data: " + e.message; });
}
