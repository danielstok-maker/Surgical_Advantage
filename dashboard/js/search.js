/* Spelling-tolerant search over every account (facility name, contact and doctor names, town, address, chain, phone).
   Small and local: a word index plus a bounded edit distance (with transpositions). No external service. */
(function () {
  const S = () => SA.store;
  const FIELD_W = { name: 1, contact: 0.85, chain: 0.75, town: 0.8, address: 0.6, other: 0.5 };
  const STOP = new Set(["the", "of", "and", "llc", "pc", "pllc", "inc", "pa", "md", "do", "dr", "at", "for", "a", "an", "in", "co", "corp", "ltd", "p", "l"]);
  const norm = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "");
  const words = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w));

  let IDX = null, builtAt = -1;
  function build() {
    const R = S().R(), D = S().D();
    const n = Object.keys(D.contacts).length + Object.keys(D.contact_edits).length + "|" + R.accounts.length;
    if (IDX && builtAt === n) return IDX;
    const vocab = new Map();          // word -> Map(accountId -> best field weight)
    const docs = new Map();           // accountId -> {name, town, phones, hay}
    const add = (w, id, wt) => { let m = vocab.get(w); if (!m) vocab.set(w, (m = new Map())); if ((m.get(id) || 0) < wt) m.set(id, wt); };
    R.accounts.forEach((a) => {
      const sites = a.site_ids.map((s) => S().IX().site[s]).filter(Boolean);
      const s0 = sites[0] || {};
      const contacts = S().contactsFor(a.id).filter((c) => !c.hidden).map((c) => c.name);
      const chain = a.chain_id ? (S().IX().chain[a.chain_id] || {}).name : "";
      const fields = { name: a.name, contact: contacts.join(" ") + " " + (s0.contact_text || ""), chain: chain || "",
                       town: sites.map((s) => s.city).join(" "), address: sites.map((s) => s.address_primary).join(" "), other: a.id + " " + a.category + " " + (s0.specialties || "") };
      Object.entries(fields).forEach(([f, txt]) => words(txt).forEach((w) => add(w, a.id, FIELD_W[f])));
      const phones = sites.map((s) => (s.phone || "").replace(/\D/g, "")).join(" ");
      docs.set(a.id, { id: a.id, name: a.name, town: s0.city || "", state: a.state || s0.state || "", tier: a.tier, kind: a.kind,
                       hay: norm(Object.values(fields).join(" ")), phones });
    });
    IDX = { vocab, docs, vlist: [...vocab.keys()] };
    builtAt = n;
    return IDX;
  }

  // Damerau-Levenshtein distance, giving up once it is over `max`
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const n = a.length, m = b.length;
    let p2 = null, p = Array.from({ length: m + 1 }, (_, j) => j);
    for (let i = 1; i <= n; i++) {
      const c = [i]; let best = i;
      for (let j = 1; j <= m; j++) {
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c.push(v); if (v < best) best = v;
      }
      if (best > max) return max + 1;
      p2 = p; p = c;
    }
    return p[m];
  }
  const allowed = (w) => (w.length <= 3 ? 0 : w.length <= 5 ? 1 : 2);

  // For one typed word: candidate index words with a score (exact 3, prefix 2.4, one typo 2, two typos 1.2)
  function expand(q, idx) {
    const out = new Map();
    const max = allowed(q);
    for (const w of idx.vlist) {
      let sc = 0;
      if (w === q) sc = 3;
      else if (q.length >= 2 && w.startsWith(q)) sc = 2.4;
      else if (max) {
        const head = w.length > q.length + 1 ? w.slice(0, q.length) : w;   // a typo inside a word still being typed
        const d = Math.min(dist(q, w, max), q.length >= 4 ? dist(q, head, 1) + 0.5 : 9);
        if (d <= max) sc = d <= 1 ? 2 : 1.2;
      }
      if (sc) out.set(w, sc);
    }
    return out;
  }

  /* Returns [{id, name, town, state, tier, kind, score, fuzzy, hit}] best first. fuzzy = a typo was needed. */
  function query(text, limit) {
    const idx = build();
    const raw = norm(text).trim();
    if (!raw) return [];
    const digits = raw.replace(/\D/g, "");
    const scores = new Map(), fuzzy = new Map(), hitWord = new Map();
    if (digits.length >= 4 && digits.length >= raw.replace(/\s/g, "").length - 2) {          // a phone number
      idx.docs.forEach((d) => { if (d.phones.includes(digits)) scores.set(d.id, 5); });
    } else {
      const qs = words(raw).length ? words(raw) : [raw];
      const per = qs.map((q) => expand(q, idx));
      const need = qs.length <= 2 ? qs.length : qs.length - 1;     // long queries may miss one word
      const acc = new Map();
      per.forEach((cands, qi) => {
        const seen = new Map();
        cands.forEach((sc, w) => idx.vocab.get(w).forEach((wt, id) => {
          const v = sc * wt;
          const cur = seen.get(id);
          if (!cur || v > cur.v) seen.set(id, { v, fz: sc < 2.4, w });
        }));
        seen.forEach((x, id) => {
          const a = acc.get(id) || { n: 0, s: 0, fz: false, w: [] };
          a.n++; a.s += x.v; a.fz = a.fz || x.fz; a.w.push(x.w); acc.set(id, a);
        });
      });
      acc.forEach((a, id) => {
        if (a.n < need) return;
        let s = a.s;
        const d = idx.docs.get(id);
        if (d.hay.includes(raw)) s += 3;                            // the whole phrase appears
        if (norm(d.name).startsWith(raw)) s += 2;
        scores.set(id, s); fuzzy.set(id, a.fz); hitWord.set(id, a.w);
      });
    }
    const res = [...scores.entries()].map(([id, score]) => Object.assign({}, idx.docs.get(id), { score, fuzzy: !!fuzzy.get(id), hit: hitWord.get(id) || [] }))
      .sort((x, y) => y.score - x.score || (x.kind === "corporate") - (y.kind === "corporate") || x.name.localeCompare(y.name));
    return limit ? res.slice(0, limit) : res;
  }

  SA.search = { query, invalidate() { IDX = null; } };
})();
