/* Surgical Advantage CRM prototype: views. Preact + htm (vendored, no build step). */
{
const { html, render, useState, useEffect, useMemo } = window.htmPreact;
const S = SA.store;

/* ---------------------------------------------------------------- small helpers */
const fmtDate = (d) => { if (!d) return ""; const x = new Date(d.length === 10 ? d + "T12:00:00" : d); return x.toLocaleDateString(undefined, { month: "short", day: "numeric", year: x.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined }); };
const fmtTime = (d) => { if (!d || d.length < 16) return ""; return new Date(d).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
const user = (id) => S.users().find((x) => x.id === id);
const userName = (id) => (user(id) || {}).name || "";
const userInit = (id) => (user(id) || {}).initials || "";
const linkify = (src) => { const m = /^(https?:\/\/)?([a-z0-9.-]+\.[a-z]{2,})(\/\S*)?/i.exec((src || "").trim()); return m ? "https://" + m[2] + (m[3] || "") : null; };
const shortArea = (a) => (a || "").replace(/\s*\(.*\)\s*$/, "");
const tierClass = (t) => "tier tier-" + (t || "x");
const ROLE_KINDS = ["Owner / physician", "Administrator", "Materials manager", "Medical director", "Physician", "Finance", "Other"];
const OUTCOMES = ["Reached decision maker", "Spoke with staff", "Left voicemail", "No answer", "Meeting booked", "Asked to call back", "Not interested", "Wrong number"];

let version = 0;
S.subscribe(() => version++);
function useStore() { const [, set] = useState(0); useEffect(() => S.subscribe(() => set((n) => n + 1)), []); return version; }
function useRoute() {
  const [h, set] = useState(location.hash.slice(1) || "accounts");
  useEffect(() => { const f = () => { set(location.hash.slice(1) || "accounts"); window.scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return h;
}

/* ---------------------------------------------------------------- shell */
function App() {
  useStore();
  const route = useRoute();
  const [welcome, setWelcome] = useState(welcomeWanted);
  const [toast, setToast] = useState(null);
  useEffect(() => { let t; return S.onSave((r) => { clearTimeout(t); setToast(r); t = setTimeout(() => setToast(null), r.ok ? 1800 : 7000); }); }, []);
  useEffect(() => { const out = () => setWelcome(true); addEventListener("sa-logout", out); return () => removeEventListener("sa-logout", out); }, []);
  if (welcome) return html`<${Welcome} done=${() => { setWelcome(false); if (!location.hash || location.hash === "#") location.hash = "dashboard"; }} />`;
  const [view, arg] = route.split("/");
  const pend = S.pendingImport();
  const nav0 = [["dashboard", "Dashboard"], ["accounts", "Accounts"], ["pipeline", "Pipeline"], ["chains", "Chains"], ["map", "Map"], ["admin", "Admin"], ["data", "Data & import"]];
  const nav = nav0.filter(([k]) => k !== "admin" || S.can("manage_users"));
  let body;
  if (view === "account") body = html`<${AccountPage} id=${arg} key=${arg} />`;
  else if (view === "accounts") body = html`<${Accounts} />`;
  else if (view === "data") body = html`<${DataPage} />`;
  else if (view === "pipeline") body = html`<${Pipeline} />`;
  else if (view === "dashboard") body = html`<${Dashboard} />`;
  else if (view === "map") body = html`<${MapView} key=${S.me().id} />`;
  else if (view === "chains") body = html`<${ChainsPage} id=${arg} />`;
  else if (view === "admin" && !S.can("manage_users")) body = html`<section class="later"><h1>Admin</h1><p>Admin pages are for admins. You're in ${S.me().rep_view ? "the Rep view" : "a login without admin rights"}.</p><p><a href="#dashboard">Back to the dashboard</a></p></section>`;
  else if (view === "admin") body = html`<${AdminPage} tab=${arg} />`;
  else body = html`<${Later} view=${view} />`;
  const mode = S.mode(), st = S.sharedStatus();
  return html`
    <header class="top">
      <div class="top-in">
        <a class="brand" href="#dashboard" aria-label="Surgical Advantage CRM, dashboard"><img src="assets/logo.png" alt="Surgical Advantage" width="115" height="52" /><span>CRM</span></a>
        <${HeaderSearch} />
        <nav>${nav.map(([k, n]) => html`<a href=${"#" + k} class=${view === k || (k === "accounts" && view === "account") ? "on" : ""}>${n}${k === "dashboard" && S.inbox(S.me().id).some((m) => !m.read_at) ? html` <span class="dot-new" title="New messages">${S.inbox(S.me().id).filter((m) => !m.read_at).length}</span>` : ""}</a>`)}</nav>
        <span class=${"sync " + (mode === "shared" ? st : "local")} title=${mode === "shared" ? "Saved in the page's shared store: everyone on the team sees the same data" : "Saved in this browser only"}>
          ${mode === "shared" ? (st === "live" ? "Shared · live" : st === "error" ? "Shared · offline" : "Shared · connecting") : "This browser only"}</span>
        <label class="who"><span class="wl">Viewing as</span>
          <select id="who" onChange=${(e) => S.setUser(e.target.value)}>
            ${S.users().filter((u) => u.active).map((u) => html`<option value=${u.id} selected=${S.viewKey() === u.id}>${u.name} · ${u.role}</option>`)}
            <option value=${S.me().id + ":rep"} selected=${!!S.me().rep_view}>Rep view</option>
          </select>
        </label>
        <button class="btn logout" type="button" onClick=${logOut}>Log out</button>
      </div>
    </header>
    ${S.sharedError() && html`<div class="banner warn"><div class="wrap">${S.sharedError()} <button class="link" onClick=${() => S.clearError()}>Dismiss</button></div></div>`}
    ${!S.ready() && html`<div class="banner"><div class="wrap">Loading the team's shared data…</div></div>`}
    ${pend && S.ready() && view !== "data" && html`<div class="banner"><div class="wrap">${pend.first ? html`Research data hasn't been imported yet (${S.R().counts.sites - (S.R().counts.extra_sites || 0)} facilities).` : html`New research data: ${pend.added.length} new facilities, ${pend.changed.length} changed${pend.gone.length ? ", " + pend.gone.length + " no longer listed" : ""}.`} <a href="#data">Review and import</a></div></div>`}
    ${!S.storageOk() && mode === "local" && html`<div class="banner warn"><div class="wrap">This browser is blocking storage, so changes will be lost when the page closes.</div></div>`}
    <main class=${"wrap" + (view === "pipeline" || view === "map" ? " wide" : "")}>${body}</main>
    ${toast && html`<div class=${"savetoast" + (toast.ok ? "" : " bad")} role="status" aria-live="polite">${toast.ok ? (S.mode() === "shared" ? "Saved" : "Saved in this browser") : toast.msg}</div>`}
    <footer class="wrap foot">Prototype. Nothing is ever sent from this tool: calls, visits and emails are logged by hand. Research data is read-only and every facility shows its sources.</footer>`;
}

/* ---------------------------------------------------------------- welcome / load screen ("Light aurora", day sky)
   The logo is the way in. .wslot under it is reserved for a real sign-in form if the CRM later gets its own login. */
const WELCOME_KEY = "sa_crm_welcomed";
function logOut() {                                              // back to the logo screen; a real sign-out would go here too
  try { sessionStorage.removeItem(WELCOME_KEY); } catch (e) {}
  history.replaceState(null, "", location.pathname + location.search);
  window.dispatchEvent(new Event("sa-logout"));
}
function welcomeWanted() {
  if (/^#?account\//.test(location.hash)) return false;          // a deep link to an account goes straight there
  try { return !sessionStorage.getItem(WELCOME_KEY); } catch (e) { return true; }
}
function Welcome({ done }) {
  useStore();
  const ref = window.htmPreact.useRef(null);
  const me = S.me();
  const close = () => { try { sessionStorage.setItem(WELCOME_KEY, "1"); } catch (e) {} done(); };
  useEffect(() => {
    const k = (e) => { if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); close(); } };
    addEventListener("keydown", k);
    // no auto-focus: Enter and Escape already work anywhere on this screen
    // the sky: slow aurora bands on a canvas (adapted from coordination/brand/aurora-welcome-preview.html)
    const c = ref.current && ref.current.querySelector("canvas"); if (!c) return () => removeEventListener("keydown", k);
    const x = c.getContext("2d");
    const k2 = { top: "#dcecfa", bot: "#f4f9fe", bands: [[106, 170, 217], [53, 112, 168], [120, 200, 230]], alpha: 0.55 };
    let w = 0, h = 0, raf = 0, live = true;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fit = () => { const r = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1 : 1.5); w = c.clientWidth; h = c.clientHeight; c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0); draw(performance.now()); };
    function draw(t) {
      if (!w) return;
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, k2.top); g.addColorStop(1, k2.bot); x.fillStyle = g; x.fillRect(0, 0, w, h);
      k2.bands.forEach((col, b) => {
        const base = h * (0.22 + b * 0.1), amp = h * 0.07, step = w < 700 ? 8 : 6;
        for (let i = 0; i <= w; i += step) {
          const p = i / w, y = base + Math.sin(p * 5 + t * 0.00035 * (b + 1) + b * 2) * amp + Math.sin(p * 11 - t * 0.0005 + b) * amp * 0.35;
          const len = h * (0.28 + 0.12 * Math.sin(p * 7 + t * 0.0004 + b * 3));
          const a = k2.alpha * (0.35 + 0.65 * Math.sin(p * 3.1 + t * 0.0003 + b) ** 2) * (0.6 + 0.4 * Math.sin(p * 17 + t * 0.001));
          const gr = x.createLinearGradient(0, y - len * 0.15, 0, y + len);
          gr.addColorStop(0, "rgba(" + col + ",0)"); gr.addColorStop(0.2, "rgba(" + col + "," + a + ")"); gr.addColorStop(1, "rgba(" + col + ",0)");
          x.fillStyle = gr; x.fillRect(i, y - len * 0.15, Math.min(step, w - i), len * 1.15);
        }
      });
    }
    const loop = (t) => { if (!live) return; draw(t); if (!still && !document.hidden) raf = requestAnimationFrame(loop); };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && !still) raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(fit); ro.observe(c); fit();
    if (!still) raf = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", vis);
    return () => { live = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", vis); removeEventListener("keydown", k); };
  }, []);
  return html`<div class="welcome" ref=${ref} role="dialog" aria-modal="true" aria-label="Surgical Advantage CRM" onClick=${(e) => { if (!e.target.closest(".wslot")) close(); }}>
    <canvas aria-hidden="true"></canvas>
    <main class="wstage">
      <button class="wbtn wlogo" type="button" aria-label="Enter the Surgical Advantage CRM"><img src="assets/logo.png" alt="Surgical Advantage" /></button>
      <p class="whello">Welcome back, ${me.name.split(" ")[0]}${me.rep_view ? " (Rep view)" : ""}</p>
      <p class="whint"><span class="hover-only">Click</span><span class="touch-only">Tap</span> the logo to enter</p>
      <div class="wslot"></div>
    </main>
  </div>`;
}

function HeaderSearch() {
  const [q, setQ] = useState("");
  return html`<div class="hsearch"><${SearchBox} id="hq" compact=${true} value=${q} onInput=${setQ}
    onPick=${(r) => { setQ(""); location.hash = "account/" + r.id; }}
    onEnter=${(t) => { if (!t.trim()) return; window.dispatchEvent(new CustomEvent("sa-search", { detail: t })); location.hash = "accounts"; }} /></div>`;
}

function Appearance() {
  useStore();
  const me = S.me();
  const people = S.users().filter((u) => u.active);
  const [who, setWho] = useState(me.id);
  const person = people.find((u) => u.id === who) || me;
  const t = S.theme(person.id);
  const mine = person.id === me.id;
  const Sw = ({ k, label }) => html`<label class=${"swatch sw-" + k + (t === k ? " on" : "")}>
    <input type="radio" name="theme" checked=${t === k} onChange=${() => S.setTheme(person.id, k)} />
    <span class="sw-pic" aria-hidden="true"><i></i><i></i><i></i></span><span>${label}</span></label>`;
  return html`<section class="panel appear"><h2>Appearance</h2>
    <p class="sub small">Light sky glass is everyone's default. Each person can switch to navy glass for themselves; it's saved with their user, so it follows them to any device.</p>
    <div class="row"><label class="fl"><span>Setting for</span><select id="theme-who" onChange=${(e) => setWho(e.target.value)}>
      ${people.map((u) => html`<option value=${u.id} selected=${u.id === person.id}>${u.name}${u.id === me.id ? " (you)" : ""}</option>`)}</select></label></div>
    <div class="swatches"><${Sw} k="light" label="Light sky glass" /><${Sw} k="navy" label="Navy glass (dark)" /></div>
    <p class="small">${mine ? html`This is your own setting, so it applies right away.`
      : html`Applies when viewing as <b>${person.name}</b>. You're viewing as ${me.name}, so your screen doesn't change.
        <button class="link" onClick=${() => S.setUser(person.id)}>View as ${person.name} now</button>`}</p>
  </section>`;
}

function Later({ view }) {
  const what = { dashboard: "Step 5: pipeline by stage, per rep, stalled, tasks due.", pipeline: "Step 4: the stage board." }[view];
  return html`<section class="later"><h1>${view ? view[0].toUpperCase() + view.slice(1) : "Not found"}</h1><p>Coming in ${what || "a later step."}</p><p><a href="#accounts">Back to accounts</a></p></section>
`;
}

/* ---------------------------------------------------------------- spelling-tolerant search box with suggestions */
function SearchBox({ id, value, onInput, onPick, onEnter, placeholder, compact }) {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const ref = window.htmPreact.useRef(null);
  const q = value || "";
  const res = useMemo(() => (q.trim().length >= 2 ? SA.search.query(q, 6) : []), [q]);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const pick = (r) => { setOpen(false); onPick && onPick(r); };
  const key = (e) => {
    if (e.key === "ArrowDown" && res.length) { e.preventDefault(); setOpen(true); setSel((sel + 1) % res.length); }
    else if (e.key === "ArrowUp" && res.length) { e.preventDefault(); setSel((sel - 1 + res.length) % res.length); }
    else if (e.key === "Enter") { e.preventDefault(); if (open && res[sel] && onPick) pick(res[sel]); else { setOpen(false); onEnter && onEnter(q); } }
    else if (e.key === "Escape") setOpen(false);
  };
  const fz = res.length && res[0].fuzzy;
  const where = (r) => [r.town && r.town + (r.state ? ", " + r.state : ""), r.kind === "corporate" ? "chain" : "", "tier " + r.tier, (S.accountView(r.id) || {}).priority].filter(Boolean).join(" · ");
  return html`<div class=${"sbox" + (compact ? " compact" : "")} ref=${ref}>
    <input id=${id} type="search" autocomplete="off" role="combobox" aria-expanded=${open && res.length > 0} aria-controls=${id + "-list"} aria-label="Search accounts"
      placeholder=${placeholder || "Search name, doctor, town, phone…"} value=${q}
      onInput=${(e) => { onInput(e.target.value); setOpen(true); setSel(0); }} onFocus=${() => setOpen(true)} onKeyDown=${key} />
    ${open && q.trim().length >= 2 && html`<div class="sugg" id=${id + "-list"} role="listbox">
      ${!res.length ? html`<p class="dym">No match for “${q}”.</p>` : fz ? html`<p class="dym">Did you mean</p>` : ""}
      ${res.map((r, i) => html`<button type="button" role="option" aria-selected=${i === sel} class=${i === sel ? "on" : ""} onPointerEnter=${() => setSel(i)} onClick=${() => pick(r)}>
        <span>${r.name}</span><small>${where(r)}</small></button>`)}
    </div>`}
  </div>`;
}

/* ---------------------------------------------------------------- multi-select filters (empty = all) */
const MULTI = ["state", "area", "tier", "category", "chain", "stage", "owner", "priority"];
const asArr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
function migrate(f, keys) { keys.forEach((k) => (f[k] = asArr(f[k]))); return f; }   // older saved filters were single values
const anyOf = (sel, v) => !sel.length || sel.includes(v);
const ownerOk = (sel, a, meId) => !sel.length || sel.some((o) => (o === "@me" ? a.owner_id === meId : o === "@none" ? !a.owner_id : a.owner_id === o));
function MultiSel({ id, label, opts, value, onChange, all = "All" }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = window.htmPreact.useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  const list = opts.map((o) => (Array.isArray(o) ? o : [o, o]));
  const lab = Object.fromEntries(list);
  const sel = asArr(value);
  const summary = !sel.length ? all : sel.length <= 2 ? sel.map((v) => lab[v] || v).join(", ") : sel.length + " selected";
  const shown = q ? list.filter(([, l]) => l.toLowerCase().includes(q.toLowerCase())) : list;
  const toggle = (v) => onChange(sel.includes(v) ? sel.filter((x) => x !== v) : sel.concat([v]));
  return html`<div class="fl ms" ref=${ref}><span>${label}</span>
    <button type="button" id=${id} class=${"ms-btn" + (sel.length ? " on" : "")} aria-haspopup="listbox" aria-expanded=${open} onClick=${() => setOpen(!open)}>${summary}<i aria-hidden="true">▾</i></button>
    ${open && html`<div class="ms-pop" role="listbox" aria-multiselectable="true">
      ${list.length > 12 && html`<input type="search" class="ms-q" placeholder="Find…" value=${q} onInput=${(e) => setQ(e.target.value)} />`}
      <div class="ms-list">${shown.map(([v, l]) => html`<label class="ms-opt"><input type="checkbox" checked=${sel.includes(v)} onChange=${() => toggle(v)} /><span>${l}</span></label>`)}</div>
      <div class="ms-foot"><button type="button" class="link" disabled=${!sel.length} onClick=${() => onChange([])}>Clear</button><button type="button" class="link" onClick=${() => setOpen(false)}>Done</button></div>
    </div>`}
  </div>`;
}

/* ---------------------------------------------------------------- accounts table */
const FILTER_KEY = "sa_crm_filters";
const blankFilters = { q: "", state: [], area: [], tier: [], category: [], chain: [], stage: [], owner: [], priority: [], flag: "", kind: "workable", sort: "tier" };
function loadFilters() { let f; try { f = JSON.parse(localStorage.getItem(FILTER_KEY) || "{}"); } catch (e) { f = {}; } return migrate(Object.assign({}, blankFilters, f), MULTI); }
const VIEWS = [
  { name: "Workable accounts", f: { kind: "workable" } },
  { name: "My accounts", f: { kind: "workable", owner: ["@me"] } },
  { name: "Tier A", f: { kind: "workable", tier: ["A"] } },
  { name: "Next step due", f: { kind: "workable", flag: "@due" } },
  { name: "Stalled", f: { kind: "workable", flag: "@stalled" } },
  { name: "Unowned P1", f: { kind: "workable", priority: ["P1"], owner: ["@none"] } },
  { name: "Corporate pitches", f: { kind: "corporate" } },
  { name: "Everything", f: { kind: "" } },
];

function Accounts() {
  const v = useStore();
  const [f, setF] = useState(loadFilters);
  const [limit, setLimit] = useState(100);
  const [sel, setSel] = useState(new Set());
  const [showF, setShowF] = useState(() => innerWidth > 700);
  const [adding, setAdding] = useState(false);
  const upd = (patch) => { const n = Object.assign({}, f, patch); setF(n); setLimit(100); try { localStorage.setItem(FILTER_KEY, JSON.stringify(n)); } catch (e) {} };
  const R = S.R();
  const all = useMemo(() => R.accounts.map((a) => S.accountView(a.id)), [v]);
  const areas = useMemo(() => [...new Set(R.sites.filter((s) => s.area && anyOf(f.state, s.state)).map((s) => s.area))].sort(), [f.state.join()]);
  const chains = useMemo(() => R.chains.filter((c) => c.site_ids.length > 1).map((c) => c.name).sort(), []);
  const cats = useMemo(() => [...new Set(R.accounts.map((a) => a.category))].sort(), []);
  const meId = S.me().id;
  const q = f.q.trim();
  const qIds = useMemo(() => (q ? new Set(SA.search.query(q).map((r) => r.id)) : null), [q, v]);
  useEffect(() => { const h = (e) => upd({ q: e.detail }); addEventListener("sa-search", h); return () => removeEventListener("sa-search", h); });
  let rows = all.filter((a) => {
    if (f.kind === "workable" && (a.kind === "corporate" || a.pitch_via_chain || a.parent_account_id)) return false;
    if (f.kind === "corporate" && a.kind !== "corporate") return false;
    if (f.kind === "chainsites" && !a.pitch_via_chain) return false;
    if (f.state.length && !f.state.some((x) => a.states.includes(x))) return false;
    if (f.area.length && !f.area.some((x) => a.areas.includes(x))) return false;
    if (!anyOf(f.tier, a.tier) || !anyOf(f.category, a.category) || !anyOf(f.stage, a.stage) || !anyOf(f.priority, a.priority)) return false;
    if (f.chain.length && !(a.chain && f.chain.includes(a.chain.name))) return false;
    if (!ownerOk(f.owner, a, meId)) return false;
    if (f.flag === "@due" && !a.next_due) return false;
    if (f.flag === "@stalled" && !a.stalled) return false;
    if (f.flag === "@clean" && a.issues.length) return false;
    if (f.flag === "@multistate" && !a.multi_state) return false;
    if (f.flag === "@mentions" && !a.mentions.length) return false;
    if (f.flag === "@multisite" && a.all_sites.length < 2) return false;
    if (f.flag === "@referral" && !a.referral_source) return false;
    if (f.flag === "@medicare" && !a.medicare_total) return false;
    if (f.flag && f.flag[0] !== "@" && !a.flags.has(f.flag)) return false;
    if (qIds && !qIds.has(a.id) && !(a.parent_account_id && qIds.has(a.parent_account_id))) return false;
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
    activity: (a, b) => (b.last_activity || "").localeCompare(a.last_activity || ""),
    issues: (a, b) => b.issues.length - a.issues.length,
    medicare: (a, b) => (b.medicare_total || 0) - (a.medicare_total || 0) || a.name.localeCompare(b.name),
  };
  rows.sort(sorters[f.sort] || sorters.tier);
  const nActive = MULTI.filter((k) => f[k].length).length + (f.flag ? 1 : 0);
  const tierCount = { A: 0, B: 0, C: 0 }; rows.forEach((a) => (tierCount[a.tier] = (tierCount[a.tier] || 0) + 1));
  const users = S.users().filter((u) => u.active);
  const bulk = (patch) => { sel.forEach((id) => { const a = S.accountView(id); if (S.canEditAccount(a)) S.setAccount(id, patch); }); setSel(new Set()); };
  const toggle = (id) => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); setSel(n); };
  const activeView = VIEWS.find((vw) => Object.entries(Object.assign({}, blankFilters, vw.f)).every(([k, val]) => k === "sort" || k === "q" || JSON.stringify(f[k]) === JSON.stringify(val)));
  const Ms = (k, label, opts, all) => html`<${MultiSel} id=${"f-" + k} label=${label} opts=${opts} all=${all} value=${f[k]}
    onChange=${(v) => upd(k === "state" ? { state: v, area: f.area.filter((ar) => S.R().sites.some((s) => s.area === ar && anyOf(v, s.state))) } : { [k]: v })} />`;
  const Sel = ({ k, label, opts, all: allLabel }) => html`<label class="fl"><span>${label}</span><select id=${"f-" + k} onChange=${(e) => upd({ [k]: e.target.value, ...(k === "state" ? { area: "" } : {}) })}><option value="">${allLabel || "All"}</option>${opts.map((o) => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return html`<option value=${val} selected=${f[k] === val}>${lab}</option>`; })}</select></label>`;
  return html`
    <div class="page-head">
      <div><h1>Accounts</h1><p class="sub">${rows.length.toLocaleString()} of ${all.length.toLocaleString()} · ${["A", "B", "C"].filter((t) => tierCount[t]).map((t) => t + " " + tierCount[t]).join(" · ")}</p></div>
      <div class="views">${VIEWS.map((vw) => html`<button class=${"chip" + (activeView === vw ? " on" : "")} onClick=${() => upd(Object.assign({}, blankFilters, vw.f, { q: f.q, sort: f.sort }))}>${vw.name}</button>`)}</div>
    </div>
    <div class="fbar"><div class="fl grow"><span>Search</span><${SearchBox} id="f-q" value=${f.q} onInput=${(v) => upd({ q: v })} onPick=${(r) => { location.hash = "account/" + r.id; }} placeholder="Name, doctor, town, address, chain, phone, ID…" /></div>
      ${S.can("add_accounts") && html`<button class="btn primary" type="button" onClick=${() => setAdding(true)}>+ Add account</button>`}
      <button class=${"btn" + (showF ? " on" : "")} onClick=${() => setShowF(!showF)}>Filters${nActive ? " (" + nActive + ")" : ""}</button>
      ${nActive > 0 && html`<button class="link" onClick=${() => upd(Object.assign({}, blankFilters, { q: f.q }))}>Clear filters</button>`}</div>
    ${showF && html`<div class="filters">
      ${Ms("state", "State", ["NY", "NJ", "PA", "CT", "FL"])}
      ${Ms("area", "Area", areas.map((a) => [a, shortArea(a)]))}
      ${Ms("tier", "Tier", [["A", "A · independent vascular"], ["B", "B · independent ASC"], ["C", "C · chain / hospital"]])}
      ${Ms("category", "Type", cats)}
      ${Ms("chain", "Chain", chains)}
      ${Ms("stage", "Stage", SA.STAGES.map((s) => [s.key, s.n + ". " + s.name]).concat(SA.CLOSED.map((s) => [s.key, s.name])))}
      ${Ms("owner", "Owner", [["@me", "Me"], ["@none", "Unowned"]].concat(users.map((u) => [u.id, u.name])), "Anyone")}
      ${Ms("priority", "Priority", SA.PRIORITIES, "Any")}
      <${Sel} k="flag" label="Flags" opts=${[["@due", "Next step due"], ["@stalled", "Stalled"], ["@referral", "Referral source"], ["@medicare", "Has Medicare office volume"], ["@multisite", "Several sites"], ["@multistate", "Sites in several states"], ["@mentions", "Mentions another state"], ["@clean", "No open flags"]].concat(Object.entries(SA.ISSUE_KINDS).map(([k, x]) => [k, x.name]))} all="Any" />
      <${Sel} k="kind" label="Show" opts=${[["workable", "Workable accounts"], ["corporate", "Corporate (chain) accounts"], ["chainsites", "Chain-owned sites"]]} all="Everything" />
      <${Sel} k="sort" label="Sort" opts=${[["tier", "Tier, priority"], ["name", "Name"], ["area", "State, area"], ["stage", "Furthest stage"], ["days", "Days in stage"], ["next", "Next step date"], ["activity", "Latest activity"], ["medicare", "Medicare office volume"], ["issues", "Most flags"]]} all="Tier, priority" />
    </div>`}
    ${sel.size > 0 && html`<div class="bulk"><b>${sel.size} selected</b>
      ${S.can("assign_owner") && html`<select id="bulk-owner" onChange=${(e) => e.target.value && bulk({ owner_id: e.target.value === "-" ? "" : e.target.value })}><option value="">Assign owner…</option><option value="-">Unselected</option>${users.map((u) => html`<option value=${u.id}>${u.name}</option>`)}</select>`}
      <select id="bulk-pri" onChange=${(e) => e.target.value && bulk({ priority: e.target.value })}><option value="">Set priority…</option>${SA.PRIORITIES.map((p) => html`<option value=${p}>${p}</option>`)}</select>
      <button class="link" onClick=${() => setSel(new Set())}>Clear selection</button></div>`}
    <div class="scroll table-wrap">
      <table class="acc">
        <thead><tr><th class="cb"></th><th>Account</th><th>Tier</th><th>Area</th><th>Stage</th><th>Owner</th><th>Pri</th><th>Next step</th><th>Flags</th></tr></thead>
        <tbody>${rows.slice(0, limit).map((a) => html`<${Row} a=${a} sel=${sel.has(a.id)} toggle=${toggle} />`)}</tbody>
      </table>
    </div>
    ${rows.length > limit && html`<p class="more"><button class="btn" onClick=${() => setLimit(limit + 200)}>Show ${Math.min(200, rows.length - limit)} more</button> <span class="sub">${limit} of ${rows.length} shown</span></p>`}
    ${!rows.length && html`<p class="empty">No accounts match these filters. <button class="link" onClick=${() => upd(Object.assign({}, blankFilters))}>Clear filters</button></p>`}
    ${adding && html`<${AddAccount} close=${() => setAdding(false)} />`}`;
}

function StagePill({ a }) {
  if (!a.stage) return html`<span class="sub">—</span>`;
  const via = !a.opp && a.parent_opp;
  return html`<span class=${"stage st-" + a.stage + (a.stalled ? " stalled" : "")} title=${via ? "Pitched through the " + a.via + " account" : ""}>
    ${SA.stageName(a.stage, a.new_build)}${a.days_in_stage != null ? html` <small>${a.days_in_stage}d</small>` : ""}${via ? html` <small>via ${a.via}</small>` : ""}</span>`;
}

function Row({ a, sel, toggle }) {
  const s = a.site;
  return html`<tr class=${a.next_due ? "due" : ""}>
    <td class="cb"><input type="checkbox" aria-label="Select" checked=${sel} onChange=${() => toggle(a.id)} /></td>
    <td class="name"><a href=${"#account/" + a.id}>${a.name}</a>
      <div class="meta">${a.kind === "corporate" ? html`${a.site_ids.length} sites · ${(a.chain.states || []).join(", ")}` : html`${a.category}${s.city ? " · " + s.city : ""}${a.chain ? html` · <span class="chainref">${a.chain.name}</span>` : ""}`}
        ${a.manual ? html` · <span class="flag light" title="Added by hand in the CRM; its source is on the account page">Added in CRM</span>` : ""}${a.new_build ? html` · <b class="nb">New build</b>` : ""}${a.referral_source ? html` · <span class="flag light" title="Does the procedures but probably doesn't buy the devices">Referral source</span>` : ""}${a.medicare_total ? html` · <span title="Medicare 2024 office services">Mcare ${a.medicare_total.toLocaleString()}</span>` : ""}${a.kind !== "corporate" && a.all_sites.length > 1 ? html` · ${a.all_sites.length} sites` : ""}${a.multi_state && a.kind !== "corporate" ? html` · <b>${a.states.join("/")}</b>` : ""}</div></td>
    <td><span class=${tierClass(a.tier)}>${a.tier}</span></td>
    <td class="nowrap">${a.kind === "corporate" ? html`<span class="sub">${a.states.join(", ")} · ${a.chain.areas.length} areas</span>` : html`${[a.state, shortArea(a.area)].filter(Boolean).join(" · ")}`}</td>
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

/* ================================================================ map (self-drawn: claude.ai blocks map tiles) */
const MAP_KEY = "sa_crm_map";
const MAP_BLANK = { region: "ny", owner: [], tier: [], category: [], stage: [], chainSites: false, colorBy: "stage" };
const REGIONS = { ny: { name: "New York", states: ["NY"], rot: 75.5 }, nj: { name: "New Jersey", states: ["NJ"], rot: 74.6 }, pa: { name: "Pennsylvania", states: ["PA"], rot: 77.6 },
  ct: { name: "Connecticut", states: ["CT"], rot: 72.7 }, fl: { name: "Florida", states: ["FL"], rot: 83 }, all: { name: "All five states", states: ["NY", "NJ", "PA", "CT", "FL"], rot: 77 } };
const regionOf = (st) => ({ NY: "ny", NJ: "nj", PA: "pa", CT: "ct", FL: "fl" }[st] || "all");
const STAGE_GROUP = (a) => !a.stage || a.stage === "targeted" ? "targeted" : a.stage === "lost" || a.stage === "not_now" ? "closed" : CLIENT_STAGES.has(a.stage) ? "member" : "working";
const COLORS = {
  stage: [["targeted", "Targeted", "#8fb9df"], ["working", "Being worked", "#3570A8"], ["member", "Member", "#2a7148"], ["closed", "Lost / Not now", "#9aa5b1"]],
  tier: [["A", "Research tier A", "#1E4A78"], ["B", "Research tier B", "#6AAAD9"], ["C", "Research tier C", "#9aa5b1"]],
};
let ZIPS = null;
async function loadZips() {
  if (ZIPS) return ZIPS;
  if (!window.SA_ZIPS) await new Promise((ok) => { const sc = document.createElement("script"); sc.src = "data/zips.js"; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
  return (ZIPS = window.SA_ZIPS || null);
}
let STATES_CACHE = null;
async function loadStates() {
  if (STATES_CACHE) return STATES_CACHE;
  if (window.SA_STATES) return (STATES_CACHE = window.SA_STATES);
  try { const r = await fetch("data/states.json"); if (r.ok) return (STATES_CACHE = await r.json()); } catch (e) {}
  await new Promise((ok) => { const sc = document.createElement("script"); sc.src = "data/states.js"; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
  return (STATES_CACHE = window.SA_STATES || null);
}
function MapView() {
  const v = useStore();
  const mapKey = MAP_KEY + ":" + S.me().id;           // each person keeps their own last view and filters
  const [f, setF] = useState(() => { let x; try { x = JSON.parse(localStorage.getItem(mapKey) || localStorage.getItem(MAP_KEY) || "{}"); } catch (e) { x = {}; } return migrate(Object.assign({}, MAP_BLANK, x, REGIONS[x.region] ? {} : { region: "ny" }), ["owner", "tier", "category", "stage"]); });
  const upd = (patch) => { const n = Object.assign({}, f, patch); setF(n); try { localStorage.setItem(mapKey, JSON.stringify(n)); } catch (e) {} };
  const [geo, setGeo] = useState(STATES_CACHE);
  const [size, setSize] = useState({ w: 800, h: 560 });
  const [tf, setTf] = useState({ k: 1, x: 0, y: 0 });
  const [pick, setPick] = useState(null);
  const box = window.htmPreact.useRef(null), drag = window.htmPreact.useRef(null);
  const meId = S.me().id;
  const users = S.users().filter((u) => u.active);
  useEffect(() => { if (!geo) loadStates().then(setGeo); }, []);
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(() => { const r = box.current.getBoundingClientRect(); setSize({ w: Math.max(280, r.width), h: Math.max(320, Math.min(r.width * 0.72, innerHeight - 220)) }); });
    ro.observe(box.current); return () => ro.disconnect();
  }, []);
  useEffect(() => { setTf({ k: 1, x: 0, y: 0 }); setPick(null); }, [f.region]);
  // ZIP search: nearest sites to a ZIP code's centre (any state, same filters as the map)
  const [zq, setZq] = useState("");
  const [zhit, setZhit] = useState(null);
  const [zmsg, setZmsg] = useState("");
  const findZip = async (e) => {
    e && e.preventDefault();
    const z = zq.trim().slice(0, 5);
    if (!/^\d{5}$/.test(z)) return setZmsg("Type a 5-digit ZIP code.");
    setZmsg("Looking up…");
    const t = await loadZips();
    if (!t) return setZmsg("The ZIP list didn't load.");
    const r = t[z];
    if (!r) { setZhit(null); return setZmsg("ZIP " + z + " isn't in the list (it covers NY, NJ, PA, CT, FL and their neighbours)."); }
    setZmsg(""); setPick(null);
    const hit = { zip: z, lat: r[0], lng: r[1], city: r[2], state: r[3] };
    const reg = regionOf(hit.state);
    if (reg !== f.region) upd({ region: reg });
    setZhit(hit);
  };
  const region = REGIONS[f.region] || REGIONS.ny;
  const d3 = window.d3;
  const proj = useMemo(() => {
    if (!geo || !d3) return null;
    const feats = { type: "FeatureCollection", features: geo.features.filter((x) => region.states.includes(x.id)) };
    return d3.geoConicEqualArea().parallels([29.5, 45.5]).rotate([region.rot, 0]).fitExtent([[16, 16], [size.w - 16, size.h - 16]], feats);
  }, [geo, f.region, size.w, size.h]);
  const path = proj && d3.geoPath(proj);
  const accts = useMemo(() => S.R().accounts.map((a) => S.accountView(a.id)), [v]);
  const pts = useMemo(() => {
    if (!proj) return [];
    const seen = {}, out = [];
    accts.forEach((a) => {
      if (a.kind === "corporate" || a.parent_account_id) return;
      if (a.pitch_via_chain && !f.chainSites) return;
      if (!ownerOk(f.owner, a, meId) || !anyOf(f.tier, a.tier) || !anyOf(f.category, a.category) || !anyOf(f.stage, a.stage)) return;
      a.all_sites.forEach((st) => {
        if (st.lat == null || !region.states.includes(st.state)) return;
        const p = proj([st.lng, st.lat]); if (!p) return;
        const key = st.lat.toFixed(3) + "," + st.lng.toFixed(3), n = (seen[key] = (seen[key] || 0) + 1) - 1;
        const ang = n * 2.399, rad = n ? 3 + 2.2 * Math.sqrt(n) : 0;         // spread sites that share a ZIP centre
        out.push({ a, st, x: p[0] + Math.cos(ang) * rad, y: p[1] + Math.sin(ang) * rad });
      });
    });
    return out;
  }, [proj, accts, JSON.stringify(f), meId]);
  const nearZip = useMemo(() => {
    if (!zhit) return [];
    const best = {};
    accts.forEach((a) => {
      if (a.kind === "corporate" || a.parent_account_id) return;
      if (a.pitch_via_chain && !f.chainSites) return;
      if (!ownerOk(f.owner, a, meId) || !anyOf(f.tier, a.tier) || !anyOf(f.category, a.category) || !anyOf(f.stage, a.stage)) return;
      a.all_sites.forEach((st) => { if (st.lat == null) return; const d = miles(zhit, st); if (!best[a.id] || d < best[a.id].d) best[a.id] = { a, st, d }; });
    });
    return Object.values(best).sort((x, y) => x.d - y.d).slice(0, 15);
  }, [zhit, accts, JSON.stringify(f), meId]);
  const zpt = zhit && proj && proj([zhit.lng, zhit.lat]);
  useEffect(() => {                                     // centre and zoom on the ZIP once its region is drawn
    if (!zhit || !proj || f.region !== regionOf(zhit.state)) return;
    const q = proj([zhit.lng, zhit.lat]); if (!q) return;
    const k = 5; setTf({ k, x: size.w / 2 - q[0] * k, y: size.h / 2 - q[1] * k });
  }, [zhit, proj]);
  const pickNear = (x) => { const p = pts.find((q) => q.st.id === x.st.id); setPick(p || { a: x.a, st: x.st }); };
  const pal = COLORS[f.colorBy] || COLORS.stage;
  const colorOf = (a) => { const key = f.colorBy === "tier" ? a.tier : STAGE_GROUP(a); return (pal.find((c) => c[0] === key) || pal[0])[2]; };
  const counts = {}; pts.forEach((p) => { const k = f.colorBy === "tier" ? p.a.tier : STAGE_GROUP(p.a); counts[k] = (counts[k] || 0) + 1; });
  // zoom & pan
  const zoomAt = (factor, cx, cy) => setTf((t) => { const k = Math.max(1, Math.min(24, t.k * factor)); if (k === 1) return { k: 1, x: 0, y: 0 }; cx = cx ?? size.w / 2; cy = cy ?? size.h / 2; return { k, x: cx - (cx - t.x) * (k / t.k), y: cy - (cy - t.y) * (k / t.k) }; });
  const onWheel = (e) => { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top); };
  const pointers = window.htmPreact.useRef(new Map());
  const onDown = (e) => { pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag.current = { x: e.clientX, y: e.clientY, tx: tf.x, ty: tf.y, moved: false, d: null }; e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); };
  const onMove = (e) => {
    if (!drag.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {                                   // pinch
      const [p1, p2] = [...pointers.current.values()]; const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      if (drag.current.d) { const r = e.currentTarget.getBoundingClientRect(); zoomAt(d / drag.current.d, (p1.x + p2.x) / 2 - r.left, (p1.y + p2.y) / 2 - r.top); }
      drag.current.d = d; drag.current.moved = true; return;
    }
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.current.moved = true;
    if (drag.current.moved && tf.k > 1) setTf((t) => ({ k: t.k, x: drag.current.tx + dx, y: drag.current.ty + dy }));
  };
  const onUp = (e) => { pointers.current.delete(e.pointerId); if (!pointers.current.size) setTimeout(() => (drag.current = null), 0); };
  const inView = pts.filter((p) => { const X = p.x * tf.k + tf.x, Y = p.y * tf.k + tf.y; return X >= 0 && X <= size.w && Y >= 0 && Y <= size.h; });
  const listed = [...new Map(inView.map((p) => [p.a.id, p])).values()].sort((x, y) => (y.a.medicare_total || 0) - (x.a.medicare_total || 0) || (x.a.tier + x.a.name).localeCompare(y.a.tier + y.a.name));
  const pa = pick && S.accountView(pick.a.id);
  const addr = pick && (pick.st.address_primary || pick.st.address || "").replace(/\s*\(.*?\)/g, "");
  const r0 = Math.max(2.2, 4.6 / Math.sqrt(tf.k));
  return html`
    <div class="page-head"><div><h1>Map</h1><p class="sub">${pts.length.toLocaleString()} sites on the map · pins sit at each ZIP code's centre, so they are approximate</p></div>
      <div class="seg">${Object.entries(REGIONS).map(([k, r]) => html`<label class=${f.region === k ? "on" : ""}><input type="radio" name="region" checked=${f.region === k} onChange=${() => upd({ region: k })} />${r.name}</label>`)}</div></div>
    <div class="filters mapfilters">
      <form class="zipf" onSubmit=${findZip}><label class="fl"><span>Nearest to ZIP</span><input id="m-zip" inputmode="numeric" maxlength="5" placeholder="e.g. 10021" value=${zq} onInput=${(e) => setZq(e.target.value.replace(/\D/g, ""))} /></label><button class="btn" type="submit">Find</button>${zhit && html`<button class="link" type="button" onClick=${() => { setZhit(null); setZq(""); setTf({ k: 1, x: 0, y: 0 }); }}>Clear</button>`}</form>
      <${MultiSel} id="m-owner" label="Owner" all="Anyone" value=${f.owner} onChange=${(x) => upd({ owner: x })} opts=${[["@me", "Me"], ["@none", "Unowned"]].concat(users.map((u) => [u.id, u.name]))} />
      <${MultiSel} id="m-tier" label="Tier" value=${f.tier} onChange=${(x) => upd({ tier: x })} opts=${[["A", "A · independent vascular"], ["B", "B · independent ASC"], ["C", "C · chain / hospital"]]} />
      <${MultiSel} id="m-type" label="Type" value=${f.category} onChange=${(x) => upd({ category: x })} opts=${[...new Set(S.R().accounts.map((x) => x.category))].sort()} />
      <${MultiSel} id="m-stage" label="Stage" value=${f.stage} onChange=${(x) => upd({ stage: x })} opts=${SA.STAGES.map((st) => [st.key, st.n + ". " + st.name]).concat(SA.CLOSED.map((st) => [st.key, st.name]))} />
      <label class="fl"><span>Colour by</span><select id="m-color" onChange=${(e) => upd({ colorBy: e.target.value })}><option value="stage" selected=${f.colorBy === "stage"}>Stage</option><option value="tier" selected=${f.colorBy === "tier"}>Research tier</option></select></label>
      <label class="fl check"><span>Chain-owned sites</span><input type="checkbox" checked=${f.chainSites} onChange=${(e) => upd({ chainSites: e.target.checked })} /></label>
    </div>
    <div class="mapgrid">
      <section class="panel mapbox">
        <div class="legend">${pal.map(([k, l, c]) => html`<span><i style=${"background:" + c}></i>${l} <b>${counts[k] || 0}</b></span>`)}</div>
        <div class="mapwrap" ref=${box}>
          ${!proj ? html`<p class="sub">${geo === null && !d3 ? "Map library didn't load." : "Loading the map…"}</p>` : html`
          <svg width=${size.w} height=${size.h} viewBox=${"0 0 " + size.w + " " + size.h} role="img" aria-label=${"Map of " + region.name + " with " + pts.length + " sites"}
              onWheel=${onWheel} onPointerDown=${onDown} onPointerMove=${onMove} onPointerUp=${onUp} onPointerCancel=${onUp} class=${tf.k > 1 ? "pan" : ""}>
            <g transform=${"translate(" + tf.x + "," + tf.y + ") scale(" + tf.k + ")"}>
              ${geo.features.map((ft) => html`<path d=${path(ft)} class=${"st" + (ft.properties.ours ? " ours" : "")} style=${"stroke-width:" + 1 / tf.k} />`)}
              ${geo.features.filter((ft) => region.states.includes(ft.id)).map((ft) => { const c = path.centroid(ft); return html`<text x=${c[0]} y=${c[1]} class="stl" style=${"font-size:" + 22 / tf.k + "px"}>${ft.id}</text>`; })}
              ${pts.map((p) => html`<circle cx=${p.x} cy=${p.y} r=${(pick && pick.st.id === p.st.id ? 1.8 : 1) * r0 / Math.sqrt(tf.k)} fill=${colorOf(p.a)}
                  class=${"pin" + (pick && pick.st.id === p.st.id ? " on" : "")} style=${"stroke-width:" + 1.2 / tf.k}
                  onClick=${(e) => { e.stopPropagation(); if (!drag.current || !drag.current.moved) setPick(p); }}><title>${p.a.name} · ${p.st.city || ""}</title></circle>`)}
              ${zpt && html`<g class="zipmark" transform=${"translate(" + zpt[0] + "," + zpt[1] + ") scale(" + 1 / tf.k + ")"}><circle r="9" /><circle r="3" class="c" /><text y="-14">${zhit.zip}</text></g>`}
            </g>
          </svg>
          <div class="zoom"><button type="button" aria-label="Zoom in" onClick=${() => zoomAt(1.6)}>+</button><button type="button" aria-label="Zoom out" onClick=${() => zoomAt(0.625)}>−</button><button type="button" aria-label="Reset zoom" onClick=${() => setTf({ k: 1, x: 0, y: 0 })}>⟲</button></div>`}
        </div>
        ${pa && html`<div class="mpop">
          <button class="mclose" type="button" aria-label="Close" onClick=${() => setPick(null)}>×</button>
          <p class="mt"><a href=${"#account/" + pa.id}>${pa.name}</a> <span class=${tierClass(pa.tier)} title=${SA.TIERS[pa.tier] || ""}>${pa.tier}</span>${pa.referral_source ? html` <span class="flag light">Referral source</span>` : ""}</p>
          <p class="meta">${addr}${pick.st.kind === "extra" ? " (extra site, verify)" : ""}</p>
          <p class="small"><${StagePill} a=${pa} /> · ${pa.owner_id ? userName(pa.owner_id) : "Unowned"} · ${pa.priority}${pa.medicare_total ? " · Medicare " + pa.medicare_total.toLocaleString() : ""}</p>
          ${pa.next_step && html`<p class="small">Next: ${pa.next_step} <span class=${pa.next_due ? "late" : "sub"}>${fmtDate(pa.next_step_date)}</span></p>`}
          <p class="row"><a class="btn primary" href=${"#account/" + pa.id}>Open account</a>${addr && html`<a class="btn" href=${gmaps(addr)} target="_blank" rel="noopener">Google Maps</a><a class="btn" href=${gdir(addr)} target="_blank" rel="noopener">Directions</a>`}</p>
        </div>`}
      </section>
      ${zhit ? html`<section class="panel inview"><h2>Nearest to ${zhit.zip}</h2>
        <p class="sub small">${zhit.city}, ${zhit.state} · straight-line miles from the ZIP's centre, all states, using the filters above.${zmsg ? " " + zmsg : ""}</p>
        ${!nearZip.length ? html`<p class="sub">No sites match the filters.</p>` : html`<ol class="dl">${nearZip.map((x) => html`<li><span class="mi">${x.d < 0.5 ? "<0.5" : x.d.toFixed(x.d < 10 ? 1 : 0)} mi</span>
          <div><button class="linkish" onClick=${() => pickNear(x)}>${x.a.name}</button> <span class=${tierClass(x.a.tier)}>${x.a.tier}</span>
          <div class="meta">${x.st.city || shortArea(x.a.area)}, ${x.st.state} · ${SA.stageName(x.a.stage, x.a.new_build)}${x.a.owner_id ? " · " + userName(x.a.owner_id) : ""}</div></div></li>`)}</ol>`}
        <p><button class="link" onClick=${() => { setZhit(null); setZq(""); setTf({ k: 1, x: 0, y: 0 }); }}>Back to the sites in view</button></p>
      </section>` : html`<section class="panel inview"><h2>In view (${listed.length})</h2>
        ${zmsg && html`<p class="err small">${zmsg}</p>`}
        <p class="sub small">Zoom in on a town to plan a visit day. Ranked by Medicare office volume, then research tier.</p>
        <ol class="dl">${listed.slice(0, 40).map((p) => html`<li><span class="sub">${p.a.medicare_total ? p.a.medicare_total.toLocaleString() : "—"}</span>
          <div><button class="linkish" onClick=${() => setPick(p)}>${p.a.name}</button> <span class=${tierClass(p.a.tier)}>${p.a.tier}</span>
          <div class="meta">${p.st.city || shortArea(p.a.area)} · ${SA.stageName(p.a.stage, p.a.new_build)}${p.a.owner_id ? " · " + userName(p.a.owner_id) : ""}</div></div></li>`)}</ol>
        ${listed.length > 40 && html`<p class="sub small">${listed.length - 40} more: zoom in to narrow it down.</p>`}
      </section>`}
    </div>`;
}

/* ================================================================ dashboard */
const DB_KEY = "sa_crm_dash";
const addDays = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
function Dashboard() {
  const v = useStore();
  const [scope, setScope] = useState(() => { try { return localStorage.getItem(DB_KEY) || "me"; } catch (e) { return "me"; } });
  const [states, setStates] = useState([]);
  const setSc = (x) => { setScope(x); try { localStorage.setItem(DB_KEY, x); } catch (e) {} };
  const today = S.today(), wk = addDays(today, -6), mo = addDays(today, -29), soon = addDays(today, 7), rv = addDays(today, 30);
  const users = S.users().filter((u) => u.active);
  const meId = S.me().id;
  const ownerOf = scope === "team" ? null : scope === "me" ? meId : scope;
  const all = useMemo(() => S.R().accounts.map((a) => S.accountView(a.id)), [v]);
  const inScope = (a) => (!ownerOf || a.owner_id === ownerOf) && (!states.length || states.some((x) => a.states.includes(x)));
  const pipe = all.filter((a) => a.opp && inScope(a));                    // accounts carrying a pitch
  const open = pipe.filter((a) => a.stage !== "lost" && a.stage !== "not_now");
  const worked = open.filter((a) => a.stage !== "targeted");
  const members = open.filter((a) => CLIENT_STAGES.has(a.stage));
  const stalled = open.filter((a) => a.stalled).sort((x, y) => (y.days_in_stage - S.settings().stall[y.stage]) - (x.days_in_stage - S.settings().stall[x.stage]));
  const facIds = new Set(all.filter(inScope).map((a) => a.id));
  const acts = Object.values(S.D().activities).filter((x) => facIds.has(x.account_id) || (ownerOf && x.by === ownerOf)).sort((x, y) => (y.date + y.created).localeCompare(x.date + x.created));
  const acts7 = acts.filter((x) => x.date >= wk);
  const due = all.filter((a) => inScope(a) && a.next_step_date && a.next_step_date <= soon).sort((x, y) => x.next_step_date.localeCompare(y.next_step_date));
  const overdue = due.filter((a) => a.next_step_date <= today);
  const revisits = pipe.filter((a) => a.stage === "not_now" && a.opp.revisit_date && a.opp.revisit_date <= rv).sort((x, y) => x.opp.revisit_date.localeCompare(y.opp.revisit_date));
  // best untouched leads: tier A, still Targeted, nothing logged, ranked by Medicare office volume
  const leads = open.filter((a) => a.tier === "A" && a.stage === "targeted" && !a.last_activity && a.medicare_total && !a.referral_source).sort((x, y) => y.medicare_total - x.medicare_total);
  // pipeline by stage (Targeted is shown as a number: it holds almost every account, so it isn't drawn to scale)
  const byStage = SA.STAGES.map((st) => ({ st, list: open.filter((a) => a.stage === st.key) }));
  const closed = pipe.filter((a) => a.stage === "lost" || a.stage === "not_now");
  const maxBar = Math.max(1, ...byStage.slice(1).map((x) => x.list.length), closed.length);
  // per rep
  const reps = users.map((u) => ({ id: u.id, name: u.name, role: u.role })).concat([{ id: "", name: "Unowned" }]).map((r) => {
    const mine = all.filter((a) => a.opp && a.owner_id === r.id && (!states.length || states.some((x) => a.states.includes(x))));
    const o = mine.filter((a) => a.stage !== "lost" && a.stage !== "not_now");
    const ra = Object.values(S.D().activities).filter((x) => x.by === r.id);
    return { ...r, owned: mine.length, worked: o.filter((a) => a.stage !== "targeted").length, members: o.filter((a) => CLIENT_STAGES.has(a.stage)).length,
             stalled: o.filter((a) => a.stalled).length, due: mine.filter((a) => a.next_step_date && a.next_step_date <= today).length,
             a7: r.id ? ra.filter((x) => x.date >= wk).length : null, a30: r.id ? ra.filter((x) => x.date >= mo).length : null,
             last: r.id ? ra.reduce((m, x) => (x.date > m ? x.date : m), "") : "" };
  });
  // coverage by state
  const cov = ["NY", "NJ", "PA", "CT", "FL"].map((stt) => {
    const l = all.filter((a) => a.opp && a.state === stt && (!ownerOf || a.owner_id === ownerOf));
    const o = l.filter((a) => a.stage !== "lost" && a.stage !== "not_now");
    return { st: stt, n: l.length, worked: o.filter((a) => a.stage !== "targeted").length, unowned: l.filter((a) => !a.owner_id).length, members: o.filter((a) => CLIENT_STAGES.has(a.stage)).length, a: l.filter((a) => a.tier === "A").length };
  });
  const Tile = ({ n, label, sub, href, warn }) => html`<a class=${"tile" + (warn && n ? " warn" : "")} href=${href || "#dashboard"}><b>${n.toLocaleString()}</b><span>${label}</span>${sub && html`<small>${sub}</small>`}</a>`;
  const AccLink = ({ a }) => html`<a href=${"#account/" + a.id}>${a.name}</a> <span class=${tierClass(a.tier)}>${a.tier}</span>`;
  const scopeName = scope === "team" ? "the whole team" : scope === "me" ? "your accounts" : userName(scope) + "'s accounts";
  // one "To do" list: overdue / due-today next steps, revisits that have come due, stalled accounts (one row per account)
  const todo = new Map();
  const addTodo = (a, kind, label, sortKey) => { const t = todo.get(a.id) || { a, reasons: [], key: sortKey }; t.reasons.push({ kind, label }); t.key = t.key < sortKey ? t.key : sortKey; todo.set(a.id, t); };
  overdue.forEach((a) => addTodo(a, a.next_step_date < today ? "late" : "due", (a.next_step_date < today ? "Overdue since " + fmtDate(a.next_step_date) : "Due today") + ": " + (a.next_step || "next step"), "1" + a.next_step_date));
  revisits.filter((a) => a.opp.revisit_date <= today).forEach((a) => addTodo(a, a.opp.revisit_date < today ? "late" : "due", "Revisit " + (a.opp.revisit_date < today ? "was due " : "due ") + fmtDate(a.opp.revisit_date) + " (was Not now)", "2" + a.opp.revisit_date));
  stalled.forEach((a) => addTodo(a, "late", "Stalled " + a.days_in_stage + " days in " + SA.stageName(a.stage, a.new_build), "3" + String(999 - Math.min(999, a.days_in_stage)).padStart(3, "0")));
  const todos = [...todo.values()].sort((x, y) => x.key.localeCompare(y.key));
  const [showAll, setShowAll] = useState(false);
  const soonCount = due.length - overdue.length;
  return html`
    <div class="page-head">
      <div><h1>Dashboard</h1><p class="sub">${fmtDate(today)} · ${scopeName}${states.length ? " in " + states.join(", ") : ""}</p></div>
      <div class="row">
        <div class="seg">${[["me", "Mine"], ["team", "Team"]].concat(users.map((u) => [u.id, u.name])).map(([k, l]) => html`<label class=${scope === k ? "on" : ""}><input type="radio" name="dscope" checked=${scope === k} onChange=${() => setSc(k)} />${l}</label>`)}</div>
        <${MultiSel} id="d-state" label="State" value=${states} onChange=${setStates} opts=${["NY", "NJ", "PA", "CT", "FL"]} />
      </div>
    </div>
    <div class="tiles four">
      <${Tile} n=${todos.length} label="To do" sub="due, revisits and stalled" warn=${true} />
      <${Tile} n=${worked.length} label="Being worked" sub=${"of " + open.length.toLocaleString() + " in the pipeline"} href="#pipeline" />
      <${Tile} n=${stalled.length} label="Stalled" sub="over the stage's day limit" warn=${true} href="#pipeline" />
      <${Tile} n=${members.length} label="Members" sub="Membership signed or later" />
    </div>
    <section class="panel stagebar" aria-label="Pipeline by stage">
      ${byStage.map(({ st, list }) => html`<a href="#pipeline" class=${"sb" + (list.length ? "" : " zero")} title=${st.name + ": " + list.length}><b>${list.length.toLocaleString()}</b><span>${st.n}. ${SA.stageName(st.key)}</span>${list.some((a) => a.stalled) ? html`<i class="late">${list.filter((a) => a.stalled).length} stalled</i>` : ""}</a>`)}
      <a href="#pipeline" class=${"sb closedsb" + (closed.length ? "" : " zero")}><b>${closed.length}</b><span>Lost / Not now</span></a>
    </section>
    <${Messages} key=${S.viewKey()} />
    <div class="dgrid simple">
      <section class="panel">
        <div class="pipe-head"><h2>To do</h2>${soonCount > 0 && html`<span class="sub small">${soonCount} more next step${soonCount === 1 ? "" : "s"} due this week</span>`}</div>
        ${!todos.length ? html`<p class="sub">Nothing due, no revisits and nothing stalled${scope === "me" ? " for you" : ""}. ${scope === "me" && !all.some((a) => a.owner_id === meId) ? "No accounts are in your name yet: assign some on the Accounts page." : ""}</p>`
          : html`<ul class="dl todo">${todos.slice(0, showAll ? 100 : 8).map((t) => html`<li>
              <span class=${t.reasons.some((r) => r.kind === "late") ? "late" : "due"}>${t.reasons.some((r) => r.kind === "late") ? "Late" : "Today"}</span>
              <div><${AccLink} a=${t.a} /><div class="meta">${t.reasons.map((r) => r.label).join(" · ")}${scope !== "me" ? (t.a.owner_id ? " · " + userName(t.a.owner_id) : " · unowned") : ""}</div></div></li>`)}</ul>
            ${todos.length > 8 && html`<button class="link" onClick=${() => setShowAll(!showAll)}>${showAll ? "Show fewer" : "Show all " + todos.length}</button>`}`}
      </section>
      <section class="panel">
        <h2>Best untouched leads</h2>
        <p class="sub small">Research tier A, not yet contacted, most Medicare office procedures first.</p>
        ${!leads.length ? html`<p class="sub">None left with Medicare volume on file.</p>` : html`<ol class="dl num">${leads.slice(0, 5).map((a) => html`<li><span class="mi">${a.medicare_total.toLocaleString()}</span>
          <div><${AccLink} a=${a} /><div class="meta">${a.state} · ${shortArea(a.area)}${a.owner_id ? " · " + userName(a.owner_id) : " · unowned"}</div></div></li>`)}</ol>
          <p class="small"><a href="#accounts" onClick=${() => { try { localStorage.setItem("sa_crm_filters", JSON.stringify(Object.assign({}, blankFilters, { tier: ["A"], flag: "@medicare", sort: "medicare" }))); } catch (e) {} }}>See all ${leads.length}</a></p>`}
      </section>
    </div>
    <details class="panel more">
      <summary><b>More detail</b> <span class="sub small">team, coverage by state, recent activity</span></summary>
      <h2>By person</h2>
      ${!users.some((u) => u.role === "Rep") && html`<p class="small sub">No reps yet: ${users.length > 1 ? users.slice(0, -1).map((u) => u.name).join(", ") + " and " + users[users.length - 1].name : users.map((u) => u.name).join("")} ${users.length === 1 ? "is an admin" : "are admins"}.</p>`}
      <div class="scroll"><table class="kvt"><thead><tr><th>Owner</th><th>Accounts</th><th>Being worked</th><th>Members</th><th>Stalled</th><th>Due now</th><th>Logged, 7 days</th><th>Last logged</th></tr></thead>
        <tbody>${reps.map((r) => html`<tr><td><b>${r.name}</b></td><td>${r.owned}</td><td>${r.worked}</td><td>${r.members}</td><td class=${r.stalled ? "late" : ""}>${r.stalled}</td><td class=${r.due ? "late" : ""}>${r.due}</td>
          <td>${r.a7 ?? "—"}</td><td>${r.last ? fmtDate(r.last) : "—"}</td></tr>`)}</tbody></table></div>
      <h2>Coverage by state</h2>
      <div class="scroll"><table class="kvt"><thead><tr><th>State</th><th>Accounts</th><th>Research tier A</th><th>Being worked</th><th>Unowned</th><th>Members</th></tr></thead>
        <tbody>${cov.map((c) => html`<tr><td><b>${c.st}</b></td><td>${c.n}</td><td>${c.a}</td><td>${c.worked} <small class="sub">${c.n ? Math.round(c.worked / c.n * 100) : 0}%</small></td><td>${c.unowned}</td><td>${c.members}</td></tr>`)}</tbody></table></div>
      <h2>Recent activity</h2>
      ${!acts.length ? html`<p class="sub">Nothing logged yet.</p>` : html`<ul class="dl">${acts.slice(0, 10).map((x) => { const ac = S.accountView(x.account_id); return html`<li><span class="sub">${fmtDate(x.date)}</span>
        <div><b>${(SA.ACTIVITY_TYPES.find((t) => t.key === x.type) || {}).name}</b> · ${ac ? html`<a href=${"#account/" + ac.id}>${ac.name}</a>` : x.account_id}
        <div class="meta">${userName(x.by)}${x.outcome ? " · " + x.outcome : ""}</div></div></li>`; })}</ul>`}
    </details>`;
}

/* ================================================================ pipeline board */
const PB_KEY = "sa_crm_board";
const DRAG = { id: null };    // the card being dragged (a plain variable: drop events fire before a re-render)
const PB_BLANK = { q: "", owner: [], state: [], tier: [], category: [], priority: [], stalled: false, corporate: true, hideTargeted: false, path: "" };
const PB_MULTI = ["owner", "state", "tier", "category", "priority"];
function Pipeline() {
  const v = useStore();
  const [f, setF] = useState(() => { let x; try { x = JSON.parse(localStorage.getItem(PB_KEY) || "{}"); } catch (e) { x = {}; } return migrate(Object.assign({}, PB_BLANK, x), PB_MULTI); });
  const upd = (patch) => { const n = Object.assign({}, f, patch); setF(n); try { localStorage.setItem(PB_KEY, JSON.stringify(n)); } catch (e) {} };
  const [lim, setLim] = useState({});
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState("");
  const [moving, setMoving] = useState(null);       // {id, to}
  const meId = S.me().id;
  const users = S.users().filter((u) => u.active);
  const all = useMemo(() => S.R().accounts.filter((a) => S.pitchable(a)).map((a) => S.accountView(a.id)), [v]);
  const q = f.q.trim().toLowerCase();
  const rows = all.filter((a) => {
    if (!f.corporate && a.kind === "corporate") return false;
    if (!ownerOk(f.owner, a, meId)) return false;
    if (f.state.length && !f.state.some((x) => a.states.includes(x))) return false;
    if (!anyOf(f.tier, a.tier) || !anyOf(f.category, a.category) || !anyOf(f.priority, a.priority)) return false;
    if (f.stalled && !a.stalled) return false;
    if (f.path === "new_build" && !a.new_build) return false;
    if (q && !(a.name + " " + a.id + " " + a.area).toLowerCase().includes(q)) return false;
    return true;
  });
  const cols = SA.STAGES.filter((s) => !(f.hideTargeted && s.key === "targeted")).map((s) => ({ key: s.key, name: s.name, n: s.n, stall: S.settings().stall[s.key] }))
    .concat([{ key: "closed", name: "Lost / Not now", n: "" }]);
  const by = Object.fromEntries(cols.map((c) => [c.key, []]));
  rows.forEach((a) => { const k = a.stage === "lost" || a.stage === "not_now" ? "closed" : a.stage; if (by[k]) by[k].push(a); });
  const pr = { P1: 0, P2: 1, P3: 2 };
  Object.values(by).forEach((list) => list.sort((x, y) => (y.stalled - x.stalled) || (pr[x.priority] - pr[y.priority]) || (y.days_in_stage || 0) - (x.days_in_stage || 0) || x.name.localeCompare(y.name)));
  const canMove = S.can("move_stage");
  const tryMove = (id, to) => {
    const a = S.accountView(id); if (!a || !a.opp) return;
    if (!S.canEditAccount(a) || !canMove) return alertInline("Your role can't move this account.");
    const from = a.opp.stage;
    if (to === "closed") { if (from === "lost" || from === "not_now") return; return setMoving({ id, close: true }); }
    if (to === from) return;
    if (from === "lost" || from === "not_now") { if (!S.can("close_reopen")) return alertInline("Your role can't reopen accounts."); S.moveStage(id, to, { reason: "Reopened from the board" }); return; }
    const idx = SA.STAGES.findIndex((s) => s.key === from), toIdx = SA.STAGES.findIndex((s) => s.key === to);
    const missing = SA.stageChecks(from, a.new_build).filter((c, i) => !(a.opp.checks || {})[from + ":" + i]);
    if (toIdx === idx + 1 && !missing.length) return S.moveStage(id, to);
    setMoving({ id, to });
  };
  const nextOf = (a) => { const i = SA.STAGES.findIndex((s) => s.key === a.stage); return i >= 0 ? SA.STAGES[i + 1] : null; };
  const totals = { open: rows.filter((a) => a.stage !== "lost" && a.stage !== "not_now").length, stalled: rows.filter((a) => a.stalled).length };
  const mv = moving && S.accountView(moving.id);
  return html`
    <div class="page-head"><div><h1>Pipeline</h1><p class="sub">${totals.open} open · ${totals.stalled} stalled · ${by.closed.length} lost / not now · tier C chain sites are pitched through their corporate account</p></div></div>
    <div class="filters board-f">
      <label class="fl grow"><span>Search</span><input id="pb-q" type="search" value=${f.q} placeholder="Account, ID, area" onInput=${(e) => upd({ q: e.target.value })} /></label>
      <${MultiSel} id="pb-owner" label="Owner" all="Anyone" value=${f.owner} onChange=${(v) => upd({ owner: v })} opts=${[["@me", "Me"], ["@none", "Unowned"]].concat(users.map((u) => [u.id, u.name]))} />
      <${MultiSel} id="pb-state" label="State" value=${f.state} onChange=${(v) => upd({ state: v })} opts=${["NY", "NJ", "PA", "CT", "FL"]} />
      <${MultiSel} id="pb-tier" label="Tier" value=${f.tier} onChange=${(v) => upd({ tier: v })} opts=${[["A", "A · independent vascular"], ["B", "B · independent ASC"], ["C", "C · chain / hospital"]]} />
      <${MultiSel} id="pb-type" label="Type" value=${f.category} onChange=${(v) => upd({ category: v })} opts=${[...new Set(S.R().accounts.map((x) => x.category))].sort()} />
      <${MultiSel} id="pb-pri" label="Priority" all="Any" value=${f.priority} onChange=${(v) => upd({ priority: v })} opts=${SA.PRIORITIES} />
      <label class="fl check"><span>Stalled only</span><input type="checkbox" checked=${f.stalled} onChange=${(e) => upd({ stalled: e.target.checked })} /></label>
      <label class="fl check"><span>New builds only</span><input type="checkbox" checked=${f.path === "new_build"} onChange=${(e) => upd({ path: e.target.checked ? "new_build" : "" })} /></label>
      <label class="fl check"><span>Chains (corporate)</span><input type="checkbox" checked=${f.corporate} onChange=${(e) => upd({ corporate: e.target.checked })} /></label>
      <label class="fl check"><span>Hide Targeted</span><input type="checkbox" checked=${f.hideTargeted} onChange=${(e) => upd({ hideTargeted: e.target.checked })} /></label>
    </div>
    <p class="sub small">${canMove ? "Drag a card to another column, or use its arrow. Moving on with checkpoints unticked, moving back, or closing asks for a reason." : "Your role can view the board but not move accounts."}</p>
    <div class="board" role="list">
      ${cols.map((c) => { const list = by[c.key], n = lim[c.key] || 20, st = list.filter((a) => a.stalled).length;
        return html`<section class=${"bcol" + (over === c.key ? " over" : "") + (c.key === "closed" ? " closedcol" : "")} role="listitem"
            onDragOver=${(e) => { if (DRAG.id) { e.preventDefault(); if (over !== c.key) setOver(c.key); } }} onDragLeave=${() => setOver("")}
            onDrop=${(e) => { e.preventDefault(); setOver(""); const id = DRAG.id; DRAG.id = null; setDrag(null); if (id) tryMove(id, c.key); }}>
          <header><b>${c.n ? c.n + ". " : ""}${c.name}</b><span class="cnt">${list.length}</span>${st ? html`<span class="flag red">${st} stalled</span>` : ""}</header>
          <div class="cards">${list.slice(0, n).map((a) => { const nx = nextOf(a);
            return html`<article class=${"card" + (a.stalled ? " stalled" : "") + (drag === a.id ? " dragging" : "")} draggable=${canMove && S.canEditAccount(a)}
                onDragStart=${(e) => { DRAG.id = a.id; setDrag(a.id); try { e.dataTransfer.setData("text/plain", a.id); e.dataTransfer.effectAllowed = "move"; } catch (x) {} }} onDragEnd=${() => { DRAG.id = null; setDrag(null); setOver(""); }}>
              <div class="ct"><a href=${"#account/" + a.id}>${a.name}</a></div>
              <div class="cm"><span class=${tierClass(a.tier)}>${a.tier}</span> <span class=${"pri" + (a.priority_is_suggested ? " sugg" : "")}>${a.priority}</span>
                ${a.kind === "corporate" ? html`<span class="sub">${a.site_ids.length} sites</span>` : html`<span class="sub">${a.state} · ${shortArea(a.area)}</span>`}
                ${a.new_build ? html`<b class="nb">New build</b>` : ""}${a.referral_source ? html`<span class="flag light">Referral source</span>` : ""}</div>
              <div class="cm">${a.owner_id ? html`<span class="av sm" title=${userName(a.owner_id)}>${userInit(a.owner_id)}</span>` : html`<span class="sub">Unowned</span>`}
                ${c.key === "closed" ? html`<span class="sub">${SA.stageName(a.stage)}${a.opp.revisit_date ? " · revisit " + fmtDate(a.opp.revisit_date) : ""}</span>`
                  : html`<span class=${a.stalled ? "late" : "sub"}>${a.days_in_stage}d</span>`}
                ${a.next_step_date ? html`<span class=${a.next_due ? "late" : "sub"} title=${a.next_step}>→ ${fmtDate(a.next_step_date)}</span>` : ""}
                ${canMove && S.canEditAccount(a) && nx && c.key !== "closed" ? html`<button class="arrow" title=${"Move to " + SA.stageName(nx.key, a.new_build)} aria-label=${"Move to " + SA.stageName(nx.key, a.new_build)} onClick=${() => tryMove(a.id, nx.key)}>→</button>` : ""}</div>
            </article>`; })}
            ${list.length > n && html`<button class="link" onClick=${() => setLim(Object.assign({}, lim, { [c.key]: n + 40 }))}>Show ${Math.min(40, list.length - n)} more of ${list.length - n}</button>`}
            ${!list.length && html`<p class="sub small">None</p>`}
          </div></section>`; })}
    </div>
    ${mv && html`<div class="modal" onClick=${(e) => { if (e.target.classList.contains("modal")) setMoving(null); }}><div class="modal-in">
      <p class="sub small">${mv.name}</p>
      <${MovePanel} a=${mv} panel=${moving.close ? { close: "lost" } : { to: moving.to }} idx=${SA.STAGES.findIndex((s) => s.key === mv.opp.stage)}
        missing=${SA.stageChecks(mv.opp.stage, mv.new_build).filter((c, i) => !(mv.opp.checks || {})[mv.opp.stage + ":" + i])} close=${() => setMoving(null)} />
      ${!moving.close && html`<p class="small"><a href=${"#account/" + mv.id}>Open the account to tick its checkpoints instead</a></p>`}
    </div></div>`}`;
}

/* ================================================================ account page */
function AccountPage({ id }) {
  useStore();
  const a = S.accountView(id);
  if (!a) return html`<section class="later"><h1>No account ${id}</h1><p><a href="#accounts">Back to accounts</a></p></section>`;
  const editable = S.canEditAccount(a);
  const users = S.users().filter((u) => u.active);
  const set = (patch) => S.setAccount(id, patch);
  const parent = a.parent_account_id && S.accountView(a.parent_account_id);
  const carrier = a.via === "chain" ? S.accountView(a.chain.account_id) : a.via === "parent" ? parent : null;
  return html`
    <p class="crumb"><a href="#accounts">Accounts</a> / ${a.id}</p>
    <div class="acct-head">
      <div>
        <h1>${a.name}</h1>
        <p class="sub"><span class=${tierClass(a.tier)} title=${SA.TIERS[a.tier] || ""}>${a.tier}</span> ${a.category}${a.kind !== "corporate" ? " · " + [a.state, shortArea(a.area)].filter(Boolean).join(" · ") : ""}
          ${a.chain && a.kind !== "corporate" ? html` · Chain: <a href=${"#chains/" + a.chain.id}>${a.chain.name}</a>${a.site.chain_unsure ? " (unconfirmed)" : ""}` : ""}
          ${parent ? html` · Part of <a href=${"#account/" + parent.id}>${parent.name}</a>` : ""}
          ${a.all_sites.length > 1 && a.kind !== "corporate" ? html` · <b>${a.all_sites.length} sites${a.multi_state ? " in " + a.states.join(", ") : ""}</b>` : ""}</p>
        <${SourceLine} a=${a} />
        ${a.mentions.length > 0 && html`<p class="small note">The research also mentions ${a.mentions.join(", ")}: check whether they have sites there (it may only be an owner's or mailing address).</p>`}
      </div>
      <div class="keys">
        <label class="fl"><span>Owner</span><select id="owner" disabled=${!S.can("assign_owner") || !editable} onChange=${(e) => set({ owner_id: e.target.value })}><option value="" selected=${!a.owner_id}>Unselected</option>${users.map((u) => html`<option value=${u.id} selected=${u.id === a.owner_id}>${u.name}</option>`)}</select></label>
        <label class="fl"><span>Priority${a.priority_is_suggested ? " (suggested)" : ""}</span><select id="priority" disabled=${!editable} onChange=${(e) => set({ priority: e.target.value })}>${SA.PRIORITIES.map((p) => html`<option value=${p} selected=${p === a.priority}>${p}</option>`)}</select></label>
        ${a.kind !== "corporate" && html`<label class="fl check"><span>New ASC build</span><input id="newbuild" type="checkbox" disabled=${!editable} checked=${a.new_build} onChange=${(e) => set({ new_build: e.target.checked })} /></label>`}
      </div>
    </div>
    ${a.referral_source && html`<p class="note">Referral source: this practice does the procedures but probably doesn't buy the devices, so it's lowest priority. Worth knowing who it refers to.</p>`}
    ${!editable && html`<p class="note">You can view this account; your role can't edit accounts owned by ${userName(a.owner_id) || "others"}.</p>`}
    <div class="cols">
      <div class="colstack">
        ${a.opp ? html`<${PipelineCard} a=${a} editable=${editable} />`
          : carrier ? html`<section class="panel"><h2>Pipeline</h2><p>This ${a.via === "chain" ? "site is owned by " + a.chain.name : "site is grouped under " + carrier.name}, so it's pitched through <a href=${"#account/" + carrier.id}>${carrier.name}</a>.</p><p>Stage there: <${StagePill} a=${carrier} /></p></section>`
          : html`<section class="panel"><h2>Pipeline</h2><p class="sub">Not in the pipeline.</p></section>`}
        <${NextStep} a=${a} editable=${editable} />
        <${LogActivity} a=${a} />
        <${Timeline} a=${a} />
      </div>
      <div class="colstack">
        ${a.kind !== "corporate" || a.has_c_sites ? html`<${Qualifying} a=${a} editable=${editable} />` : ""}
        <${Contacts} a=${a} />
        ${a.kind !== "corporate" && html`<${Nearby} a=${a} />`}
        <${Sites} a=${a} editable=${editable} />
        <${AreaNotes} a=${a} />
        <section class="panel"><h2>Documents</h2><p class="sub">Upload an invoice or document and have Claude read it: step 3b.</p></section>
        ${a.issues.length > 0 && html`<section class="panel"><h2>Open flags (${a.issues.length})</h2><ul class="issues">${a.issues.map((i) => html`<li><span class="flag">${SA.ISSUE_KINDS[i.kind].name}</span> ${i.detail}</li>`)}</ul>${S.can("resolve_quality") && html`<p class="sub small"><a href="#admin/quality">Resolve in Admin → Data quality</a></p>`}</section>`}
      </div>
    </div>`;
}

/* ---------------------------------------------------------------- pipeline card: stages, checkpoints, moves */
function PipelineCard({ a, editable }) {
  const o = a.opp;
  const closed = o.stage === "lost" || o.stage === "not_now";
  const cur = SA.stage(o.stage);
  const idx = closed ? -1 : SA.STAGES.findIndex((s) => s.key === o.stage);
  const next = idx >= 0 ? SA.STAGES[idx + 1] : null;
  const checks = closed ? [] : SA.stageChecks(o.stage, a.new_build);
  const done = (i) => o.checks && o.checks[o.stage + ":" + i];
  const missing = checks.filter((c, i) => !done(i));
  const [panel, setPanel] = useState(null);       // {to} or {close: "lost"|"not_now"}
  const canMove = editable && S.can("move_stage");
  const dm = S.contactsFor(a.id).find((c) => c.decision_maker && !c.hidden);
  return html`<section class="panel pipe">
    <div class="pipe-head"><h2>Pipeline</h2>
      ${!closed && html`<span class=${"days" + (a.stalled ? " stalled" : "")}>${a.days_in_stage} days in ${SA.stageName(o.stage, a.new_build)}${a.stalled ? " · stalled (over " + S.settings().stall[o.stage] + ")" : ""}</span>`}</div>
    <ol class="strip">${SA.STAGES.map((s, i) => html`<li class=${i < idx ? "done" : i === idx ? "now" : closed && o.closed_from === s.key ? "was" : ""} title=${SA.stageName(s.key, a.new_build)}><b>${s.n}</b><span>${SA.stageName(s.key, a.new_build)}</span></li>`)}</ol>
    ${closed ? html`<div class="closed">
        <p><b>${cur.name}</b> since ${fmtDate(o.stage_entered)} (was at ${SA.stageName(o.closed_from, a.new_build)}). Reason: ${o.lost_reason || "—"}.${o.revisit_date ? html` Revisit <b class=${o.revisit_date <= S.today() ? "late" : ""}>${fmtDate(o.revisit_date)}</b>.` : ""}</p>
        ${canMove && S.can("close_reopen") && html`<button class="btn" onClick=${() => S.moveStage(a.id, o.closed_from || "targeted", { reason: "Reopened" })}>Reopen at ${SA.stageName(o.closed_from || "targeted", a.new_build)}</button>`}
      </div>`
    : html`<div class="checks"><h3>To move on from ${SA.stageName(o.stage, a.new_build)}</h3>
        ${cur.manual && html`<p class="sub small">Ticked by hand until the invoice section is connected.</p>`}
        ${checks.map((c, i) => html`<label class="ck"><input type="checkbox" disabled=${!canMove} checked=${!!done(i)} onChange=${() => S.toggleCheck(a.id, o.stage, i)} />
          <span>${c}${o.stage === "targeted" && i === 0 && dm ? html` <small class="sub">(${dm.name} is marked decision maker)</small>` : ""}${done(i) ? html` <small class="sub">· ${userName(done(i).by)}, ${fmtDate(done(i).at.slice(0, 10))}</small>` : ""}</span></label>`)}
        ${canMove && html`<div class="moves">
          ${next && html`<button class="btn primary" onClick=${() => (missing.length ? setPanel({ to: next.key }) : S.moveStage(a.id, next.key))}>Move to ${SA.stageName(next.key, a.new_build)}</button>`}
          ${!next && html`<span class="ok">Final stage reached.</span>`}
          <select id="move-any" onChange=${(e) => { if (e.target.value) { setPanel({ to: e.target.value }); e.target.value = ""; } }}><option value="">Move to another stage…</option>${SA.STAGES.filter((s) => s.key !== o.stage).map((s) => html`<option value=${s.key}>${s.n}. ${SA.stageName(s.key, a.new_build)}</option>`)}</select>
          ${S.can("close_reopen") && html`<button class="link" onClick=${() => setPanel({ close: "lost" })}>Lost / Not now…</button>`}
        </div>`}
      </div>`}
    ${panel && html`<${MovePanel} a=${a} panel=${panel} missing=${missing} idx=${idx} close=${() => setPanel(null)} />`}
  </section>`;
}

function MovePanel({ a, panel, missing, idx, close }) {
  const [reason, setReason] = useState("");
  const [kind, setKind] = useState(panel.close || "");
  const [lost, setLost] = useState(SA.LOST_REASONS[0]);
  const [revisit, setRevisit] = useState("");
  const [err, setErr] = useState("");
  if (panel.close) {
    const go = (e) => { e.preventDefault();
      if (kind === "not_now" && !revisit) return setErr("Pick a date to revisit.");
      S.moveStage(a.id, kind, { lost_reason: lost, revisit_date: revisit, reason }); close(); };
    return html`<form class="movepanel" onSubmit=${go}>
      <div class="seg"><label><input type="radio" name="ck" checked=${kind === "lost"} onChange=${() => setKind("lost")} /> Lost</label>
        <label><input type="radio" name="ck" checked=${kind === "not_now"} onChange=${() => setKind("not_now")} /> Not now</label></div>
      <label class="fl"><span>Reason</span><select id="lost-reason" onChange=${(e) => setLost(e.target.value)}>${SA.LOST_REASONS.map((r) => html`<option value=${r} selected=${r === lost}>${r}</option>`)}</select></label>
      <label class="fl"><span>Revisit on${kind === "not_now" ? "" : " (optional)"}</span><input id="revisit" type="date" value=${revisit} onInput=${(e) => setRevisit(e.target.value)} /></label>
      <label class="fl wide"><span>Note (e.g. "locked into Vizient until June 2027")</span><input id="lost-note" value=${reason} onInput=${(e) => setReason(e.target.value)} /></label>
      ${err && html`<p class="late">${err}</p>`}
      <div><button class="btn primary" type="submit">Save</button><button class="link" type="button" onClick=${close}>Cancel</button></div>
    </form>`;
  }
  const toIdx = SA.STAGES.findIndex((s) => s.key === panel.to);
  const forward = toIdx > idx;
  const skipping = forward ? missing : [];
  const allowed = !skipping.length || S.can("skip_checkpoint");
  const go = (e) => { e.preventDefault();
    if ((skipping.length || !forward) && !reason.trim()) return setErr(forward ? "Say why it's moving on without these." : "Say why it's moving back.");
    S.moveStage(a.id, panel.to, { reason: reason.trim(), skipped: skipping }); close(); };
  return html`<form class="movepanel" onSubmit=${go}>
    <p><b>Move to ${SA.stageName(panel.to, a.new_build)}</b>${!forward ? " (back)" : toIdx > idx + 1 ? " (skipping ahead)" : ""}</p>
    ${skipping.length > 0 && html`<p>Not ticked yet:</p><ul class="miss">${skipping.map((m) => html`<li>${m}</li>`)}</ul>`}
    ${allowed ? html`<label class="fl wide"><span>Reason${skipping.length || !forward ? "" : " (optional)"}</span><input id="move-reason" value=${reason} onInput=${(e) => setReason(e.target.value)} /></label>
        ${err && html`<p class="late">${err}</p>`}
        <div><button class="btn primary" type="submit">Move</button><button class="link" type="button" onClick=${close}>Cancel</button></div>`
      : html`<p class="late">Your role can't move an account on with checkpoints unticked.</p><button class="link" type="button" onClick=${close}>Close</button>`}
  </form>`;
}

/* ---------------------------------------------------------------- next step */
function NextStep({ a, editable }) {
  const [t, setT] = useState(a.next_step), [d, setD] = useState(a.next_step_date);
  useEffect(() => { setT(a.next_step); setD(a.next_step_date); }, [a.next_step, a.next_step_date]);
  const dirty = t !== a.next_step || d !== a.next_step_date;
  return html`<section class="panel"><h2>Next step</h2>
    <form class="row" onSubmit=${(e) => { e.preventDefault(); S.setAccount(a.id, { next_step: t.trim(), next_step_date: d }); }}>
      <label class="fl grow"><span>What</span><input id="next-step" value=${t} disabled=${!editable} placeholder="e.g. Call the administrator about current GPO" onInput=${(e) => setT(e.target.value)} /></label>
      <label class="fl"><span>By</span><input id="next-date" type="date" value=${d} disabled=${!editable} onInput=${(e) => setD(e.target.value)} /></label>
      ${editable && html`<button class="btn" type="submit" disabled=${!dirty}>Save</button>`}
    </form>
    ${a.next_due && !dirty && html`<p class="late small">Due ${a.next_step_date === S.today() ? "today" : "since " + fmtDate(a.next_step_date)}.</p>`}
  </section>`;
}

/* ---------------------------------------------------------------- log a call / visit / email / note */
function LogActivity({ a, edit, done }) {
  const x = edit || {};
  const [type, setType] = useState(x.type || "call");
  const [date, setDate] = useState(x.date || S.today());
  const [contact, setContact] = useState(x.contact_id || "");
  const [outcome, setOutcome] = useState(x.outcome || "");
  const [notes, setNotes] = useState(x.notes || "");
  const [ns, setNs] = useState(""), [nd, setNd] = useState("");
  const [msg, setMsg] = useState("");
  if (!S.can("log_activity")) return "";
  const contacts = S.contactsFor(a.id).filter((c) => !c.hidden);
  const save = (e) => { e.preventDefault();
    if (!notes.trim() && !outcome.trim()) return setMsg("Add an outcome or a note.");
    const rec = { account_id: a.id, type, date, contact_id: contact, outcome: outcome.trim(), notes: notes.trim() };
    if (edit) { S.updateActivity(edit.id, rec); done && done(); return; }
    S.logActivity(rec);
    if (ns.trim()) S.setAccount(a.id, { next_step: ns.trim(), next_step_date: nd });
    setOutcome(""); setNotes(""); setNs(""); setNd(""); setMsg("Logged.");
    setTimeout(() => setMsg(""), 2500);
  };
  const body = html`<form class="logform" onSubmit=${save}>
      <div class="seg">${SA.ACTIVITY_TYPES.map((t) => html`<label class=${type === t.key ? "on" : ""}><input type="radio" name=${"atype" + (edit ? edit.id : "")} checked=${type === t.key} onChange=${() => setType(t.key)} />${t.name}</label>`)}</div>
      <div class="row">
        <label class="fl"><span>Date</span><input type="date" value=${date} max=${S.today()} onInput=${(e) => setDate(e.target.value)} /></label>
        <label class="fl grow"><span>With</span><select onChange=${(e) => setContact(e.target.value)}><option value="">—</option>${contacts.map((c) => html`<option value=${c.id} selected=${c.id === contact}>${c.name}${c.role ? " – " + c.role : ""}</option>`)}</select></label>
      </div>
      ${type !== "note" && html`<label class="fl"><span>Outcome</span><input list="outcomes" value=${outcome} placeholder="Pick or type" onInput=${(e) => setOutcome(e.target.value)} /></label>`}
      <label class="fl"><span>Notes</span><textarea rows="3" value=${notes} onInput=${(e) => setNotes(e.target.value)} placeholder=${type === "email" ? "What was emailed (sent outside this tool) and any reply" : "What happened, what you learned"}></textarea></label>
      ${!edit && html`<div class="row"><label class="fl grow"><span>Next step (optional, replaces the current one)</span><input value=${ns} onInput=${(e) => setNs(e.target.value)} /></label>
        <label class="fl"><span>By</span><input type="date" value=${nd} onInput=${(e) => setNd(e.target.value)} /></label></div>`}
      <div><button class="btn primary" type="submit">${edit ? "Save changes" : "Log it"}</button>${edit && html`<button class="link" type="button" onClick=${done}>Cancel</button>`}
        ${msg && html` <span class=${msg === "Logged." ? "ok" : "late"}>${msg}</span>`}</div>
      <datalist id="outcomes">${OUTCOMES.map((o) => html`<option value=${o} />`)}</datalist>
    </form>`;
  return edit ? body : html`<section class="panel"><h2>Log a call, visit, email or note</h2>${body}<p class="sub small">Logging only: nothing is sent from here.</p></section>`;
}

/* ---------------------------------------------------------------- timeline */
function Timeline({ a }) {
  const items = S.timeline(a.id);
  const [editing, setEditing] = useState(null);
  const [n, setN] = useState(25);
  const contacts = Object.fromEntries(S.contactsFor(a.id).map((c) => [c.id, c.name]));
  const me = S.me();
  const fieldName = { owner_id: "Owner", priority: "Priority", next_step: "Next step", next_step_date: "Next step date", new_build: "New build", parent_account_id: "Grouped under" };
  const show = (k, v) => v === "" || v == null ? "—" : k === "owner_id" ? userName(v) || v : k === "parent_account_id" ? (S.accountView(v) || {}).name || v : k === "new_build" ? (v ? "yes" : "no") : k === "next_step_date" ? fmtDate(v) : String(v);
  return html`<section class="panel"><h2>Timeline</h2>
    ${!items.length && html`<p class="sub">Nothing logged yet.</p>`}
    <ol class="tl">${items.slice(0, n).map((it) => {
      if (it.kind === "activity") {
        const x = it.x, mine = x.by === me.id;
        if (editing === x.id) return html`<li class="act"><${LogActivity} a=${a} edit=${x} done=${() => setEditing(null)} /></li>`;
        return html`<li class="act"><div class="tlh"><b>${(SA.ACTIVITY_TYPES.find((t) => t.key === x.type) || {}).name || x.type}</b>${x.contact_id && contacts[x.contact_id] ? " with " + contacts[x.contact_id] : ""}${x.outcome ? html` · <i>${x.outcome}</i>` : ""}
            <span class="sub"> · ${fmtDate(x.date)} · ${userName(x.by)}${x.account_id !== a.id ? " · " + (S.accountView(x.account_id) || {}).name : ""}${x.edited ? " · edited" : ""}</span></div>
          ${x.notes && html`<p class="tln">${x.notes}</p>`}
          ${(mine || S.can("edit_others_activity")) && html`<div class="tla"><button class="link" onClick=${() => setEditing(x.id)}>Edit</button><button class="link" onClick=${() => { if (confirmDelete(x.id)) S.deleteActivity(x.id); }}>Delete</button></div>`}</li>`;
      }
      if (it.kind === "stage") {
        const x = it.x;
        return html`<li class="mv"><div class="tlh">${x.to === "lost" || x.to === "not_now" ? html`Marked <b>${SA.stageName(x.to)}</b> from ${SA.stageName(x.from, a.new_build)}` : html`Moved <b>${SA.stageName(x.from, a.new_build)} → ${SA.stageName(x.to, a.new_build)}</b>`}
          <span class="sub"> · ${fmtDate(x.date)} ${fmtTime(x.at)} · ${userName(x.by)} · ${x.days_in_from} days in ${SA.stageName(x.from, a.new_build)}</span></div>
          ${x.skipped_checks && x.skipped_checks.length ? html`<p class="tln">Moved on without: ${x.skipped_checks.join("; ")}</p>` : ""}
          ${x.lost_reason ? html`<p class="tln">${x.lost_reason}${x.revisit_date ? " · revisit " + fmtDate(x.revisit_date) : ""}</p>` : ""}
          ${x.reason ? html`<p class="tln">“${x.reason}”</p>` : ""}</li>`;
      }
      const x = it.x;
      const what = x.entity === "Account" ? (fieldName[x.field] ? html`${fieldName[x.field]}: ${show(x.field, x.from)} → <b>${show(x.field, x.to)}</b>` : x.field === "qualifying facts" ? "Qualifying facts updated" : x.field) :
        x.entity === "Contact" ? html`Contact ${x.field === "added" ? html`added: <b>${x.to}</b>` : "updated (" + x.field + ")"}` : x.entity + " " + x.field;
      const who = x.account_id && x.account_id !== a.id ? (S.accountView(x.account_id) || {}).name + ": " : "";
      return html`<li class="ch"><div class="tlh">${who}${what}<span class="sub"> · ${fmtDate(x.at.slice(0, 10))} ${fmtTime(x.at)} · ${userName(x.by)}</span></div></li>`;
    })}</ol>
    ${items.length > n && html`<button class="link" onClick=${() => setN(n + 50)}>Show older (${items.length - n})</button>`}
  </section>`;
}
const pendingDelete = {};
function confirmDelete(id) { if (pendingDelete[id] && Date.now() - pendingDelete[id] < 4000) return true; pendingDelete[id] = Date.now(); alertInline("Press Delete again to confirm."); return false; }
function alertInline(t) { const el = document.createElement("div"); el.className = "toast"; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2500); }

/* ---------------------------------------------------------------- qualifying facts */
function Qualifying({ a, editable }) {
  const q = a.rep.qual || {};
  const [ed, setEd] = useState(false);
  const [f, setF] = useState(q);
  const fields = [["current_gpo", "Current GPO", "e.g. Vizient, Premier, none"], ["gpo_end", "GPO contract ends", "", "date"],
    ["distributors", "Main distributors", "e.g. Medline, Owens & Minor"], ["spend", "Monthly supply spend (approx.)", "e.g. about 40k"],
    ["categories", "Top categories", "e.g. balloons, sheaths, contrast"], ["notes", "Other notes", ""]];
  const filled = fields.filter(([k]) => q[k]).length;
  if (!ed) return html`<section class="panel"><div class="pipe-head"><h2>Qualifying facts</h2>${editable && html`<button class="link" onClick=${() => { setF(q); setEd(true); }}>${filled ? "Edit" : "Add"}</button>`}</div>
    ${filled ? html`<dl class="rc">${fields.filter(([k]) => q[k]).map(([k, l, , t]) => html`<dt>${l}</dt><dd>${t === "date" ? fmtDate(q[k]) : q[k]}</dd>`)}</dl>`
      : html`<p class="sub">Not known yet. These are what "Qualified" needs: current GPO and end date, distributors, monthly spend, top categories.</p>`}</section>`;
  return html`<section class="panel"><h2>Qualifying facts</h2>
    <form onSubmit=${(e) => { e.preventDefault(); S.setAccount(a.id, { qual: f }); setEd(false); }}>
      ${fields.map(([k, l, ph, t]) => html`<label class="fl"><span>${l}</span><input type=${t || "text"} value=${f[k] || ""} placeholder=${ph} onInput=${(e) => setF(Object.assign({}, f, { [k]: e.target.value }))} /></label>`)}
      <div><button class="btn primary" type="submit">Save</button><button class="link" type="button" onClick=${() => setEd(false)}>Cancel</button></div>
    </form></section>`;
}

/* ---------------------------------------------------------------- contacts */
function Contacts({ a }) {
  const all = S.contactsFor(a.id);
  const shown = all.filter((c) => !c.hidden), hidden = all.filter((c) => c.hidden);
  const [edit, setEdit] = useState(null);           // contact id, or "new"
  const canC = S.can("manage_contacts");
  return html`<section class="panel"><div class="pipe-head"><h2>Contacts (${shown.length})</h2>${canC && edit !== "new" && html`<button class="link" onClick=${() => setEdit("new")}>Add contact</button>`}</div>
    ${edit === "new" && html`<${ContactForm} a=${a} done=${() => setEdit(null)} />`}
    ${shown.length ? html`<ul class="contacts">${shown.map((c) => edit === c.id ? html`<li><${ContactForm} a=${a} c=${c} done=${() => setEdit(null)} /></li>` : html`<li>
        <b>${c.name}</b>${c.role ? " – " + c.role : ""}${c.decision_maker ? html` <span class="flag dm">Decision maker</span>` : ""}
        <div class="meta">${c.role_kind}${c.phone ? html` · <a href=${"tel:" + c.phone.replace(/[^\d+]/g, "")}>${c.phone}</a>` : ""}${c.email ? " · " + c.email : ""}
          ${c.source === "research" ? html` · <${ContactSource} c=${c} a=${a} />` : c.source_note ? html` · Source: ${c.source_note}` : ""}</div>
        ${c.notes && html`<div class="meta">${c.notes}</div>`}
        ${canC && html`<div class="tla"><button class="link" onClick=${() => setEdit(c.id)}>Edit</button>
          ${c.source === "research" && !c.verified && html`<button class="link" onClick=${() => S.editContact(c.id, { verified: true }, a.id)}>Confirmed</button>`}
          <button class="link" onClick=${() => S.editContact(c.id, { hidden: true }, a.id)}>Hide</button></div>`}
      </li>`)}</ul>`
      : html`<p class="sub">No named contacts yet.${a.site.contact_text ? " Research says: " + a.site.contact_text : ""}</p>`}
    ${hidden.length > 0 && html`<details><summary class="sub">Hidden (${hidden.length})</summary><ul class="contacts">${hidden.map((c) => html`<li class="sub">${c.name}${c.role ? " – " + c.role : ""} ${canC && html`<button class="link" onClick=${() => S.editContact(c.id, { hidden: false }, a.id)}>Show</button>`}</li>`)}</ul></details>`}
    <p class="sub small">Never guess an email or phone: enter only what the contact or a public source gave you.</p>
  </section>`;
}
/* Where a research contact came from: the note the research gave for that person (NPI registry, state licence list…),
   linked to the matching source when the facility lists one; otherwise the facility's own source list. */
const CONTACT_SOURCES = [
  [/npi/i, "NPI registry", /npiregistry|npi/i],
  [/ahca/i, "Florida AHCA licence list", /healthfinder\.fl|ahca/i],
  [/\bdph\b|elicense/i, "Connecticut DPH licence list", /elicense\.ct|dph/i],
  [/\bnys\b|\bdoh\b|health\.ny/i, "New York State health dept", /health\.ny|nysdoh|profiles\.health/i],
  [/pa doh|pennsylvania/i, "Pennsylvania DOH", /pa\.gov|health\.pa/i],
  [/doximity/i, "Doximity", /doximity/i], [/webmd/i, "WebMD", /webmd/i], [/healthgrades/i, "Healthgrades", /healthgrades/i],
  [/website|practice site|our team|about/i, "the practice's website", /^(?!.*(npi|cms|webmd|doximity))/i],
];
function ContactSource({ c, a }) {
  const note = c.source_note || "";
  const hit = note && CONTACT_SOURCES.find(([rx]) => rx.test(note));
  const sources = (a.site && a.site.sources) || [];
  const link = hit && sources.find((x) => hit[2].test(x));
  const npi = link && /npi/i.test(hit[1]) && (link.match(/\b(\d{10})\b/) || [])[1];
  const url = npi ? "https://npiregistry.cms.hhs.gov/provider-view/" + npi : link && linkify(link);
  const jump = (e) => { e.preventDefault(); const el = document.getElementById("sources-" + (a.site || {}).id); if (el) { el.parentElement.open = true; el.scrollIntoView({ block: "start" }); } };
  const where = hit ? hit[1] + (note.toLowerCase() !== hit[1].toLowerCase() ? " (" + note + ")" : "") : note;
  return html`<span class=${"csrc" + (c.verified ? " ok" : "")}>${where
      ? html`From research: ${url ? html`<a href=${url} target="_blank" rel="noopener">${where}</a>` : where}`
      : html`From research: <a href=${"#account/" + a.id} onClick=${jump}>this facility's sources</a>`}${" · " + (c.verified ? "confirmed by us" : "not yet confirmed by us")}</span>`;
}

function ContactForm({ a, c, done }) {
  const [f, setF] = useState(c ? { name: c.name, role: c.role || "", role_kind: c.role_kind || "Other", phone: c.phone || "", email: c.email || "", decision_maker: !!c.decision_maker, notes: c.notes || "", source_note: c.source_note || "" }
    : { name: "", role: "", role_kind: "Administrator", phone: "", email: "", decision_maker: false, notes: "", source_note: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF(Object.assign({}, f, { [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const save = (e) => { e.preventDefault();
    if (!f.name.trim()) return setErr("Name is required.");
    if (!f.source_note.trim()) return setErr("Say where this came from (for example: told us on the call, their website, a referral).");
    if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setErr("That email doesn't look right.");
    const rec = Object.assign({}, f, { name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() });
    if (c) S.editContact(c.id, c.source === "research" ? Object.assign(rec, { verified: true }) : rec, a.id); else S.addContact(Object.assign({ account_id: a.id }, rec));
    done(); };
  return html`<form class="cform" onSubmit=${save}>
    <div class="row"><label class="fl grow"><span>Name</span><input value=${f.name} onInput=${set("name")} /></label>
      <label class="fl grow"><span>Title / role</span><input value=${f.role} onInput=${set("role")} placeholder="e.g. Practice administrator" /></label></div>
    <div class="row"><label class="fl"><span>Kind</span><select onChange=${set("role_kind")}>${ROLE_KINDS.map((k) => html`<option value=${k} selected=${k === f.role_kind}>${k}</option>`)}</select></label>
      <label class="fl check"><span>Decision maker</span><input type="checkbox" checked=${f.decision_maker} onChange=${set("decision_maker")} /></label></div>
    <div class="row"><label class="fl grow"><span>Phone</span><input type="tel" value=${f.phone} onInput=${set("phone")} /></label>
      <label class="fl grow"><span>Email</span><input type="email" value=${f.email} onInput=${set("email")} /></label></div>
    <label class="fl"><span>Where this came from (required)</span><input value=${f.source_note} onInput=${set("source_note")} aria-required="true" placeholder="e.g. Told us on the call, 12/11 · their website · referral from Dr. X" /></label>
    <label class="fl"><span>Notes</span><input value=${f.notes} onInput=${set("notes")} /></label>
    ${err && html`<p class="late">${err}</p>`}
    <div><button class="btn primary" type="submit">Save</button><button class="link" type="button" onClick=${done}>Cancel</button></div>
  </form>`;
}

/* ---------------------------------------------------------------- sites, grouping, research card */
function Sites({ a, editable }) {
  const [pick, setPick] = useState("");
  const [err, setErr] = useState("");
  const canMerge = editable && S.can("merge_accounts");
  const R = S.R();
  if (a.kind === "corporate") return html`<section class="panel"><h2>Sites in ${a.chain.name} (${a.sites.length})</h2><p class="small"><a href=${"#chains/" + a.chain.id}>Open the chain page</a> (sites by state, flags, spellings)</p>
    <ul class="sitelist">${a.sites.map((s) => html`<li><a href=${"#account/" + s.account_id}>${s.facility}</a> <span class=${tierClass(s.tier)}>${s.tier}</span><div class="meta">${s.state} · ${shortArea(s.area)} · ${s.address_primary}</div></li>`)}</ul>
    <p class="sub small">Spellings seen in research: ${a.chain.aliases.join(" · ")}</p></section>`;
  const kids = a.children.map((id) => S.accountView(id)).filter(Boolean);
  const group = (e) => { e.preventDefault();
    const m = /SA-\d{5}/.exec(pick); if (!m) return setErr("Pick an account from the list.");
    const pid = m[0]; if (pid === a.id) return setErr("That's this account.");
    const p = S.accountView(pid); if (!p || p.parent_account_id) return setErr("Pick a top-level account (not one already grouped under another).");
    S.setAccount(a.id, { parent_account_id: pid }); setPick(""); setErr(""); };
  return html`<section class="panel"><h2>${kids.length ? "Sites (" + (kids.length + 1) + ")" : "Site"}</h2>
    <${ResearchCard} s=${a.site} open=${true} />
    ${a.sites.length > 1 && html`<h3>Other sites listed in the research address (${a.sites.length - 1})</h3><ul class="sitelist">${a.sites.slice(1).map((x) => html`<li>${x.address_primary} <span class="flag light">verify</span><div class="meta">${x.state} · ${shortArea(x.area)}${x.area_estimated ? " (nearest area)" : ""} · ${x.id}</div></li>`)}</ul>`}
    ${kids.map((k) => html`<details class="kid"><summary><a href=${"#account/" + k.id}>${k.name}</a> <span class="sub">${k.site.address_primary}</span>
        ${canMerge && html` <button class="link" onClick=${(e) => { e.preventDefault(); S.setAccount(k.id, { parent_account_id: "" }); }}>Ungroup</button>`}</summary><${ResearchCard} s=${k.site} /></details>`)}
    ${a.parent_account_id ? html`<p class="small">Grouped under <a href=${"#account/" + a.parent_account_id}>${S.accountView(a.parent_account_id).name}</a>. ${canMerge && html`<button class="link" onClick=${() => S.setAccount(a.id, { parent_account_id: "" })}>Ungroup</button>`}</p>`
      : canMerge && !kids.length ? html`<details><summary class="small">Group this site under a parent account…</summary>
        <form class="row" onSubmit=${group}><label class="fl grow"><span>Parent account</span><input list="acct-list" value=${pick} onInput=${(e) => setPick(e.target.value)} placeholder="Type a name or SA-ID" /></label><button class="btn" type="submit">Group</button></form>
        <datalist id="acct-list">${R.accounts.filter((x) => x.kind === "facility" && x.id !== a.id).map((x) => html`<option value=${x.name + " · " + x.id} />`)}</datalist>
        ${err && html`<p class="late small">${err}</p>`}
        <p class="sub small">One practice with several sites: group them so they share one pipeline, one owner and one timeline.</p></details>` : ""}
  </section>`;
}

/* ---------------------------------------------------------------- location: Google Maps + nearest accounts */
const CLIENT_STAGES = new Set(["signed", "onboarding", "savings_verified"]);
const gmaps = (addr) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr);
const gdir = (addr) => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(addr);
function miles(a, b) {
  const R = 3958.8, rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function Nearby({ a }) {
  const [which, setWhich] = useState("prospects");
  const [n, setN] = useState(5);
  const here = a.site;
  const addr = (here.address_primary || here.address || "").replace(/\s*\(.*?\)/g, "");
  const nearest = useMemo(() => {
    if (here.lat == null) return [];
    const mine = new Set([a.id].concat(a.children, a.parent_account_id ? [a.parent_account_id] : []));
    const best = {};
    S.R().sites.forEach((s) => {
      if (s.lat == null || mine.has(s.account_id)) return;
      const d = miles(here, s);
      if (!best[s.account_id] || d < best[s.account_id].d) best[s.account_id] = { d, s };
    });
    return Object.entries(best).map(([id, x]) => ({ v: S.accountView(id), d: x.d, s: x.s })).filter((x) => x.v && x.v.kind === "facility")
      .filter((x) => which === "all" ? true : which === "clients" ? CLIENT_STAGES.has(x.v.stage) : !CLIENT_STAGES.has(x.v.stage) && !x.v.pitch_via_chain && !["lost"].includes(x.v.stage))
      .sort((x, y) => x.d - y.d);
  }, [a.id, which, version]);
  return html`<section class="panel"><h2>Location</h2>
    <p>${addr || "No address on file."}</p>
    ${addr && html`<p class="row"><a class="btn" href=${gmaps(addr)} target="_blank" rel="noopener">Open in Google Maps</a><a class="btn" href=${gdir(addr)} target="_blank" rel="noopener">Directions</a></p>`}
    <div class="pipe-head"><h3>Nearest ${which === "clients" ? "clients" : which === "all" ? "accounts" : "prospects"}</h3>
      <div class="seg">${[["prospects", "Prospects"], ["clients", "Clients"], ["all", "All"]].map(([k, l]) => html`<label class=${which === k ? "on" : ""}><input type="radio" name="nearby" checked=${which === k} onChange=${() => { setWhich(k); setN(5); }} />${l}</label>`)}</div></div>
    ${here.lat == null ? html`<p class="sub">No map position for this address yet.</p>`
      : !nearest.length ? html`<p class="sub">${which === "clients" ? "No clients yet (accounts at Membership signed or later)." : "None found."}</p>`
      : html`<ol class="near">${nearest.slice(0, n).map((x) => html`<li><span class="mi">${x.d < 0.5 ? "<0.5" : x.d.toFixed(x.d < 10 ? 1 : 0)} mi</span>
          <div><a href=${"#account/" + x.v.id}>${x.v.name}</a> <span class=${tierClass(x.v.tier)}>${x.v.tier}</span>
          <div class="meta">${x.s.city || shortArea(x.v.area)} · ${x.v.stage ? SA.stageName(x.v.stage, x.v.new_build) : x.v.via ? "via " + x.v.via : "—"}${x.v.owner_id ? " · " + userName(x.v.owner_id) : ""}
            · <a href=${gmaps((x.s.address_primary || x.s.address).replace(/\s*\(.*?\)/g, ""))} target="_blank" rel="noopener">map</a></div></div></li>`)}</ol>
        ${nearest.length > n && html`<button class="link" onClick=${() => setN(n + 5)}>Show 5 more</button>`}`}
    <p class="sub small">Distances are straight-line from ZIP-code centres, so approximate. Good for planning a visit day.</p>
  </section>`;
}

function MedVol({ m }) {
  const mix = [["pad", "PAD"], ["vein", "vein"], ["dialysis", "dialysis access"], ["embo", "embolization"]].filter(([k]) => m[k]).map(([k, l]) => m[k].toLocaleString() + " " + l);
  return html`<span><b>${m.total.toLocaleString()}</b> services${mix.length ? " (" + mix.join(", ") + ")" : m.detail ? " (" + m.detail + ")" : ""}${m.doctors ? " · " + m.doctors + " doctor" + (m.doctors > 1 ? "s" : "") : ""}</span> <span class="sub small">${m.year || ""} · ${m.source}</span>`;
}

function AreaNotes({ a }) {
  const keys = [...new Set(a.all_sites.filter((s) => s.kind === "primary").map((s) => s.state + "/" + s.area_slug))];
  const notes = keys.map((k) => S.R().area_notes && S.R().area_notes[k]).filter((n) => n && n.notes);
  if (!notes.length || a.kind === "corporate") return "";
  return html`<section class="panel"><details><summary><b>Area research notes</b> <span class="sub">${notes.map((n) => n.area).join(", ")}</span></summary>
    ${notes.map((n) => html`<p class="small tln">${n.notes}${n.searched_on ? html` <span class="sub">(searched ${n.searched_on})</span>` : ""}</p>`)}</details></section>`;
}

function AddAccount({ close }) {
  const R = S.R();
  const [f, setF] = useState({ facility: "", state: "", area: "", tier: "", category: "", address: "", city: "", zip: "", phone: "", website: "", contact_text: "", notes: "", source_note: "", links: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF(Object.assign({}, f, { [k]: e.target.value }, k === "state" ? { area: "" } : {}));
  const areas = (R.areas || []).filter((x) => x[0] === f.state);
  const cats = [...new Set(R.accounts.filter((a) => a.kind === "facility").map((a) => a.category))].sort();
  const twins = f.facility.trim().length >= 4 ? SA.search.query(f.facility, 4).filter((r) => r.score >= 4) : [];
  const save = async (e) => {
    e.preventDefault();
    const miss = [["facility", "the facility name"], ["state", "the state"], ["tier", "the research tier"], ["address", "the street address"], ["source_note", "where this came from"]].filter(([k]) => !f[k].trim()).map(([, l]) => l);
    if (miss.length) return setErr("Please add " + miss.join(", ") + ".");
    if (f.source_note.trim().length < 6) return setErr("Say a little more about where this came from (a website, a person, an event, a list).");
    const ar = areas.find((x) => x[1] === f.area);
    setBusy(true);
    const links = f.links.split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const { id, done } = S.addAccount({ facility: f.facility.trim(), state: f.state, area: f.area, area_slug: ar ? ar[2] : "", tier: f.tier,
      category: f.category || "Other", type: f.category || "", address: [f.address.trim(), f.city.trim(), (f.state + " " + f.zip.trim()).trim()].filter(Boolean).join(", "),
      city: f.city.trim(), zip: f.zip.trim(), phone: f.phone.trim(), website: f.website.trim(), contact_text: f.contact_text.trim(), notes: f.notes.trim(),
      source_note: f.source_note.trim(), sources: links });
    const r = await done; setBusy(false);
    if (!r.ok) return setErr(r.msg || "Couldn't save.");
    close(); location.hash = "account/" + id;
  };
  const F = (k, label, extra) => html`<label class="fl"><span>${label}</span><input value=${f[k]} onInput=${set(k)} ...${extra || {}} /></label>`;
  return html`<div class="modal" onClick=${(e) => { if (e.target.classList.contains("modal")) close(); }}><form class="modal-in addacc" onSubmit=${save}>
    <h2>Add an account</h2>
    <p class="sub small">For a prospect that isn't in the research yet. Every account says where its information came from, so the source is required.</p>
    ${F("facility", "Facility name *", { placeholder: "e.g. Riverside Vascular Center" })}
    ${twins.length > 0 && html`<div class="twins small"><b>Already in the CRM?</b> ${twins.map((t) => html`<a href=${"#account/" + t.id} onClick=${close}>${t.name}</a> <span class="sub">${t.town || ""}${t.state ? ", " + t.state : ""}</span>`).reduce((acc, x, i) => acc.concat(i ? [" · ", x] : [x]), [])}</div>`}
    <div class="row">
      <label class="fl"><span>State *</span><select onChange=${set("state")}><option value="">—</option>${["NY", "NJ", "PA", "CT", "FL"].map((x) => html`<option value=${x} selected=${f.state === x}>${x}</option>`)}</select></label>
      <label class="fl grow"><span>Area</span><select onChange=${set("area")} disabled=${!f.state}><option value="">${f.state ? "Not sure" : "Pick a state first"}</option>${areas.map((x) => html`<option value=${x[1]} selected=${f.area === x[1]}>${shortArea(x[1])}</option>`)}</select></label>
    </div>
    <div class="row">
      <label class="fl"><span>Research tier *</span><select onChange=${set("tier")}><option value="">—</option>${[["A", "A · independent vascular / IR / OBL"], ["B", "B · independent ASC"], ["C", "C · chain / hospital-owned"]].map(([k, l]) => html`<option value=${k} selected=${f.tier === k}>${l}</option>`)}</select></label>
      <label class="fl grow"><span>Type</span><select onChange=${set("category")}><option value="">—</option>${cats.map((c) => html`<option value=${c} selected=${f.category === c}>${c}</option>`)}</select></label>
    </div>
    ${F("address", "Street address *", { placeholder: "123 Main St, Suite 4" })}
    <div class="row">${F("city", "Town")}${F("zip", "ZIP", { inputmode: "numeric", maxlength: 10 })}</div>
    <div class="row">${F("phone", "Phone", { type: "tel" })}${F("website", "Website")}</div>
    ${F("contact_text", "Contact (name and role, if known)")}
    <label class="fl"><span>Where did this come from? * <small class="sub">(a person, an event, a website, a list; who told you and when)</small></span>
      <textarea rows="2" value=${f.source_note} onInput=${set("source_note")} placeholder="e.g. Met Dr. Patel at the VIVA conference, 12/12 · referral from Dr. Gelbfish · their website"></textarea></label>
    <label class="fl"><span>Source links (optional, one per line)</span><textarea rows="2" value=${f.links} onInput=${set("links")} placeholder="https://… (their site, NPI registry, a directory listing)"></textarea></label>
    ${F("notes", "Notes")}
    <p class="sub small">Never guess an email or phone: enter only what a source gave you. Accounts you add show "Added in CRM" and are not on the map until they have a location.</p>
    ${err && html`<p class="late" role="alert">${err}</p>`}
    <div class="row"><button class="btn primary" type="submit" disabled=${busy}>${busy ? "Saving…" : "Add account"}</button><button class="link" type="button" onClick=${close}>Cancel</button></div>
  </form></div>`;
}

function SourceLine({ a }) {
  if (a.kind === "corporate") return html`<p class="srcline">Source: built from ${a.sites.length} researched site${a.sites.length === 1 ? "" : "s"} of ${a.chain ? a.chain.name : "this chain"}; each site lists its own sources.</p>`;
  const s = a.site;
  if (!s || !s.id) return "";
  if (s.manual) return html`<p class="srcline">Source: <b>${s.source_note}</b> · added by ${userName(s.added_by) || "—"} on ${fmtDate((s.added_at || "").slice(0, 10))}${s.sources.length ? html` · <a href=${"#account/" + a.id} onClick=${(e) => { e.preventDefault(); const el = document.getElementById("sources-" + s.id); if (el) { el.parentElement.open = true; el.scrollIntoView({ block: "start" }); } }}>${s.sources.length} link${s.sources.length === 1 ? "" : "s"}</a>` : ""}</p>`;
  const area = (S.R().area_notes || {})[s.state + "/" + s.area_slug] || {};
  return html`<p class="srcline">Source: research list ${s.state} · ${shortArea(s.area)}${s.searched_on || area.searched_on ? " (searched " + fmtDate(s.searched_on || area.searched_on) + ")" : ""} ·
    <a href=${"#account/" + a.id} onClick=${(e) => { e.preventDefault(); const el = document.getElementById("sources-" + s.id); if (el) { el.parentElement.open = true; el.scrollIntoView({ block: "start" }); } }}>${s.sources.length} source${s.sources.length === 1 ? "" : "s"}</a>
    ${s.flags.length ? html` · <span class="flag light">${s.flags.length} to verify</span>` : ""}</p>`;
}

function ResearchCard({ s, open }) {
  const web = s.website && linkify(s.website);
  return html`<details class="rcbox" open=${open}><summary id="sources-${s.id}">${s.manual ? "Added in the CRM" : "Research"} · ${s.id}</summary><dl class="rc">
    ${s.manual && html`<dt>Where it came from</dt><dd><b>${s.source_note}</b><div class="sub small">Added by ${userName(s.added_by) || "—"} on ${fmtDate((s.added_at || "").slice(0, 10))}</div></dd>`}
    <dt>Type</dt><dd>${s.type}</dd>
    <dt>Specialties</dt><dd>${s.specialties || "—"}</dd>
    <dt>Address</dt><dd>${s.address}</dd>
    <dt>Phone</dt><dd>${s.phone}</dd>
    <dt>Website</dt><dd>${web ? html`<a href=${web} target="_blank" rel="noopener">${s.website}</a>` : s.website_status === "none_found" ? html`<span>None found</span> <span class="sub">(researched: no website)</span>` : html`<span class="sub">${s.website_note || "Not confirmed"}</span>`}</dd>
    <dt>Email</dt><dd>${s.email}</dd>
    <dt>Contact (as researched)</dt><dd>${s.contact_text}</dd>
    ${s.medicare ? html`<dt>Medicare office volume</dt><dd><${MedVol} m=${s.medicare} /></dd>` : ""}
    ${s.size_signal.length ? html`<dt>Size signal</dt><dd>${s.size_signal.join(" · ")}</dd>` : ""}
    <dt>Notes</dt><dd>${s.notes || "—"}</dd>
    ${s.chain_raw ? html`<dt>Chain (as researched)</dt><dd>${s.chain_raw}</dd>` : ""}
    <dt>Sources</dt><dd><ul class="src">${s.sources.map((x) => { const u = linkify(x); return html`<li>${u ? html`<a href=${u} target="_blank" rel="noopener">${x}</a>` : x}</li>`; })}</ul></dd>
    <dt>From</dt><dd class="sub">${s.source_file}${s.searched_on ? " · searched " + s.searched_on : ""}</dd>
  </dl></details>`;
}

/* ---------------------------------------------------------------- data & import page */
function download(name, text, type) {
  const b = new Blob([text], { type: type || "text/plain" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function DataPage() {
  useStore();
  const R = S.R(), D = S.D();
  const pend = S.pendingImport();
  const [msg, setMsg] = useState("");
  const ik = {}; R.issues.forEach((i) => (ik[i.kind] = (ik[i.kind] || 0) + 1));
  const n = (col) => Object.keys(D[col]).length;
  const seen = D.meta.research_seen;
  return html`
    <h1>Data & import</h1>
    <div class="cols">
      <section class="panel">
        <h2>Research snapshot</h2>
        <p>Built ${R.generated_at.replace("T", " ")} by <code>dashboard/tools/import_research.py</code> from ${R.counts.areas} areas (every <code>prospects.json</code>, plus Brooklyn's spreadsheet).</p>
        <table class="kv"><tbody>
          <tr><td>Facilities (one per research row)</td><td>${R.counts.sites - (R.counts.extra_sites || 0)}</td></tr>
          <tr><td>Extra sites taken from research addresses</td><td>${R.counts.extra_sites || 0}</td></tr>
          <tr><td>Accounts (one per site + one corporate account per chain)</td><td>${R.counts.accounts}</td></tr>
          <tr><td>Chains (parents, from ${new Set(R.sites.map((s) => s.chain_raw).filter(Boolean)).size} spellings)</td><td>${R.counts.chains}</td></tr>
          <tr><td>Contacts split from research text</td><td>${R.counts.research_contacts}</td></tr>
          <tr><td>Data-quality items</td><td>${R.counts.issues}</td></tr>
        </tbody></table>
        <p class="sub">${Object.entries(ik).sort((x, y) => SA.ISSUE_KINDS[x[0]].rank - SA.ISSUE_KINDS[y[0]].rank).map(([k, c]) => SA.ISSUE_KINDS[k].name + " " + c).join(" · ")}</p>
        <h2>Import latest</h2>
        ${pend ? html`${pend.first ? html`<p>First import: <b>${R.counts.sites - (R.counts.extra_sites || 0)}</b> facilities (plus ${R.counts.extra_sites || 0} extra sites listed in their addresses). Days-in-stage start counting from the day you import.</p>`
              : html`<p><b>${pend.added.length}</b> new facilities, <b>${pend.changed.length}</b> with refreshed research${pend.gone.length ? html`, <b>${pend.gone.length}</b> no longer in the research files (kept, never deleted)` : ""}.</p>
            ${pend.added.length ? html`<details><summary>New (${pend.added.length})</summary><ul class="mini">${pend.added.slice(0, 200).map((s) => html`<li>${s.id} ${s.facility} <span class="sub">${s.state} · ${shortArea(s.area)}</span></li>`)}</ul></details>` : ""}
            ${pend.changed.length ? html`<details><summary>Changed (${pend.changed.length})</summary><ul class="mini">${pend.changed.slice(0, 200).map((s) => html`<li>${s.id} ${s.facility}</li>`)}</ul></details>` : ""}`}
            <p class="sub">Stage, owner, priority, notes, contacts you added and activity are never touched: they are keyed by the permanent IDs.</p>
            <button class="btn primary" disabled=${!S.can("run_import") || !S.ready() || msg === "Saving…"} onClick=${async () => { setMsg("Saving…"); const r = await S.acceptImport(); setMsg(r.ok ? "Saved: " + (R.counts.sites - (R.counts.extra_sites || 0)).toLocaleString() + " facilities confirmed (plus " + (R.counts.extra_sites || 0) + " extra sites)." : r.msg || "Couldn't save."); }}>Confirm import</button>${!S.can("run_import") ? html` <span class="sub">Your role can't run imports.</span>` : !S.ready() ? html` <span class="sub">Waiting for the shared data to load…</span>` : ""}`
          : html`<p class="okbox"><b>Confirmed.</b> ${(R.counts.sites - (R.counts.extra_sites || 0)).toLocaleString()} facilities (plus ${R.counts.extra_sites || 0} extra sites) from the research snapshot of ${fmtDate(R.generated_at.slice(0, 10))}${seen && seen.at ? html`, confirmed ${fmtDate(seen.at.slice(0, 10))} by ${userName(seen.by)}` : ""}${S.mode() === "shared" ? ", saved in the team's shared data" : ", saved in this browser"}.</p>`}
        <p class="sub">Permanent IDs live in <code>dashboard/data/id_map.json</code>: SA-xxxxx accounts, SI-xxxxx sites, CH-xxxx chains.</p>
        ${msg && html`<p class=${/^Couldn't/.test(msg) ? "late" : "ok"} role="status">${msg}</p>`}
      </section>
      <section class="panel">
        <h2>Where changes are saved</h2>
        ${S.mode() === "shared" ? html`<p><b>Shared store</b> (${S.sharedStatus()}): everyone on the team who opens this page sees the same accounts, stages and activity.</p>`
          : html`<p><b>This browser only.</b> Open the claude.ai link to work in the shared store.</p>`}
        <p class="sub">${n("activities")} activities · ${n("stage_changes")} stage changes · ${n("accounts")} accounts edited · ${n("contacts")} contacts added · ${S.auditEntries().length} logged changes</p>
        <h2>Export</h2>
        <p>One table per entity, ready for Excel or a Base44 import.</p>
        ${S.can("export") ? html`
          <div class="exp">${Object.entries(S.exportTables()).map(([name, rows]) => html`<div><b>${name}</b> <span class="sub">${rows.length}</span>
            <button class="link" onClick=${() => saveFile(name + ".csv", "﻿" + S.toCSV(rows), "text/csv")}>CSV</button>
            <button class="link" onClick=${() => saveFile(name + ".json", JSON.stringify(rows, null, 1), "application/json")}>JSON</button></div>`)}</div>
          <p><button class="btn" onClick=${() => saveFile("sa_crm_rep_data_" + S.today() + ".json", JSON.stringify(D), "application/json")}>Export all rep data</button>
            ${S.can("manage_users") && html`<label class="btn">Restore from file<input type="file" accept=".json" hidden onChange=${async (e) => { const t = await e.target.files[0].text(); try { const k = await S.restore(JSON.parse(t)); setMsg("Restored " + k + " records."); } catch (err) { setMsg("That file isn't a rep-data export."); } }} /></label>`}</p>
          <p class="sub">Inside claude.ai you'll be asked to confirm each file before it saves.</p>`
          : html`<p class="sub">Your role can't export.</p>`}
        ${S.mode() === "local" && html`<p><button class="btn danger" onClick=${() => { if (msg === "Press again to wipe") { S.resetLocal(); setMsg("Wiped."); } else setMsg("Press again to wipe"); }}>Wipe this browser's data</button></p>`}
      </section>
    </div>`;
}

/* ---------------------------------------------------------------- Chains */
const CHAINS_KEY = "sa_crm_chains_f";
function ChainsPage({ id }) {
  useStore();
  if (id) return html`<${ChainDetail} id=${id} key=${id} />`;
  const R = S.R(), res = S.D().issue_resolutions;
  const [f, setF] = useState(() => { try { return Object.assign({ q: "", states: [], multi: false, sort: "sites" }, JSON.parse(localStorage.getItem(CHAINS_KEY) || "{}")); } catch (e) { return { q: "", states: [], multi: false, sort: "sites" }; } });
  const upd = (p) => { const n = Object.assign({}, f, p); setF(n); try { localStorage.setItem(CHAINS_KEY, JSON.stringify(n)); } catch (e) {} };
  const rows = useMemo(() => R.chains.map((c) => {
    const corp = S.accountView(c.account_id);
    const flags = c.site_ids.flatMap((s) => (S.IX().issuesBySite[s] || []).filter((i) => i.kind.startsWith("chain_") && !res[i.id]));
    const own = c.site_ids.map((s) => S.IX().site[s]).filter(Boolean).map((s) => S.accountView(s.account_id)).filter(Boolean);
    return { c, corp, flags: flags.length, worked: own.filter((a) => a.opp && a.stage && a.stage !== "targeted").length };
  }), [version]);
  const q = f.q.trim().toLowerCase();
  const list = rows.filter(({ c }) => (!q || c.name.toLowerCase().includes(q) || c.aliases.some((x) => x.toLowerCase().includes(q)))
      && (!f.states.length || f.states.some((s) => c.states.includes(s))) && (!f.multi || c.states.length > 1))
    .sort((x, y) => f.sort === "name" ? x.c.name.localeCompare(y.c.name) : f.sort === "states" ? y.c.states.length - x.c.states.length || y.c.site_ids.length - x.c.site_ids.length : f.sort === "flags" ? y.flags - x.flags : y.c.site_ids.length - x.c.site_ids.length || x.c.name.localeCompare(y.c.name));
  return html`
    <div class="page-head"><div><h1>Chains</h1><p class="sub">${R.chains.length} chains and corporate groups from the research · ${R.chains.filter((c) => c.states.length > 1).length} in more than one state</p></div></div>
    <div class="filters">
      <label class="fl"><span>Search</span><input id="ch-q" type="search" placeholder="Chain name" value=${f.q} onInput=${(e) => upd({ q: e.target.value })} /></label>
      <${MultiSel} id="ch-state" label="State" value=${f.states} onChange=${(x) => upd({ states: x })} opts=${["NY", "NJ", "PA", "CT", "FL"]} />
      <label class="fl"><span>Sort</span><select id="ch-sort" onChange=${(e) => upd({ sort: e.target.value })}>${[["sites", "Most sites"], ["states", "Most states"], ["flags", "Open flags"], ["name", "Name"]].map(([k, l]) => html`<option value=${k} selected=${f.sort === k}>${l}</option>`)}</select></label>
      <label class="fl check"><span>In several states</span><input type="checkbox" checked=${f.multi} onChange=${(e) => upd({ multi: e.target.checked })} /></label>
    </div>
    <section class="panel">
      <p class="sub small">${list.length} shown. Tier C sites (chain or hospital owned) are pitched once, through the chain's corporate account. Tier A and B sites in a chain keep their own pipeline.</p>
      <div class="scroll"><table class="kvt chains">
        <thead><tr><th>Chain</th><th>Sites</th><th>States</th><th>Tiers</th><th>Corporate account</th><th>Sites being worked</th><th>Flags</th></tr></thead>
        <tbody>${list.map(({ c, corp, flags, worked }) => html`<tr>
          <td><a href=${"#chains/" + c.id}><b>${c.name}</b></a>${c.aliases.length > 1 ? html`<div class="sub small">${c.aliases.length} spellings in research</div>` : ""}</td>
          <td>${c.site_ids.length}</td><td>${c.states.join(", ")}</td>
          <td>${c.tiers.map((t) => html`<span class=${tierClass(t)}>${t}</span> `)}</td>
          <td>${corp ? html`${corp.opp ? html`<${StagePill} a=${corp} />` : html`<span class="sub small">pitched site by site</span>`}${corp.owner_id ? html` <span class="sub small">${userName(corp.owner_id)}</span>` : ""}` : "—"}</td>
          <td>${worked || ""}</td>
          <td>${flags ? html`<span class="flag">${flags}</span>` : ""}</td></tr>`)}</tbody>
      </table></div>
    </section>`;
}
function ChainDetail({ id }) {
  useStore();
  const IX = S.IX(), c = IX.chain[id], res = S.D().issue_resolutions;
  const [byState, setByState] = useState(true);
  if (!c) return html`<section class="later"><h1>Chain not found</h1><p><a href="#chains">Back to chains</a></p></section>`;
  const corp = S.accountView(c.account_id);
  const sites = c.site_ids.map((s) => IX.site[s]).filter(Boolean).map((s) => ({ s, a: S.accountView(s.account_id) })).filter((x) => x.a);
  const flags = c.site_ids.flatMap((s) => (IX.issuesBySite[s] || []).filter((i) => i.kind.startsWith("chain_") && !res[i.id]).map((i) => ({ i, s: IX.site[s] })));
  const groups = byState ? c.states.map((st) => [st, sites.filter((x) => x.s.state === st)]) : [["", sites]];
  const viaChain = sites.filter((x) => x.a.pitch_via_chain).length;
  return html`
    <p class="crumb"><a href="#chains">Chains</a> ›</p>
    <div class="page-head"><div><h1>${c.name}</h1>
      <p class="sub">${sites.length} site${sites.length === 1 ? "" : "s"} · ${c.states.join(", ")} · ${c.areas.length} area${c.areas.length === 1 ? "" : "s"} · research tiers ${c.tiers.join(", ")} · ${c.id}</p></div></div>
    <div class="dgrid simple">
      <section class="panel">
        <h2>Corporate account</h2>
        ${!corp ? html`<p class="sub">None.</p>` : html`
          <p><a href=${"#account/" + corp.id}><b>${corp.name}</b></a> <span class="sub small">${corp.id}</span></p>
          ${corp.opp ? html`<p><${StagePill} a=${corp} /> · ${corp.owner_id ? userName(corp.owner_id) : "Unowned"} · ${corp.priority}${corp.days_in_stage != null ? " · " + corp.days_in_stage + " days in stage" : ""}</p>
            ${corp.next_step ? html`<p class="small">Next: ${corp.next_step} <span class=${corp.next_due ? "late" : "sub"}>${fmtDate(corp.next_step_date)}</span></p>` : ""}
            <p class="small">${viaChain} tier C site${viaChain === 1 ? " is" : "s are"} pitched through this account.</p>`
          : html`<p class="small">No tier C sites, so this chain has no corporate pitch: each site keeps its own pipeline.</p>`}
          <p><a class="btn" href=${"#account/" + corp.id}>Open corporate account</a></p>`}
        ${c.aliases.length > 1 && html`<h3>Spellings in the research</h3><ul class="small">${c.aliases.map((x) => html`<li>${x}</li>`)}</ul>`}
      </section>
      <section class="panel">
        <h2>Open chain flags (${flags.length})</h2>
        ${!flags.length ? html`<p class="sub small">None.</p>` : html`<ul class="issues">${flags.map(({ i, s }) => html`<li><span class="flag">${SA.ISSUE_KINDS[i.kind].name}</span> <a href=${"#account/" + s.account_id}>${s.facility}</a>: ${i.detail}</li>`)}</ul>
          ${S.can("resolve_quality") && html`<p class="small"><a href="#admin/quality">Resolve in Admin → Data quality</a></p>`}`}
      </section>
    </div>
    <section class="panel">
      <div class="pipe-head"><h2>Sites</h2>${c.states.length > 1 && html`<label class="fl check"><span>Group by state</span><input type="checkbox" checked=${byState} onChange=${(e) => setByState(e.target.checked)} /></label>`}</div>
      ${groups.map(([st, list]) => html`${st && byState && c.states.length > 1 ? html`<h3>${st} <span class="sub small">${list.length}</span></h3>` : ""}
        <div class="scroll"><table class="kvt chsites">
          <thead><tr><th>Site</th><th>Town</th><th>Area</th><th>Tier</th><th>Pipeline</th><th>Owner</th></tr></thead>
          <tbody>${list.map(({ s, a }) => html`<tr>
            <td><a href=${"#account/" + a.id}>${s.facility}</a>${s.kind === "extra" ? html` <span class="flag light">extra site</span>` : ""}${s.chain_unsure ? html` <span class="flag light">link unconfirmed</span>` : ""}</td>
            <td>${s.city || ""}</td><td>${shortArea(s.area)}</td><td><span class=${tierClass(s.tier)}>${s.tier}</span></td>
            <td>${a.pitch_via_chain ? html`<span class="sub small">via the chain</span>` : a.stage ? html`<${StagePill} a=${a} />` : ""}</td>
            <td>${a.owner_id ? userName(a.owner_id) : html`<span class="sub small">—</span>`}</td></tr>`)}</tbody>
        </table></div>`)}
    </section>`;
}

/* ---------------------------------------------------------------- team messages (dashboard) */
function Messages() {
  useStore();
  const me = S.me();
  const people = S.users().filter((u) => u.active && u.id !== me.id);
  const inbox = S.inbox(me.id), unread = inbox.filter((m) => !m.read_at);
  const [writing, setWriting] = useState(false);
  const [to, setTo] = useState("");
  const [text, setText] = useState("");
  const [acc, setAcc] = useState(null);
  const [accQ, setAccQ] = useState("");
  const [msg, setMsg] = useState("");
  const [showRead, setShowRead] = useState(false);
  const [showSent, setShowSent] = useState(false);
  const send = async (e) => {
    e.preventDefault();
    if (!to) return setMsg("Pick who it's for.");
    if (!text.trim()) return setMsg("Write a message first.");
    setMsg("Sending…");
    const r = await S.sendMessage(to, text, acc && acc.id);
    if (r && r.ok === false) return setMsg(r.msg);
    setMsg("Sent to " + userName(to) + ". It's on their dashboard."); setText(""); setAcc(null); setAccQ(""); setTo("");
  };
  const shown = showRead ? inbox.slice(0, 30) : unread;
  const Row = ({ m, sent }) => { const a = m.account_id && S.accountView(m.account_id); return html`<li class=${m.read_at || sent ? "" : "unread"}>
    <div class="mh"><b>${sent ? "To " + (userName(m.to) || m.to) : userName(m.from) || m.from}</b> <span class="sub small">${fmtDate(m.at.slice(0, 10))} ${fmtTime(m.at)}</span>
      ${sent ? html`<span class="sub small">${m.read_at ? "Read" : "Not read yet"}</span>` : !m.read_at ? html`<button class="link" onClick=${() => S.markRead(m.id)}>Mark read</button>` : html`<button class="link" onClick=${() => S.markRead(m.id, false)}>Mark unread</button>`}</div>
    <p class="mt">${m.text}</p>${a && html`<p class="small">About: <a href=${"#account/" + a.id} onClick=${() => !sent && !m.read_at && S.markRead(m.id)}>${a.name}</a></p>`}</li>`; };
  return html`<section class=${"panel msgs" + (unread.length ? " has" : "")}>
    <div class="pipe-head"><h2>Messages${unread.length ? html` <span class="badge">${unread.length} new</span>` : ""}</h2>
      <div class="row">${!writing && html`<button class="btn primary" type="button" onClick=${() => { setWriting(true); setMsg(""); }}>New message</button>`}</div></div>
    ${writing && html`<form class="msgform" onSubmit=${send}>
      <label class="fl"><span>To</span><select id="msg-to" onChange=${(e) => setTo(e.target.value)}><option value="" selected=${!to}>Pick a person</option>${people.map((u) => html`<option value=${u.id} selected=${to === u.id}>${u.name} · ${u.role}</option>`)}</select></label>
      <label class="fl grow"><span>Message</span><textarea id="msg-text" rows="2" maxlength="2000" value=${text} onInput=${(e) => setText(e.target.value)}></textarea></label>
      <div class="fl grow"><span>About an account (optional)</span>${acc ? html`<p><a href=${"#account/" + acc.id}>${acc.name}</a> <button class="link" type="button" onClick=${() => setAcc(null)}>Remove</button></p>`
        : html`<${SearchBox} id="msg-acc" compact value=${accQ} onInput=${setAccQ} onPick=${(r) => { setAcc({ id: r.id, name: r.name }); setAccQ(""); }} placeholder="Search an account…" />`}</div>
      <div class="row"><button class="btn primary" type="submit">Send</button><button class="link" type="button" onClick=${() => { setWriting(false); setMsg(""); }}>Close</button>${msg && html`<span class="small">${msg}</span>`}</div>
      <p class="sub small">Messages stay inside the CRM: nothing is emailed. They show on the other person's dashboard.</p>
    </form>`}
    ${!writing && msg && html`<p class="small">${msg}</p>`}
    ${!shown.length ? html`<p class="sub small">${inbox.length ? "No new messages." : "No messages yet."}</p>` : html`<ul class="mlist">${shown.map((m) => html`<${Row} m=${m} />`)}</ul>`}
    <p class="small">${inbox.length > unread.length && html`<button class="link" onClick=${() => setShowRead(!showRead)}>${showRead ? "Hide read messages" : "Show read messages (" + (inbox.length - unread.length) + ")"}</button>`}
      ${S.outbox(me.id).length > 0 && html` <button class="link" onClick=${() => setShowSent(!showSent)}>${showSent ? "Hide sent" : "Sent (" + S.outbox(me.id).length + ")"}</button>`}</p>
    ${showSent && html`<ul class="mlist">${S.outbox(me.id).slice(0, 20).map((m) => html`<${Row} m=${m} sent=${true} />`)}</ul>`}
  </section>`;
}

/* ---------------------------------------------------------------- Admin (step 7) */
const ADMIN_TABS = [["users", "People"], ["roles", "Roles & permissions"], ["settings", "Settings"], ["activity", "Activity"], ["quality", "Data quality"], ["appearance", "Appearance"]];
function AdminPage({ tab }) {
  useStore();
  tab = ADMIN_TABS.some(([k]) => k === tab) ? tab : "users";
  const body = { users: AdminUsers, roles: AdminRoles, settings: AdminSettings, activity: AdminActivity, quality: AdminQuality }[tab];
  return html`
    <div class="page-head"><div><h1>Admin</h1><p class="sub">People, permissions, settings, team activity and data checks. Every change here is logged.</p></div></div>
    <nav class="tabs" aria-label="Admin sections">${ADMIN_TABS.map(([k, n]) => html`<a href=${"#admin/" + k} class=${tab === k ? "on" : ""}>${n}</a>`)}</nav>
    ${tab === "appearance" ? html`<${Appearance} /><section class="panel appear"><h2>Session</h2><p class="small">Back to the Surgical Advantage logo screen. Click the logo to come back in.</p><button class="btn" type="button" onClick=${logOut}>Log out</button></section>`
      : html`<${body} />`}`;
}
const activeAdmins = (list) => list.filter((u) => u.active && S.can("manage_users", Object.assign({}, u, { rep_view: false })));

function AdminUsers() {
  useStore();
  const all = S.users(), roleNames = Object.keys(S.roles());
  const [open, setOpen] = useState("");
  const [nu, setNu] = useState({ name: "", role: "Rep" });
  const [err, setErr] = useState("");
  const save = (u, patch) => {
    const next = Object.assign({}, u, patch);
    const after = all.map((x) => (x.id === u.id ? next : x));
    if (!activeAdmins(after).length) return setErr("At least one active person must keep “Manage users, roles and settings”, or nobody could open Admin.");
    setErr(""); S.saveUser(next);
  };
  const add = () => {
    const name = nu.name.trim();
    if (!name) return setErr("Type a name first.");
    if (all.some((u) => u.name.toLowerCase() === name.toLowerCase())) return setErr(name + " is already on the team.");
    const used = new Set(all.map((u) => u.id).concat(["U-003"]));      // U-003 is retired, never reused
    let n = 1; while (used.has("U-" + String(n).padStart(3, "0"))) n++;
    S.saveUser({ id: "U-" + String(n).padStart(3, "0"), name, initials: name[0].toUpperCase(), role: nu.role, active: true, order: all.length + 1, overrides: {} });
    setNu({ name: "", role: "Rep" }); setErr("");
  };
  return html`<section class="panel">
    <h2>People</h2>
    <p class="sub small">The role sets what someone can do. “Exceptions” change single permissions for one person on top of their role. Nobody is deleted: switch someone off and their history stays.</p>
    ${err && html`<p class="err" role="alert">${err}</p>`}
    <div class="scroll"><table class="kvt users">
      <thead><tr><th>Name</th><th>Role</th><th>Exceptions</th><th>Active</th><th>ID</th></tr></thead>
      <tbody>${all.map((u) => { const ov = Object.keys(u.overrides || {}); return html`
        <tr class=${u.active ? "" : "off"}>
          <td><input class="nm" aria-label=${"Name of " + u.name} value=${u.name} onChange=${(e) => e.target.value.trim() && save(u, { name: e.target.value.trim(), initials: e.target.value.trim()[0].toUpperCase() })} /></td>
          <td><select aria-label=${"Role of " + u.name} onChange=${(e) => save(u, { role: e.target.value })}>${roleNames.map((r) => html`<option value=${r} selected=${u.role === r}>${r}</option>`)}</select></td>
          <td><button class="link" onClick=${() => setOpen(open === u.id ? "" : u.id)}>${ov.length ? ov.length + " exception" + (ov.length === 1 ? "" : "s") : "None"} ${open === u.id ? "▴" : "▾"}</button></td>
          <td><label class="sw"><input type="checkbox" checked=${u.active} onChange=${(e) => save(u, { active: e.target.checked })} /> ${u.active ? "Active" : "Off"}</label></td>
          <td class="sub small">${u.id}</td></tr>
        ${open === u.id && html`<tr class="exrow"><td colspan="5"><${Exceptions} u=${u} save=${save} /></td></tr>`}`; })}</tbody>
    </table></div>
    <div class="row addu">
      <label class="fl"><span>Add a person</span><input id="nu-name" placeholder="First name" value=${nu.name} onInput=${(e) => setNu({ ...nu, name: e.target.value })} onKeyDown=${(e) => e.key === "Enter" && add()} /></label>
      <label class="fl"><span>Role</span><select id="nu-role" onChange=${(e) => setNu({ ...nu, role: e.target.value })}>${roleNames.map((r) => html`<option value=${r} selected=${nu.role === r}>${r}</option>`)}</select></label>
      <button class="btn primary" type="button" onClick=${add}>Add</button>
    </div>
    <p class="sub small">There's no sign-in yet: people pick themselves under “Viewing as”. Owner lists show everyone who is active.</p>
  </section>`;
}
function Exceptions({ u, save }) {
  const rp = S.roles()[u.role] || {};
  const ov = u.overrides || {};
  const set = (k, v) => { const o = Object.assign({}, ov); if (v === "") delete o[k]; else o[k] = v === "1"; save(u, { overrides: o }); };
  return html`<div class="exc"><p class="small">${u.name} is <b>${u.role}</b>. Change single permissions for ${u.name} only:</p>
    <ul>${SA.PERMISSIONS.map((p) => html`<li><span>${p.name}</span>
      <select aria-label=${p.name + " for " + u.name} class=${p.key in ov ? "set" : ""} onChange=${(e) => set(p.key, e.target.value)}>
        <option value="" selected=${!(p.key in ov)}>As role (${rp[p.key] ? "yes" : "no"})</option>
        <option value="1" selected=${ov[p.key] === true}>Allow</option>
        <option value="0" selected=${ov[p.key] === false}>Block</option>
      </select></li>`)}</ul></div>`;
}

function AdminRoles() {
  useStore();
  const roles = S.roles(), names = Object.keys(roles);
  const [nr, setNr] = useState("");
  const [err, setErr] = useState("");
  const toggle = (r, k, on) => {
    const perms = Object.assign({}, roles[r], { [k]: on });
    if (k === "manage_users" && !on) {
      const after = S.users().map((u) => (u.role === r ? Object.assign({}, u) : u));
      const still = after.filter((u) => u.active && (u.overrides && "manage_users" in u.overrides ? u.overrides.manage_users : (u.role === r ? false : !!(roles[u.role] || {}).manage_users)));
      if (!still.length) return setErr("Someone active must keep “Manage users, roles and settings”, or nobody could open Admin.");
    }
    setErr(""); S.saveRole(r, perms);
  };
  const add = () => {
    const n = nr.trim();
    if (!n) return setErr("Type a role name first.");
    if (names.some((x) => x.toLowerCase() === n.toLowerCase())) return setErr("That role already exists.");
    S.saveRole(n, Object.assign({}, roles.Rep || {})); setNr(""); setErr("");
  };
  return html`<section class="panel">
    <h2>Roles & permissions</h2>
    <p class="sub small">Tick what each role may do. A person's own exceptions (People tab) override their role. The “Rep view” under Viewing as shows the app with the Rep role's permissions.</p>
    ${err && html`<p class="err" role="alert">${err}</p>`}
    <div class="scroll"><table class="kvt perms">
      <thead><tr><th>Permission</th>${names.map((r) => html`<th>${r}<div class="sub small">${S.users().filter((u) => u.active && u.role === r).length} people</div></th>`)}</tr></thead>
      <tbody>${SA.PERMISSIONS.map((p) => html`<tr><td>${p.name}</td>${names.map((r) => html`<td class="c"><input type="checkbox" aria-label=${p.name + ", " + r} checked=${!!roles[r][p.key]} onChange=${(e) => toggle(r, p.key, e.target.checked)} /></td>`)}</tr>`)}</tbody>
    </table></div>
    <div class="row addu"><label class="fl"><span>New role (starts as a copy of Rep)</span><input id="nr-name" placeholder="e.g. Manager" value=${nr} onInput=${(e) => setNr(e.target.value)} onKeyDown=${(e) => e.key === "Enter" && add()} /></label>
      <button class="btn" type="button" onClick=${add}>Add role</button></div>
  </section>`;
}

function AdminSettings() {
  useStore();
  const st = S.settings().stall;
  const setDays = (k, v) => { const n = Math.max(1, Math.min(365, parseInt(v, 10) || 0)); if (n && n !== st[k]) S.saveSettings({ stall: Object.assign({}, st, { [k]: n }) }); };
  return html`<section class="panel">
    <h2>Stalled after (days in a stage)</h2>
    <p class="sub small">An account is flagged “Stalled” once it has sat in a stage longer than this. Shown on the dashboard, the pipeline board and the account page.</p>
    <ul class="stallset">${SA.STAGES.map((s) => html`<li><span>${s.n}. ${SA.stageName(s.key)}</span><input type="number" min="1" max="365" aria-label=${"Days before " + s.name + " is stalled"} value=${st[s.key]} onChange=${(e) => setDays(s.key, e.target.value)} /> <span class="sub small">days${st[s.key] !== s.stall ? " (default " + s.stall + ")" : ""}</span></li>`)}</ul>
  </section>`;
}

function AdminActivity() {
  useStore();
  const [days, setDays] = useState(30);
  const [who, setWho] = useState("");
  const today = S.today(), from = addDays(today, -(days - 1));
  const users = S.users();
  const acts = Object.values(S.D().activities).filter((x) => x.date >= from);
  const moves = Object.values(S.D().stage_changes).filter((x) => (x.at || "").slice(0, 10) >= from);
  const changes = S.auditEntries().filter((e) => (e.at || "").slice(0, 10) >= from);
  const rows = users.map((u) => {
    const a = acts.filter((x) => x.by === u.id);
    return { u, by: Object.fromEntries(SA.ACTIVITY_TYPES.map((t) => [t.key, a.filter((x) => x.type === t.key).length])), total: a.length,
      moves: moves.filter((x) => x.by === u.id).length, added: changes.filter((e) => e.by === u.id && e.entity === "Account" && e.field === "added by hand").length,
      contacts: changes.filter((e) => e.by === u.id && e.entity === "Contact" && e.field === "added").length,
      edits: changes.filter((e) => e.by === u.id).length,
      last: S.auditEntries().filter((e) => e.by === u.id).reduce((m, e) => (e.at > m ? e.at : m), "") };
  });
  const log = changes.filter((e) => !who || e.by === who).sort((x, y) => y.at.localeCompare(x.at)).slice(0, 150);
  const accName = (id) => { const a = id && S.accountView(id); return a ? html`<a href=${"#account/" + a.id}>${a.name}</a>` : ""; };
  return html`<section class="panel">
    <div class="pipe-head"><h2>Team activity</h2>
      <div class="seg">${[[7, "7 days"], [30, "30 days"], [90, "90 days"]].map(([d, l]) => html`<label class=${days === d ? "on" : ""}><input type="radio" name="actdays" checked=${days === d} onChange=${() => setDays(d)} />${l}</label>`)}</div></div>
    <div class="scroll"><table class="kvt"><thead><tr><th>Person</th>${SA.ACTIVITY_TYPES.map((t) => html`<th>${t.name.replace(" (logged)", "s").replace(/([^s])$/, "$1s")}</th>`)}<th>Stage moves</th><th>Contacts added</th><th>Accounts added</th><th>All changes</th><th>Last active</th></tr></thead>
      <tbody>${rows.map((r) => html`<tr class=${r.u.active ? "" : "off"}><td><b>${r.u.name}</b> <span class="sub small">${r.u.role}</span></td>${SA.ACTIVITY_TYPES.map((t) => html`<td>${r.by[t.key]}</td>`)}
        <td>${r.moves}</td><td>${r.contacts}</td><td>${r.added}</td><td>${r.edits}</td><td>${r.last ? fmtDate(r.last.slice(0, 10)) : "—"}</td></tr>`)}</tbody></table></div>
  </section>
  <section class="panel">
    <div class="pipe-head"><h2>Change log</h2>
      <label class="fl inl"><span>Person</span><select id="log-who" onChange=${(e) => setWho(e.target.value)}><option value="" selected=${!who}>Everyone</option>${users.map((u) => html`<option value=${u.id} selected=${who === u.id}>${u.name}</option>`)}</select></label></div>
    <p class="sub small">Every edit, stage move, contact, import and admin change in the last ${days} days${log.length === 150 ? " (latest 150)" : ""}.</p>
    ${!log.length ? html`<p class="sub">Nothing in this period.</p>` : html`<ul class="dl clog">${log.map((e) => html`<li><span class="sub small">${fmtDate(e.at.slice(0, 10))} ${fmtTime(e.at)}</span>
      <div><b>${userName(e.by) || e.by}</b> · ${e.entity} ${e.field}${e.to != null && typeof e.to !== "object" && String(e.to).length < 90 ? html` → <i>${String(e.to)}</i>` : ""} ${accName(e.account_id)}</div></li>`)}</ul>`}
  </section>`;
}

const QUALITY_KINDS = ["possible_duplicate", "chain_conflict", "chain_unmapped", "chain_unsure", "status_uncertain", "website_missing", "verify"];
function AdminQuality() {
  useStore();
  const R = S.R(), IX = S.IX(), res = S.D().issue_resolutions;
  const [kind, setKind] = useState("possible_duplicate");
  const [show, setShow] = useState("open");
  const [lim, setLim] = useState(40);
  const canR = S.can("resolve_quality");
  const counts = Object.fromEntries(QUALITY_KINDS.map((k) => [k, R.issues.filter((i) => i.kind === k && !res[i.id]).length]));
  // duplicates come one row per site; show one row per group
  let list = R.issues.filter((i) => i.kind === kind && (show === "all" || (show === "open" ? !res[i.id] : !!res[i.id])));
  if (kind === "possible_duplicate") { const seen = new Set(); list = list.filter((i) => { const k = (i.group || [i.site_id]).slice().sort().join(","); if (seen.has(k)) return false; seen.add(k); return true; }); }
  const siteLink = (sid) => { const s = IX.site[sid]; if (!s) return sid; return html`<a href=${"#account/" + s.account_id}>${s.facility}</a> <span class="sub small">${s.town || ""}${s.state ? ", " + s.state : ""}</span>`; };
  const [ed, setEd] = useState(null);      // { id, status, note } while typing a note
  const resolve = (i, status, note) => {
    setEd(null);
    const ids = kind === "possible_duplicate" ? R.issues.filter((x) => x.kind === kind && (x.group || []).join() === (i.group || []).join()).map((x) => x.id) : [i.id];
    ids.forEach((id) => S.resolveIssue(id, status, note, (IX.site[i.site_id] || {}).account_id));
  };
  const fixes = R.issues.filter((i) => res[i.id] && res[i.id].status === "fixed");
  return html`<section class="panel">
    <h2>Data quality</h2>
    <p class="sub small">Problems found in the research files. Resolving them here changes only the CRM: the research files are never edited. Items marked “Fixed” go on a list for the main chat to correct at the source.</p>
    <div class="qtabs">${QUALITY_KINDS.map((k) => html`<button class=${"chip" + (kind === k ? " on" : "")} onClick=${() => { setKind(k); setLim(40); }}>${SA.ISSUE_KINDS[k].name} <b>${counts[k]}</b></button>`)}</div>
    <div class="row qshow"><div class="seg">${[["open", "Open"], ["done", "Resolved"], ["all", "All"]].map(([k, l]) => html`<label class=${show === k ? "on" : ""}><input type="radio" name="qshow" checked=${show === k} onChange=${() => setShow(k)} />${l}</label>`)}</div>
      ${fixes.length > 0 && html`<${SaveFile} label=${"Fix list for the main chat (" + fixes.length + ")"} name=${"crm_fix_list_" + S.today() + ".csv"} make=${() => "\ufeff" + S.toCSV(fixes.map((i) => ({ issue: i.id, kind: SA.ISSUE_KINDS[i.kind].name, site: i.site_id, facility: (IX.site[i.site_id] || {}).facility, state: (IX.site[i.site_id] || {}).state, area: (IX.site[i.site_id] || {}).area, problem: i.detail, what_was_done: res[i.id].note, by: userName(res[i.id].by), on: res[i.id].at.slice(0, 10) })))} type="text/csv" />`}</div>
    ${!list.length ? html`<p class="sub">Nothing here.</p>` : html`<ul class="qlist">${list.slice(0, lim).map((i) => { const r = res[i.id]; return html`<li>
      <div class="qmain">${kind === "possible_duplicate" ? html`<div class="small sub">${i.detail.replace(/ as .*$/, "")}</div><ul class="grp">${(i.group || [i.site_id]).map((sid) => html`<li>${siteLink(sid)}</li>`)}</ul>`
        : html`${siteLink(i.site_id)}<div class="small">${i.detail}</div>`}
        ${r && html`<div class="small ok-note">${r.status === "fixed" ? "Fixed" : "Not an issue"} · ${userName(r.by)} · ${fmtDate(r.at.slice(0, 10))}${r.note ? " · " + r.note : ""}</div>`}</div>
      ${canR && html`<div class="qact">${r ? html`<button class="link" onClick=${() => resolve(i, "")}>Reopen</button>`
        : ed && ed.id === i.id ? html`<form class="qnote" onSubmit=${(e) => { e.preventDefault(); resolve(i, ed.status, ed.note); }}>
            <input autofocus aria-label="Note" placeholder=${ed.status === "fixed" ? "What was done? (optional)" : "Why not an issue? (optional)"} value=${ed.note} onInput=${(e) => setEd({ ...ed, note: e.target.value })} />
            <button class="btn primary" type="submit">Save</button><button class="link" type="button" onClick=${() => setEd(null)}>Cancel</button></form>`
        : html`<button class="btn" onClick=${() => setEd({ id: i.id, status: "fixed", note: "" })}>Fixed</button><button class="btn" onClick=${() => setEd({ id: i.id, status: "not_an_issue", note: "" })}>Not an issue</button>`}</div>`}
    </li>`; })}</ul>
    ${list.length > lim && html`<button class="link" onClick=${() => setLim(lim + 80)}>Show more (${list.length - lim} left)</button>`}`}
    ${!canR && html`<p class="sub small">Your role can see these but not resolve them.</p>`}
  </section>`;
}

/* A file the viewer can save: inside claude.ai through the downloads capability, elsewhere as a normal download. */
let dlNs;
const downloadsNs = () => (dlNs = dlNs || (window.claude && window.claude.use ? window.claude.use("downloads").catch(() => null) : Promise.resolve(null)));
async function saveFile(name, text, type) {
  const ns = await downloadsNs();
  if (ns) {
    try { await ns.save({ filename: name, data: new Blob([text], { type: type || "text/plain" }) }); return { ok: true }; }
    catch (e) { return { ok: false, msg: e && e.code === "declined" ? "Not saved." : "Couldn't save: " + ((e && e.message) || "unavailable here") }; }
  }
  download(name, text, type); return { ok: true };
}
function SaveFile({ label, name, make, type, cls }) {
  const [m, setM] = useState("");
  return html`<span class="savefile"><button class=${cls || "btn"} type="button" onClick=${async () => { setM(""); const r = await saveFile(name, make(), type); if (!r.ok) setM(r.msg); }}>${label}</button>${m && html` <span class="sub small">${m}</span>`}</span>`;
}

/* ---------------------------------------------------------------- boot */
const root = document.getElementById("app");
S.boot().then(() => { root.textContent = ""; render(html`<${App} />`, root); }).catch((e) => { root.textContent = "Could not load the research data: " + e.message; });
}
