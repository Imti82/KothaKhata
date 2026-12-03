(() => {
  const app = document.getElementById("app");
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const cfg = window.APP_CONFIG || {};
  const ready = !!cfg.SUPABASE_URL && !!cfg.SUPABASE_KEY &&
    !cfg.SUPABASE_URL.includes("YOUR-") && !cfg.SUPABASE_KEY.includes("YOUR_");
  const sb = ready ? supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY) : null;

  const S = {
    user: null, shops: [], shopId: localStorage.getItem("shop"),
    voice: localStorage.getItem("voiceLang") || lang, led: { month: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()).slice(0, 7), type: "all", cat: "all", acct: "business", rows: [], busy: false, err: "" }, D: { seg: "dues", contacts: [], dues: [], invoices: [], open: {}, form: null, pay: null, inv: null, view: null, items: [], busy: false, err: "" }, C: { date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()), existing: null, history: [], calc: { opening: 0, cin: 0, cout: 0, expected: 0, since: null }, counted: "", note: "", edit: false, busy: false, err: "" }, T: { invites: [], budgets: {}, staff: [], log: [], busy: false, err: "" }, tab: "home", add: { text: "", entries: null, busy: false, err: "", src: "text", listening: false, saved: 0 }, mode: "login", msg: "", team: [], invite: "", loading: false
  };

  /* ---------- theme and language ---------- */
  const setTheme = (v) => {
    document.documentElement.dataset.theme = v;
    localStorage.setItem("theme", v);
  };
  setTheme(localStorage.getItem("theme") ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  document.documentElement.lang = lang;

  const setLang = (l) => {
    lang = l;
    localStorage.setItem("lang", l);
    document.documentElement.lang = l;
    if (S.user) sb.from("profiles").update({ language: l }).eq("id", S.user.id).then(() => {});
    render();
  };

  /* ---------- small view helpers ---------- */
  // Logo: a ledger page that speaks. Flat, one color, no tile.
  const LOGO = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5h16a3 3 0 013 3v13a3 3 0 01-3 3h-8l-5 4v-4H7a3 3 0 01-3-3V8a3 3 0 013-3z"/><path d="M11 9v11M15 11h7M15 16h5"/></svg>`;

  // One icon set: 18px, 1.5 stroke, takes the text color
  const ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
    add: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    ledger: '<path d="M5 3h12a2 2 0 012 2v16H7a2 2 0 01-2-2V3zM9 8h6M9 12h6"/>',
    paste: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/>',
    dues: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3zM9 8h6M9 12h6"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    cash: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>',
    team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M17 11a3 3 0 100-6M18 14c2.4.5 3.5 2.6 3.5 5"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    prev: '<path d="M15 6l-6 6 6 6"/>',
    next: '<path d="M9 6l6 6-6 6"/>'
  };
  const ic = (n, size = 18) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

  const bar = () => `
    <header class="bar">
      <span class="logo">${LOGO}<span>${t("app")}</span></span>
      <span class="bar-end">
        ${S.user && S.shops.length > 1 ? `
          <select id="shopPick" class="shop-pick" aria-label="${t("shop")}">
            ${S.shops.map((x) => `<option value="${x.id}" ${x.id === S.shopId ? "selected" : ""}>${esc(x.name)}</option>`).join("")}
          </select>` : ""}
        <span class="seg sm" role="group" aria-label="Language">
          <button data-act="lang" data-v="bn" aria-pressed="${lang === "bn"}">বাংলা</button>
          <button data-act="lang" data-v="en" aria-pressed="${lang === "en"}">EN</button>
        </span>
        <button class="icon-btn" data-act="theme" aria-label="${t("theme")}" title="${t("theme")}">${ic(document.documentElement.dataset.theme === "dark" ? "sun" : "moon")}</button>
        ${S.user ? `<button class="icon-btn" data-act="logout" aria-label="${t("logout")}" title="${t("logout")}">${ic("logout")}</button>` : ""}
      </span>
    </header>`;

  const shell = (inner) => { app.innerHTML = bar() + inner; };
  const setMsg = (m) => { S.msg = m; const el = $("#msg"); if (el) el.textContent = m; };
  const curShop = () => S.shops.find((s) => s.id === S.shopId);

  /* ---------- screens ---------- */
  function render() {
    if (!ready) return shell(`<main class="wrap"><section class="card"><h2>${t("app")}</h2><p>${t("setup")}</p></section></main>`);
    if (S.loading) return shell(`<main class="wrap"><p class="muted">${t("loading")}</p></main>`);
    if (!S.user) return authView();
    if (!S.shops.length) return onboardView();
    return mainView();
  }

  function authView() {
    const su = S.mode === "signup";
    shell(`
      <main class="wrap">
        <div class="brand"><div class="mark">${LOGO}</div><h1>${t("app")}</h1><p>${t("tagline")}</p></div>
        <form class="card" data-form="auth">
          ${su ? `<label>${t("name")}<input name="name" required maxlength="100" autocomplete="name"></label>` : ""}
          <label>${t("email")}<input name="email" type="email" required autocomplete="email"></label>
          <label>${t("password")}<input name="password" type="password" required minlength="6"
            autocomplete="${su ? "new-password" : "current-password"}"></label>
          <button class="btn primary">${su ? t("signup") : t("login")}</button>
          <p class="msg" id="msg" role="alert">${esc(S.msg)}</p>
          <p class="alt">${su ? t("haveAccount") : t("noAccount")}
            <a href="#" data-act="swap">${su ? t("login") : t("signup")}</a></p>
        </form>
      </main>`);
  }

  function onboardView() {
    shell(`
      <main class="wrap">
        <div class="brand"><h1>${t("welcome")}</h1><p>${t("welcomeSub")}</p></div>
        <form class="card" data-form="create">
          <h2>${t("createShop")}</h2>
          <label>${t("shopName")}<input name="name" required maxlength="100"></label>
          <button class="btn primary">${t("create")}</button>
        </form>
        <form class="card" data-form="join">
          <h2>${t("joinShop")}</h2>
          <label>${t("code")}<input name="code" required maxlength="20" autocapitalize="off" autocomplete="off"></label>
          <button class="btn">${t("join")}</button>
          <p class="msg" id="msg" role="alert">${esc(S.msg)}</p>
        </form>
      </main>`);
  }

  function mainView() {
    const shop = curShop();
    const isOwner = shop.role === "owner";
    const nav = ["home", "add", "ledger", "dues", "cash", "team"].map((k) => `
      <button data-act="tab" data-v="${k}" ${S.tab === k ? 'aria-current="page"' : ""}>
        ${ic(k)}<span>${t(k)}</span>
      </button>`).join("");

    let body;
    if (S.tab === "home") {
      body = dash() + `
        <section class="card">
          <h2>${esc(shop.name)}</h2>
          <p class="muted">${t("yourRole")}: ${t("role_" + shop.role)}</p>
        </section>`;
    } else if (S.tab === "add") {
      body = addView(shop);
    } else if (S.tab === "ledger") {
      body = ledgerView(shop);
    } else if (S.tab === "cash") {
      body = cashView(shop);
    } else if (S.tab === "dues") {
      body = duesView(shop);
    } else {
      body = teamView(shop);
    }
    shell(`<main class="wrap app ${S.tab}">${body}</main><nav class="nav">${nav}</nav>`);
  }

  /* ---------- add entry (Stage 3) ---------- */
  const TYPES = ["income", "expense"];
  const CATS = ["sales", "rent_received", "service_income", "other_income", "rent", "utility",
    "repair", "inventory", "salary", "transport", "food", "transfer", "other"];
  const WALLETS = ["cash", "bkash", "nagad", "rocket", "bank", "other"];
  const ACCTS = ["business", "personal"];
  const freshAdd = (extra = {}) => ({ heard: "", text: "", entries: null, busy: false, err: "", src: "text", listening: false, saved: 0, ...extra });

  function addView(shop) {
    if (shop.role === "viewer")
      return `<section class="card"><h2>${t("add")}</h2><p class="muted">${t("viewerNoAdd")}</p></section>`;
    const A = S.add;
    if (A.entries) return confirmView();
    return `<section class="card">
      <div class="add-head"><h2>${t("addTitle")}</h2><p class="muted">${t("addHint")}</p></div>
      <div class="mic-wrap">
        <button class="mic-btn ${A.listening ? "on" : ""}" data-act="mic" ${A.busy ? "disabled" : ""} aria-label="${A.listening ? t("listening") : t("speak")}">${ic(A.listening ? "stop" : "mic", 32)}</button>
        <span class="mic-cap" aria-live="polite">${A.busy ? t("thinking") : A.listening ? t("listening") : t("speak")}</span>
      </div>
      ${A.saved ? `<p class="ok">${t("saved")}: ${A.saved}</p>` : ""}
      <textarea id="addText" rows="3" maxlength="2000" placeholder="${esc(t("addExample"))}">${esc(A.text)}</textarea>
      <div class="btns"><button class="btn primary" data-act="parse" ${A.busy ? "disabled" : ""}>${A.busy ? t("thinking") : t("parse")}</button>
        <button class="btn" data-act="pastesms" ${A.busy ? "disabled" : ""}>${ic("paste")}<span>${t("pasteSms")}</span></button></div>
      <p class="muted">${t("smsHint")}</p>
      <p class="msg" role="alert">${esc(A.err)}</p></section>`;
  }

  function confirmView() {
    const A = S.add;
    const sel = (i, f, opts, pre) => `<select data-e="${i}" data-f="${f}" aria-label="${f}">${opts.map((o) =>
      `<option value="${o}" ${A.entries[i][f] === o ? "selected" : ""}>${t(pre + o)}</option>`).join("")}</select>`;
    return `<section class="card"><h2>${t("confirm")}</h2><p class="muted">${t("confirmHint")}</p>${A.heard ? `<p class="heard">“${esc(A.heard)}”</p>` : ""}</section>` +
      A.entries.map((e, i) => `<section class="card entry ${e.dup ? "dup" : ""}">
        <div class="grid2">${sel(i, "type", TYPES, "ty_")}
          <input data-e="${i}" data-f="amount" type="number" inputmode="decimal" min="0.01" step="0.01" value="${esc(e.amount)}"></div>
        <div class="grid2">${sel(i, "category", CATS, "cat_")}${sel(i, "wallet", WALLETS, "wl_")}</div>
        <div class="grid2">${sel(i, "account", ACCTS, "ac_")}
          <input data-e="${i}" data-f="txn_date" type="date" value="${esc(e.txn_date)}"></div>
        <input data-e="${i}" data-f="note" maxlength="300" value="${esc(e.note)}" placeholder="${t("note")}">
        ${e.ext_ref ? `<p class="muted num">${t("trxid")}: ${esc(e.ext_ref)}${e.dup ? " · " + t("dup") : ""}</p>` : ""}
        <button class="btn" data-act="drop" data-v="${i}">${t("remove")}</button></section>`).join("") +
      `<p class="msg" role="alert">${esc(A.err)}</p>
       <div class="row"><button class="btn" data-act="back">${t("back")}</button>
       <button class="btn primary" data-act="save" ${A.busy ? "disabled" : ""}>${t("saveAll")}</button></div>`;
  }

  // Voice: record audio in the app, convert to WAV, let Gemini transcribe and extract entries
  let recorder = null, stream = null, chunks = [], recTimer = null;

  async function toWav(blob) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
    ctx.close();
    const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(audio.duration * 16000)), 16000);
    const src = off.createBufferSource();
    src.buffer = audio; src.connect(off.destination); src.start();
    const pcm = (await off.startRendering()).getChannelData(0);
    const v = new DataView(new ArrayBuffer(44 + pcm.length * 2));
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
    for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
    return new Blob([v], { type: "audio/wav" });
  }
  const toBase64 = (blob) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });

  async function mic() {
    const A = S.add;
    if (A.listening && recorder) { recorder.stop(); return; }   // tap again to stop
    if (!navigator.mediaDevices || !window.MediaRecorder) { A.err = t("noSpeech"); return render(); }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { A.err = e.name === "NotReadableError" ? t("micAborted") : t("micBlocked"); return render(); }
    chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = async () => {
      clearTimeout(recTimer);
      stream.getTracks().forEach((tr) => tr.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      recorder = null; A.listening = false;
      if (blob.size < 2000) { A.err = t("noSpeechHeard"); return render(); }
      A.busy = true; A.err = ""; render();
      try { await callParser({ audio: await toBase64(await toWav(blob)), mime: "audio/wav" }); }
      catch (e) { A.busy = false; A.err = t("audioFail"); render(); }
    };
    recorder.start();
    A.listening = true; A.err = ""; A.saved = 0; render();
    recTimer = setTimeout(() => recorder && recorder.stop(), 30000);   // 30 second limit
  }

  async function callParser(payload) {
    const A = S.add;
    A.busy = true; A.err = ""; A.saved = 0; render();
    try {
      let { data: { session } } = await sb.auth.getSession();
      // refresh a login that is about to expire (a sleeping browser tab can hold an old one)
      if (session && session.expires_at * 1000 - Date.now() < 60000) session = (await sb.auth.refreshSession()).data.session || session;
      if (!session) throw new Error(t("relogin"));
      const send = async (token) => {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 45000);
        try {
          // plain fetch with the user's own token, so nothing can swap it for the public key
          return await fetch(`${cfg.SUPABASE_URL}/functions/v1/bright-task`, {
            method: "POST", signal: ctl.signal,
            headers: { "Content-Type": "application/json", apikey: cfg.SUPABASE_KEY, Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload)
          });
        } finally { clearTimeout(timer); }
      };
      let res = await send(session.access_token);
      if (res.status === 401) {   // stale login: get a fresh token once and retry
        const fresh = (await sb.auth.refreshSession()).data.session;
        if (fresh) res = await send(fresh.access_token);
      }
      const data = await res.json().catch(() => ({}));
      if (data.transcript) { A.text = data.transcript; A.heard = payload.audio ? data.transcript : ""; }
      if (data.error) throw new Error(data.error);
      if (!res.ok) throw new Error(`${data.message || "Function error"} (${res.status})`);
      if (!data.entries || !data.entries.length) throw new Error(t("parseFail"));
      A.src = payload.audio ? "voice" : "text";
      A.entries = data.entries;
      // flag payment SMS that were already saved (same TrxID)
      const refs = A.entries.map((e) => e.ext_ref).filter(Boolean);
      if (refs.length) {
        const { data: found } = await sb.from("transactions").select("ext_ref").eq("shop_id", S.shopId).in("ext_ref", refs);
        const have = new Set((found || []).map((r) => r.ext_ref));
        A.entries.forEach((e) => { e.dup = have.has(e.ext_ref); });
      }
    } catch (err) {
      A.err = err.name === "AbortError" ? "Timed out after 45 seconds" : (err.message || String(err));
    } finally {
      A.busy = false;
      render();
    }
  }

  async function pasteSms() {
    const A = S.add;
    try {
      const txt = (await navigator.clipboard.readText()).trim();
      if (!txt) throw new Error("empty");
      A.text = txt.slice(0, 2000);
      return callParser({ text: A.text });
    } catch (_) { A.err = t("pasteFail"); render(); }
  }

  async function parse() {
    const A = S.add;
    const box = $("#addText");
    A.text = (box ? box.value : A.text).trim();
    if (!A.text) { A.err = t("emptyText"); return render(); }
    return callParser({ text: A.text });
  }

  async function saveEntries() {
    const A = S.add;
    const todo = A.entries.filter((e) => !e.dup);
    if (!todo.length) { A.err = t("allDup"); return render(); }
    const rows = todo.filter((e) => Number(e.amount) > 0).map((e) => ({
      shop_id: S.shopId, type: e.type, category: e.category, amount: Number(e.amount),
      note: String(e.note || "").trim() || null, account: e.account, wallet: e.wallet,
      txn_date: e.txn_date || undefined, source: e.ext_ref ? "sms" : A.src, ext_ref: e.ext_ref || null
    }));
    if (!rows.length || rows.length !== todo.length) { A.err = t("amountNeeded"); return render(); }
    A.busy = true; A.err = ""; render();
    const { error } = await sb.from("transactions").insert(rows);
    if (error) { A.busy = false; A.err = error.code === "23505" ? t("dupSaved") : error.message; return render(); }
    S.add = freshAdd({ saved: rows.length });
    render();
    loadLedger();
  }

  /* ---------- dashboard and ledger (Stage 4) ---------- */
  const money = (n) => "৳" + new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: 2 }).format(n);
  const todayStr = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

  function stats(rows) {
    let inc = 0, out = 0; const cats = {};
    for (const r of rows) {
      if (r.category === "transfer") continue;
      if (S.led.acct !== "all" && r.account !== S.led.acct) continue;
      const a = Number(r.amount);
      if (r.type === "income") inc += a;
      else { out += a; cats[r.category] = (cats[r.category] || 0) + a; }
    }
    return { inc, out, net: inc - out, cats: Object.entries(cats).sort((a, b) => b[1] - a[1]) };
  }

  const numFmt = (n) => new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: 2 }).format(n);
  const loc = () => (lang === "bn" ? "bn-BD" : "en-GB");
  function monthLabel() {
    const [y, m] = S.led.month.split("-").map(Number);
    return new Intl.DateTimeFormat(loc(), { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
  }
  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Intl.DateTimeFormat(loc(), { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
  }
  function shiftMonth(d) {
    const [y, m] = S.led.month.split("-").map(Number);
    S.led.month = new Date(Date.UTC(y, m - 1 + d, 1)).toISOString().slice(0, 7);
    loadLedger();
    if (S.tab === "team") loadTeamData();
  }

  function controls(full) {
    const L = S.led;
    const seg = (v) => `<button data-act="acct" data-v="${v}" aria-pressed="${L.acct === v}">${v === "all" ? t("all") : t("ac_" + v)}</button>`;
    const opt = (v, label, cur) => `<option value="${v}" ${cur === v ? "selected" : ""}>${label}</option>`;
    return `<div class="toolbar span2">
      <div class="stepper">
        <button class="icon-btn" data-act="mshift" data-v="-1" aria-label="${t("prev")}">${ic("prev")}</button>
        <b class="month">${monthLabel()}</b>
        <button class="icon-btn" data-act="mshift" data-v="1" aria-label="${t("next")}">${ic("next")}</button>
      </div>
      <span class="seg" role="group" aria-label="${t("account")}">${seg("business")}${seg("personal")}${seg("all")}</span>
      ${full ? `<select data-led="type" aria-label="${t("typeLbl")}" style="width:auto">${opt("all", t("typeLbl") + ": " + t("all"), L.type)}${opt("income", t("ty_income"), L.type)}${opt("expense", t("ty_expense"), L.type)}</select>
        <select data-led="cat" aria-label="${t("catLbl")}" style="width:auto">${opt("all", t("catLbl") + ": " + t("all"), L.cat)}${CATS.map((c) => opt(c, t("cat_" + c), L.cat)).join("")}</select>` : ""}
    </div>`;
  }

  function dash() {
    const L = S.led, st = stats(L.rows), td = stats(L.rows.filter((r) => r.txn_date === todayStr()));
    return controls(false) + `
      <section class="card">
        <p class="muted">${t("net")}</p>
        <p class="figure num">${st.net < 0 ? "−" : ""}${money(Math.abs(st.net))}</p>
        <div class="split">
          <div><span class="muted">${t("inflow")}</span><b class="num">${money(st.inc)}</b></div>
          <div><span class="muted">${t("outflow")}</span><b class="num">${money(st.out)}</b></div>
        </div>
        <p class="muted num">${t("today")}: +${money(td.inc)} / −${money(td.out)}</p>
        <p class="msg" role="alert">${esc(L.err)}</p>
      </section>
      ${donut(st)}`;
  }

  function donut(st) {
    const L = S.led;
    const items = st.cats.slice(0, 5).map(([c, v]) => ({ label: t("cat_" + c), v }));
    const rest = st.cats.slice(5).reduce((a, [, v]) => a + v, 0);
    if (rest > 0) items.push({ label: t("cat_other"), v: rest });
    const total = items.reduce((a, x) => a + x.v, 0);
    if (!total) return `<section class="card"><h2>${t("byCat")}</h2><p class="muted">${L.busy ? t("loading") : t("noData")}</p><p class="muted">${t("transferNote")}</p></section>`;
    const R = 40, C = 2 * Math.PI * R, gap = items.length > 1 ? 1.2 : 0;
    let off = 0;
    const arcs = items.map((x, i) => {
      const len = (x.v / total) * C;
      const arc = `<circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--d${i + 1})" stroke-width="14" stroke-dasharray="${Math.max(0.01, len - gap)} ${C}" stroke-dashoffset="${-off}"/>`;
      off += len;
      return arc;
    }).join("");
    const pct = (v) => new Intl.NumberFormat(loc(), { style: "percent", maximumFractionDigits: 0 }).format(v / total);
    return `<section class="card"><h2>${t("byCat")}</h2>
      <div class="donut-wrap">
        <div class="donut"><svg viewBox="0 0 100 100" role="img" aria-label="${t("byCat")}"><g transform="rotate(-90 50 50)">${arcs}</g></svg>
          <div class="donut-mid"><span class="muted">${t("outflow")}</span><b class="num">${money(total)}</b></div></div>
        <ul class="legend">${items.map((x, i) => `<li><i style="background:var(--d${i + 1})"></i><span>${x.label}</span><span class="muted num">${pct(x.v)}</span><b class="num">${money(x.v)}</b></li>`).join("")}</ul>
      </div>
      <p class="muted">${t("transferNote")}</p></section>`;
  }

  function ledgerView(shop) {
    const L = S.led, isOwner = shop.role === "owner";
    const nm = Object.fromEntries(S.team.map((m) => [m.user_id, m.name]));
    const rows = L.rows.filter((r) => (L.acct === "all" || r.account === L.acct) &&
      (L.type === "all" || r.type === L.type) && (L.cat === "all" || r.category === L.cat));
    let tin = 0, tout = 0;
    for (const r of rows) {
      if (r.category === "transfer") continue;
      if (r.type === "income") tin += Number(r.amount); else tout += Number(r.amount);
    }
    const body = rows.map((r) => `<div class="tx">
      <span class="d num">${fmtDate(r.txn_date)}</span>
      <div class="n"><span>${esc(r.note || t("cat_" + r.category))}</span>
        <span class="muted">${t("cat_" + r.category)} · ${t("wl_" + r.wallet)}${nm[r.created_by] ? " · " + esc(nm[r.created_by]) : ""}${isOwner ? `<button class="icon-btn sm" data-act="del" data-v="${r.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button>` : ""}</span></div>
      <span class="a num">${r.type === "income" ? numFmt(r.amount) : ""}</span>
      <span class="a num">${r.type === "expense" ? numFmt(r.amount) : ""}</span></div>`).join("");
    return controls(true) + `<section class="card paper span2">
      <div class="tx head"><span>${t("colDate")}</span><span>${t("colNote")}</span><span class="a">${t("colIn")}</span><span class="a">${t("colOut")}</span></div>
      ${L.busy ? `<p class="muted pad">${t("loading")}</p>` : ""}
      ${rows.length ? body : `<p class="muted pad">${L.busy ? "" : t("noData")}</p>`}
      <div class="tx foot"><span></span><span>${t("total")} · ${rows.length} ${t("entries")}</span><span class="a num">${numFmt(tin)}</span><span class="a num">${numFmt(tout)}</span></div>
      <p class="msg" role="alert">${esc(L.err)}</p></section>`;
  }

  async function loadLedger() {
    const L = S.led;
    if (!S.shopId || !/^\d{4}-\d{2}$/.test(L.month)) return;
    const [y, m] = L.month.split("-").map(Number);
    const from = `${L.month}-01`, to = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    L.busy = true; L.err = ""; render();
    const { data, error } = await sb.from("transactions")
      .select("id, type, category, amount, note, wallet, account, txn_date, created_by")
      .eq("shop_id", S.shopId).gte("txn_date", from).lte("txn_date", to)
      .order("txn_date", { ascending: false }).order("created_at", { ascending: false }).limit(1000);
    L.busy = false;
    if (error) L.err = error.message; else L.rows = data;
    render();
  }

  async function delRow(id) {
    if (!confirm(t("delAsk"))) return;
    const { error } = await sb.from("transactions").delete().eq("id", id);
    if (error) S.led.err = error.message;
    await loadLedger();
  }

  /* ---------- team (Stage 5) ---------- */
  const BCATS = ["rent", "utility", "repair", "inventory", "salary", "transport", "food", "other"];
  const fmtTime = (iso) => new Intl.DateTimeFormat(loc(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }).format(new Date(iso));

  function logDetail(l) {
    const o = l.old_data || {}, n = l.new_data || {};
    const lab = (k, v) => {
      if (v == null || v === "") return "—";
      if (["amount", "paid_amount", "total"].includes(k)) return money(v);
      const map = { category: "cat_", wallet: "wl_", type: "ty_", account: "ac_" };
      return map[k] ? t(map[k] + v) : String(v);
    };
    if (l.action === "delete") {
      return [o.note || (o.category ? t("cat_" + o.category) : o.name || ""), o.amount != null ? money(o.amount) : ""].filter(Boolean).join(" · ");
    }
    const skip = ["id", "shop_id", "created_at", "created_by", "closed_by"];
    return Object.keys(n).filter((k) => !skip.includes(k) && JSON.stringify(n[k]) !== JSON.stringify(o[k]))
      .map((k) => `${k}: ${lab(k, o[k])} → ${lab(k, n[k])}`).join(" · ");
  }

  function teamView(shop) {
    const T = S.T, isOwner = shop.role === "owner";
    const nm = Object.fromEntries(S.team.map((m) => [m.user_id, m.name]));
    const members = S.team.map((m) => `<div class="row"><span>${esc(m.name)}</span><span class="actions">${
      isOwner && m.role !== "owner"
        ? `<select data-member="${m.user_id}" aria-label="${t("inviteRole")}" style="width:auto">${["staff", "viewer"].map((r) => `<option value="${r}" ${m.role === r ? "selected" : ""}>${t("role_" + r)}</option>`).join("")}</select>
           <button class="icon-btn sm" data-act="rmmember" data-v="${m.user_id}" aria-label="${t("remove")}" title="${t("remove")}">${ic("trash", 16)}</button>`
        : `<span class="role">${t("role_" + m.role)}</span>`}</span></div>`).join("");
    let html = `<section class="card"><h2>${t("members")}</h2>${members}
      ${isOwner ? "" : `<button class="btn" data-act="leave">${t("leave")}</button>`}</section>`;
    if (!isOwner) return html + `<p class="muted span2">${t("ownerOnly")}</p>`;

    html += `<section class="card"><h2>${t("invite")}</h2>
      <label>${t("inviteRole")}<select id="inviteRole"><option value="staff">${t("role_staff")}</option><option value="viewer">${t("role_viewer")}</option></select></label>
      <button class="btn" data-act="invite">${t("createInvite")}</button>
      ${S.invite ? `<div class="code">${esc(S.invite)}</div><button class="btn" data-act="copy">${t("copy")}</button>` : ""}
      ${T.invites.length ? `<h3 class="sub">${t("pending")}</h3>${T.invites.map((i) => `<div class="row">
        <span><span class="num">${esc(i.code)}</span> <span class="muted">· ${t("role_" + i.role)} · ${fmtDate(i.expires_at.slice(0, 10))}</span></span>
        <span class="actions"><button class="btn sm" data-act="copycode" data-v="${esc(i.code)}">${t("copy")}</button>
        <button class="icon-btn sm" data-act="revoke" data-v="${i.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button></span></div>`).join("")}` : ""}
      <p class="muted">${t("inviteHint")}</p></section>`;

    html += `<section class="card"><h2>${t("budgets")}</h2><p class="muted">${t("budgetsHint")}</p>
      ${BCATS.map((c) => `<label class="bud"><span>${t("cat_" + c)}</span><input type="number" inputmode="decimal" min="0" step="1" data-bud="${c}" value="${T.budgets[c] ?? ""}" placeholder="—"></label>`).join("")}</section>`;

    html += `<section class="card"><div class="row"><h2>${t("byPerson")}</h2><div class="stepper">
        <button class="icon-btn" data-act="mshift" data-v="-1" aria-label="${t("prev")}">${ic("prev")}</button>
        <b class="month">${monthLabel()}</b>
        <button class="icon-btn" data-act="mshift" data-v="1" aria-label="${t("next")}">${ic("next")}</button></div></div>
      <div class="pt head"><span>${t("colPerson")}</span><span class="a">${t("entries")}</span><span class="a">${t("colIn")}</span><span class="a">${t("colOut")}</span></div>
      ${T.staff.length ? T.staff.map((r) => `<div class="pt"><span>${esc(r.full_name || nm[r.member_id] || "—")}</span><span class="a num">${numFmt(r.entries)}</span><span class="a num">${numFmt(r.total_in)}</span><span class="a num">${numFmt(r.total_out)}</span></div>`).join("")
        : `<p class="muted">${T.busy ? t("loading") : t("noData")}</p>`}</section>`;

    html += `<section class="card span2"><h2>${t("activity")}</h2>
      ${T.log.length ? T.log.map((l) => {
        const who = esc(nm[l.actor_id] || "—"), what = t("tbl_" + l.table_name), verb = t(l.action === "delete" ? "deleted" : "edited");
        return `<div class="log"><span class="muted num">${fmtTime(l.created_at)}</span><span><b>${who}</b> ${lang === "bn" ? `${what} ${verb}` : `${verb} ${what}`}<br><span class="muted num">${esc(logDetail(l))}</span></span></div>`;
      }).join("") : `<p class="muted">${T.busy ? t("loading") : t("noActivity")}</p>`}</section>
      <p class="msg span2" role="alert">${esc(T.err)}</p>`;
    return html;
  }

  async function loadTeamData() {
    const T = S.T;
    if (!S.shopId || !curShop() || curShop().role !== "owner") return;
    T.busy = true; T.err = ""; render();
    const [y, m] = S.led.month.split("-").map(Number);
    const from = `${S.led.month}-01`, to = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    const [inv, bud, stf, log] = await Promise.all([
      sb.from("shop_invites").select("id, code, role, expires_at").eq("shop_id", S.shopId).eq("status", "pending").gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }),
      sb.from("budgets").select("category, monthly_limit").eq("shop_id", S.shopId),
      sb.rpc("staff_summary", { p_shop: S.shopId, p_from: from, p_to: to }),
      sb.from("activity_log").select("id, actor_id, table_name, action, old_data, new_data, created_at").eq("shop_id", S.shopId).order("created_at", { ascending: false }).limit(50)
    ]);
    T.invites = inv.data || [];
    T.budgets = Object.fromEntries((bud.data || []).map((b) => [b.category, b.monthly_limit]));
    T.staff = stf.data || [];
    T.log = log.data || [];
    T.err = (inv.error || bud.error || stf.error || log.error || {}).message || "";
    T.busy = false; render();
  }

  async function saveBudget(cat, raw) {
    const v = Number(raw);
    const r = v > 0
      ? await sb.from("budgets").upsert({ shop_id: S.shopId, category: cat, monthly_limit: v }, { onConflict: "shop_id,category" })
      : await sb.from("budgets").delete().eq("shop_id", S.shopId).eq("category", cat);
    if (r.error) { S.T.err = r.error.message; return render(); }
    if (v > 0) S.T.budgets[cat] = v; else delete S.T.budgets[cat];
  }
  async function setRole(uid, role) {
    const { error } = await sb.from("shop_members").update({ role }).eq("shop_id", S.shopId).eq("user_id", uid);
    if (error) S.T.err = error.message;
    await loadTeam(); render();
  }
  async function removeMember(uid) {
    if (!confirm(t("rmAsk"))) return;
    const { error } = await sb.from("shop_members").delete().eq("shop_id", S.shopId).eq("user_id", uid);
    if (error) S.T.err = error.message;
    await loadTeam(); render();
  }
  async function leaveShop() {
    if (!confirm(t("leaveAsk"))) return;
    const { error } = await sb.from("shop_members").delete().eq("shop_id", S.shopId).eq("user_id", S.user.id);
    if (error) { S.T.err = error.message; return render(); }
    S.shopId = null; S.tab = "home"; await load();
  }
  async function revokeInvite(id) {
    await sb.from("shop_invites").update({ status: "revoked" }).eq("id", id);
    loadTeamData();
  }

  /* ---------- daily cash closing (Stage 6) ---------- */
  const r2 = (n) => Math.round(n * 100) / 100;
  const nextDay = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); };
  const diffText = (d) => (Math.abs(d) < 0.005 ? t("balanced") : d < 0 ? `${t("short")} ${money(-d)}` : `${t("over")} ${money(d)}`);
  const diffCls = (d) => (Math.abs(d) < 0.005 ? "" : d < 0 ? "short" : "over");

  function cashDiff() {
    if (S.C.counted === "") return "";
    return diffText(Number(S.C.counted) - S.C.calc.expected);
  }
  function updateCashResult() { const el = $("#cashResult"); if (el) el.textContent = cashDiff(); }
  function cashInput(el) {
    const C = S.C, f = el.dataset.cash;
    C[f] = el.value;
    if (f === "date") { C.edit = false; C.counted = ""; C.note = ""; loadCash(); }
    else if (f === "opening") {
      const k = C.calc;
      k.opening = Number(el.value) || 0; k.expected = r2(k.opening + k.cin - k.cout);
      const e = $("#cashExpected"); if (e) e.textContent = money(k.expected);
      updateCashResult();
    } else if (f === "counted") updateCashResult();
  }

  function cashView(shop) {
    const C = S.C, k = C.calc, ex = C.existing, canEdit = shop.role !== "viewer";
    const row = (label, val, id) => `<div class="crow"><span>${label}</span><b class="num" ${id ? `id="${id}"` : ""}>${val}</b></div>`;
    let card = `<section class="card"><h2>${t("closeDay")}</h2><p class="muted">${t("closeHint")}</p>
      <label>${t("colDate")}<input type="date" data-cash="date" value="${C.date}" max="${todayStr()}"></label>`;
    if (ex && !C.edit) {
      const d = Number(ex.difference);
      card += `${row(t("opening"), money(ex.opening_cash))}${row(t("cashIn"), "+" + money(ex.cash_in))}${row(t("cashOut"), "−" + money(ex.cash_out))}${row(t("expected"), money(ex.expected_cash))}${row(t("counted"), money(ex.counted_cash))}
        <p class="cash-result ${diffCls(d)}">${diffText(d)}</p>
        ${ex.note ? `<p class="muted">${esc(ex.note)}</p>` : ""}
        ${canEdit ? `<button class="btn" data-act="cashedit">${t("recount")}</button>` : ""}`;
    } else {
      card += `<p class="muted">${k.since ? t("since") + ": " + fmtDate(k.since) : t("noPrev")}</p>
        ${k.since ? row(t("opening"), money(k.opening)) : `<label class="crow">${t("opening")}<input type="number" inputmode="decimal" min="0" step="1" data-cash="opening" value="${k.opening || ""}" placeholder="0"></label>`}
        ${row(t("cashIn"), "+" + money(k.cin))}${row(t("cashOut"), "−" + money(k.cout))}${row(t("expected"), money(k.expected), "cashExpected")}
        ${canEdit ? `<label>${t("counted")}<input type="number" inputmode="decimal" min="0" step="1" data-cash="counted" value="${esc(C.counted)}"></label>
          <p class="cash-result" id="cashResult" aria-live="polite">${esc(cashDiff())}</p>
          <label>${t("cashNote")}<input data-cash="note" maxlength="300" value="${esc(C.note)}"></label>
          <div class="row"><button class="btn primary" data-act="cashsave" ${C.busy ? "disabled" : ""}>${t("saveCount")}</button>${ex ? `<button class="btn" data-act="cashcancel">${t("back")}</button>` : ""}</div>`
          : `<p class="muted">${t("viewerNoAdd")}</p>`}
        <p class="muted">${t("cashHint")}</p>`;
    }
    card += `<p class="msg" role="alert">${esc(C.err)}</p></section>`;
    const hist = `<section class="card"><h2>${t("history")}</h2>${C.history.length
      ? `<div class="ct head"><span>${t("colDate")}</span><span class="a">${t("hExp")}</span><span class="a">${t("hCnt")}</span><span class="a">${t("hDiff")}</span></div>` +
        C.history.map((h) => { const d = Number(h.difference); return `<div class="ct"><span class="num">${fmtDate(h.closing_date)}</span><span class="a num">${numFmt(h.expected_cash)}</span><span class="a num">${numFmt(h.counted_cash)}</span><span class="a num ${diffCls(d)}">${d > 0 ? "+" : d < 0 ? "−" : ""}${numFmt(Math.abs(d))}</span></div>`; }).join("")
      : `<p class="muted">${C.busy ? t("loading") : t("noCounts")}</p>`}</section>`;
    return card + hist;
  }

  async function loadCash() {
    const C = S.C;
    if (!S.shopId) return;
    C.busy = true; C.err = ""; render();
    const { data: hist, error: e1 } = await sb.from("cash_closings")
      .select("id, closing_date, opening_cash, cash_in, cash_out, expected_cash, counted_cash, difference, note")
      .eq("shop_id", S.shopId).order("closing_date", { ascending: false }).limit(31);
    if (e1) { C.busy = false; C.err = e1.message; return render(); }
    C.history = hist || [];
    C.existing = C.history.find((h) => h.closing_date === C.date) || null;
    const prev = C.history.find((h) => h.closing_date < C.date) || null;
    // every cash-wallet entry since the last count leaves or enters the same drawer, personal ones included
    const { data: tx, error: e2 } = await sb.from("transactions").select("type, amount")
      .eq("shop_id", S.shopId).eq("wallet", "cash").gte("txn_date", prev ? nextDay(prev.closing_date) : C.date).lte("txn_date", C.date).limit(5000);
    if (e2) { C.busy = false; C.err = e2.message; return render(); }
    let cin = 0, cout = 0;
    for (const r of tx || []) { if (r.type === "income") cin += Number(r.amount); else cout += Number(r.amount); }
    cin = r2(cin); cout = r2(cout);
    const opening = prev ? Number(prev.counted_cash) : C.existing ? Number(C.existing.opening_cash) : 0;
    C.calc = { opening, cin, cout, expected: r2(opening + cin - cout), since: prev ? prev.closing_date : null };
    C.busy = false; render();
  }

  async function saveCash() {
    const C = S.C, k = C.calc, counted = Number(C.counted);
    if (C.counted === "" || !(counted >= 0)) { C.err = t("countNeeded"); return render(); }
    const row = { shop_id: S.shopId, closing_date: C.date, opening_cash: k.opening, cash_in: k.cin, cash_out: k.cout, expected_cash: k.expected, counted_cash: counted, note: String(C.note || "").trim() || null };
    C.busy = true; C.err = ""; render();
    const res = C.existing ? await sb.from("cash_closings").update(row).eq("id", C.existing.id) : await sb.from("cash_closings").insert(row);
    if (res.error) { C.busy = false; C.err = res.error.message; return render(); }
    C.edit = false; C.counted = ""; C.note = "";
    await loadCash();
  }

  /* ---------- dues, payments and invoices (Stage 9) ---------- */
  const remaining = (d) => r2(Number(d.amount) - Number(d.paid_amount));
  const cname = (id) => (S.D.contacts.find((c) => c.id === id) || {}).name || "—";
  const isOverdue = (d) => d.status === "open" && d.due_date && d.due_date < todayStr();
  const invTotal = () => r2(S.D.inv.items.reduce((a, it) => a + (Number(it.qty) || 0) * (Number(it.price) || 0), 0));
  const peopleList = () => `<datalist id="peopleList">${S.D.contacts.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist>`;

  function duesView(shop) {
    const D = S.D, canEdit = shop.role !== "viewer", isOwner = shop.role === "owner";
    const seg = `<span class="seg" role="group"><button data-act="dseg" data-v="dues" aria-pressed="${D.seg === "dues"}">${t("dues")}</button><button data-act="dseg" data-v="invoices" aria-pressed="${D.seg === "invoices"}">${t("invoices")}</button></span>`;
    return `<div class="toolbar span2">${seg}</div>` + (D.seg === "dues" ? duesList(canEdit, isOwner) : invoicesView(shop, canEdit));
  }

  function duesList(canEdit, isOwner) {
    const D = S.D, open = D.dues.filter((d) => d.status === "open"), f = D.form;
    const sum = (arr) => r2(arr.reduce((a, d) => a + remaining(d), 0));
    const recv = sum(open.filter((d) => d.direction === "receivable")), pay = sum(open.filter((d) => d.direction === "payable"));
    const late = open.filter(isOverdue);
    const summary = `<section class="card"><div class="split3">
        <div><span class="muted">${t("toReceive")}</span><b class="num pos">${money(recv)}</b></div>
        <div><span class="muted">${t("toPay")}</span><b class="num">${money(pay)}</b></div>
        <div><span class="muted">${t("overdue")}</span><b class="num ${late.length ? "neg" : ""}">${money(sum(late))}</b></div></div>
      ${canEdit && !f ? `<button class="btn primary" data-act="dform">${t("addDue")}</button>` : ""}
      <p class="msg" role="alert">${f ? "" : esc(D.err)}</p></section>`;
    const form = f ? `<section class="card"><h2>${t("addDue")}</h2>
        <span class="seg" role="group"><button data-act="fdir" data-v="receivable" aria-pressed="${f.direction === "receivable"}">${t("theyOwe")}</button><button data-act="fdir" data-v="payable" aria-pressed="${f.direction === "payable"}">${t("iOwe")}</button></span>
        <label>${t("person")}<input list="peopleList" data-dform="person" value="${esc(f.person)}" maxlength="100" autocomplete="off"></label>${peopleList()}
        <label>${t("phone")}<input type="tel" data-dform="phone" value="${esc(f.phone)}" maxlength="20"></label>
        <div class="grid2"><label>${t("amount")}<input type="number" inputmode="decimal" min="0.01" step="0.01" data-dform="amount" value="${esc(f.amount)}"></label>
          <label>${t("dueDate")}<input type="date" data-dform="due_date" value="${esc(f.due_date)}"></label></div>
        <label>${t("note")}<input data-dform="note" maxlength="300" value="${esc(f.note)}"></label>
        <div class="btns"><button class="btn primary" data-act="dsave" ${D.busy ? "disabled" : ""}>${t("saveDue")}</button><button class="btn" data-act="dcancel">${t("back")}</button></div>
        <p class="msg" role="alert">${esc(D.err)}</p></section>` : "";
    const by = {};
    open.forEach((d) => { (by[d.contact_id] = by[d.contact_id] || []).push(d); });
    const people = Object.entries(by).map(([id, ds]) => ({ id, ds, recv: sum(ds.filter((d) => d.direction === "receivable")), pay: sum(ds.filter((d) => d.direction === "payable")) }))
      .sort((a, b) => b.recv + b.pay - (a.recv + a.pay));
    const list = `<section class="card"><h2>${t("people")}</h2>${people.length ? people.map((p) => {
      const c = D.contacts.find((x) => x.id === p.id) || {}, isOpen = D.open[p.id];
      return `<div class="person"><button class="prow" data-act="person" data-v="${p.id}" aria-expanded="${!!isOpen}">
          <span><b>${esc(c.name || "—")}</b>${c.phone ? `<br><span class="muted num">${esc(c.phone)}</span>` : ""}</span>
          <span class="num right">${p.recv > 0 ? `<span class="pos">${t("owesYou")} ${money(p.recv)}</span>` : ""}${p.recv > 0 && p.pay > 0 ? "<br>" : ""}${p.pay > 0 ? `<span>${t("youOwe")} ${money(p.pay)}</span>` : ""}</span>${ic(isOpen ? "up" : "down")}</button>
        ${isOpen ? p.ds.map((d) => dueRow(d, canEdit, isOwner)).join("") : ""}</div>`;
    }).join("") : `<p class="muted">${D.busy ? t("loading") : t("noDues")}</p>`}</section>`;
    return summary + form + list;
  }

  function dueRow(d, canEdit, isOwner) {
    const D = S.D, pay = D.pay && D.pay.id === d.id ? D.pay : null, late = isOverdue(d);
    return `<div class="due ${late ? "late" : ""}">
      <div class="drow"><span>${d.direction === "receivable" ? t("theyOwe") : t("iOwe")}${d.note ? " · " + esc(d.note) : ""}<br>
        <span class="muted num">${d.due_date ? t("dueDate") + ": " + fmtDate(d.due_date) : ""}${late ? " · " + t("overdue") : ""}${Number(d.paid_amount) > 0 ? " · " + t("paid") + " " + money(d.paid_amount) : ""}</span></span>
        <b class="num">${money(remaining(d))}</b></div>
      ${canEdit && !pay ? `<div class="btns"><button class="btn sm" data-act="payopen" data-v="${d.id}">${t("recordPay")}</button>${isOwner ? `<button class="icon-btn sm" data-act="ddel" data-v="${d.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button>` : ""}</div>` : ""}
      ${pay ? `<div class="payform"><div class="grid2">
          <label>${t("amount")}<input type="number" inputmode="decimal" min="0.01" step="0.01" data-pay="amount" value="${esc(pay.amount)}"></label>
          <label>${t("wallet")}<select data-pay="wallet">${WALLETS.map((w) => `<option value="${w}" ${pay.wallet === w ? "selected" : ""}>${t("wl_" + w)}</option>`).join("")}</select></label></div>
        <label class="check"><input type="checkbox" data-pay="ledger" ${pay.ledger ? "checked" : ""}>${t("alsoLedger")}</label>
        <div class="btns"><button class="btn primary sm" data-act="paysave" ${D.busy ? "disabled" : ""}>${t("savePay")}</button><button class="btn sm" data-act="paycancel">${t("back")}</button></div></div>` : ""}</div>`;
  }

  function invoicesView(shop, canEdit) {
    const D = S.D;
    if (D.view) return invoiceDetail(shop);
    const list = `<section class="card"><h2>${t("invoices")}</h2>
      ${canEdit && !D.inv ? `<button class="btn primary" data-act="invnew">${t("newInvoice")}</button>` : ""}
      ${D.invoices.length ? D.invoices.map((i) => `<button class="prow" data-act="invview" data-v="${i.id}"><span><b class="num">${esc(i.invoice_no)}</b><br><span class="muted">${esc(cname(i.contact_id))} · ${fmtDate(i.issue_date)}</span></span>
        <span class="num right">${money(i.total)}<br><span class="muted">${t("st_" + i.status)}</span></span></button>`).join("") : `<p class="muted">${D.busy ? t("loading") : t("noInvoices")}</p>`}</section>`;
    return (D.inv ? invoiceForm() : "") + list;
  }

  function invoiceForm() {
    const D = S.D, f = D.inv;
    return `<section class="card"><h2>${t("newInvoice")}</h2>
      <label>${t("client")}<input list="peopleList" data-iform="person" value="${esc(f.person)}" maxlength="100" autocomplete="off"></label>${peopleList()}
      <div class="grid2"><label>${t("issueDate")}<input type="date" data-iform="issue" value="${esc(f.issue)}"></label>
        <label>${t("dueDate")}<input type="date" data-iform="due" value="${esc(f.due)}"></label></div>
      <h3 class="sub">${t("items")}</h3>
      ${f.items.map((it, i) => `<div class="item"><input data-iitem="${i}" data-k="desc" placeholder="${esc(t("itemDesc"))}" value="${esc(it.desc)}" maxlength="200">
        <div class="grid3"><input type="number" inputmode="decimal" min="0" step="any" data-iitem="${i}" data-k="qty" aria-label="${t("qty")}" placeholder="${esc(t("qty"))}" value="${esc(it.qty)}">
          <input type="number" inputmode="decimal" min="0" step="0.01" data-iitem="${i}" data-k="price" aria-label="${t("unitPrice")}" placeholder="${esc(t("unitPrice"))}" value="${esc(it.price)}">
          <button class="icon-btn" data-act="irem" data-v="${i}" aria-label="${t("remove")}">${ic("trash", 16)}</button></div></div>`).join("")}
      <button class="btn" data-act="iadd">${t("addItem")}</button>
      <label>${t("note")}<input data-iform="notes" maxlength="500" value="${esc(f.notes)}"></label>
      <p class="itotal num">${t("total")}: <b id="invTotal">${money(invTotal())}</b></p>
      <div class="btns"><button class="btn primary" data-act="invsave" ${D.busy ? "disabled" : ""}>${t("saveInvoice")}</button><button class="btn" data-act="invcancel">${t("back")}</button></div>
      <p class="msg" role="alert">${esc(D.err)}</p></section>`;
  }

  function invoiceDetail() {
    const D = S.D, inv = D.invoices.find((i) => i.id === D.view);
    if (!inv) { D.view = null; return ""; }
    const c = D.contacts.find((x) => x.id === inv.contact_id) || {};
    return `<section class="card invoice">
      <div class="row"><h2>${esc(curShop().name)}</h2><span class="num">${esc(inv.invoice_no)}</span></div>
      <div class="grid2"><div><span class="muted">${t("billTo")}</span><br><b>${esc(c.name || "—")}</b>${c.phone ? `<br><span class="num">${esc(c.phone)}</span>` : ""}</div>
        <div class="right"><span class="muted">${t("issueDate")}</span> <span class="num">${fmtDate(inv.issue_date)}</span>${inv.due_date ? `<br><span class="muted">${t("dueDate")}</span> <span class="num">${fmtDate(inv.due_date)}</span>` : ""}<br><span class="muted">${t("status")}</span> ${t("st_" + inv.status)}</div></div>
      <div class="itbl head"><span>${t("itemDesc")}</span><span class="a">${t("qty")}</span><span class="a">${t("unitPrice")}</span><span class="a">${t("amount")}</span></div>
      ${D.items.map((it) => `<div class="itbl"><span>${esc(it.description)}</span><span class="a num">${numFmt(it.quantity)}</span><span class="a num">${numFmt(it.unit_price)}</span><span class="a num">${numFmt(it.line_total)}</span></div>`).join("")}
      <p class="itotal num">${t("total")}: <b>${money(inv.total)}</b></p>
      ${inv.notes ? `<p class="muted">${esc(inv.notes)}</p>` : ""}
      <div class="btns no-print"><button class="btn primary" data-act="invprint">${ic("print")}<span>${t("printPdf")}</span></button><button class="btn" data-act="invback">${t("back")}</button></div></section>`;
  }

  async function loadDues() {
    const D = S.D;
    if (!S.shopId) return;
    D.busy = true; D.err = ""; render();
    const [c, d, i] = await Promise.all([
      sb.from("contacts").select("id, name, phone").eq("shop_id", S.shopId).order("name").limit(1000),
      sb.from("dues").select("id, contact_id, invoice_id, direction, amount, paid_amount, due_date, note, status").eq("shop_id", S.shopId).order("created_at", { ascending: false }).limit(2000),
      sb.from("invoices").select("id, contact_id, invoice_no, issue_date, due_date, status, total, notes").eq("shop_id", S.shopId).order("created_at", { ascending: false }).limit(300)
    ]);
    D.contacts = c.data || []; D.dues = d.data || []; D.invoices = i.data || [];
    D.err = (c.error || d.error || i.error || {}).message || "";
    D.busy = false; render();
  }

  async function openInvoice(id) {
    const D = S.D;
    D.view = id; D.items = []; render();
    const { data } = await sb.from("invoice_items").select("description, quantity, unit_price, line_total").eq("invoice_id", id);
    D.items = data || []; render();
  }

  async function ensureContact(name, phone) {
    const nm = String(name || "").trim();
    if (!nm) throw new Error(t("personNeeded"));
    const found = S.D.contacts.find((c) => c.name.toLowerCase() === nm.toLowerCase());
    if (found) return found.id;
    const { data, error } = await sb.from("contacts").insert({ shop_id: S.shopId, name: nm, phone: String(phone || "").trim() || null, kind: "customer" }).select("id, name, phone").single();
    if (error) throw error;
    S.D.contacts.push(data);
    return data.id;
  }

  async function saveDue() {
    const D = S.D, f = D.form, amount = Number(f.amount);
    if (!(amount > 0)) { D.err = t("amountNeeded"); return render(); }
    D.busy = true; D.err = ""; render();
    try {
      const cid = await ensureContact(f.person, f.phone);
      const { error } = await sb.from("dues").insert({ shop_id: S.shopId, contact_id: cid, direction: f.direction, amount, due_date: f.due_date || null, note: String(f.note || "").trim() || null });
      if (error) throw error;
      D.form = null;
      await loadDues();
    } catch (e) { D.err = e.message || String(e); }
    D.busy = false; render();
  }

  async function savePay() {
    const D = S.D, p = D.pay, d = D.dues.find((x) => x.id === p.id), amt = Number(p.amount), rem = remaining(d);
    if (!(amt > 0) || amt > rem + 0.001) { D.err = `${t("payRange")} ${money(rem)}`; return render(); }
    D.busy = true; D.err = ""; render();
    try {
      const paid = r2(Number(d.paid_amount) + amt);
      const { error } = await sb.from("dues").update({ paid_amount: paid, status: paid >= Number(d.amount) ? "paid" : "open" }).eq("id", d.id);
      if (error) throw error;
      if (p.ledger) {
        const rec = d.direction === "receivable";
        const { error: e2 } = await sb.from("transactions").insert({ shop_id: S.shopId, type: rec ? "income" : "expense", category: rec ? "sales" : "other", amount: amt, wallet: p.wallet, contact_id: d.contact_id, note: `${rec ? t("payFrom") : t("payTo")} ${cname(d.contact_id)}`, source: "manual" });
        if (e2) throw e2;
      }
      if (d.invoice_id && paid >= Number(d.amount)) await sb.from("invoices").update({ status: "paid" }).eq("id", d.invoice_id);
      D.pay = null;
      await loadDues(); loadLedger();
    } catch (e) { D.err = e.message || String(e); }
    D.busy = false; render();
  }

  async function saveInvoice() {
    const D = S.D, f = D.inv;
    const items = f.items.filter((it) => String(it.desc).trim() && Number(it.qty) > 0 && it.price !== "" && Number(it.price) >= 0);
    if (!items.length) { D.err = t("itemsNeeded"); return render(); }
    D.busy = true; D.err = ""; render();
    try {
      const cid = await ensureContact(f.person, "");
      const nums = D.invoices.map((i) => Number(String(i.invoice_no).replace(/\D/g, "")) || 0);
      const no = "INV-" + String(Math.max(0, ...nums) + 1).padStart(4, "0");
      const { data: inv, error } = await sb.from("invoices").insert({ shop_id: S.shopId, contact_id: cid, invoice_no: no, issue_date: f.issue || undefined, due_date: f.due || null, notes: String(f.notes || "").trim() || null, status: "sent" }).select("id").single();
      if (error) throw error;
      const { error: e2 } = await sb.from("invoice_items").insert(items.map((it) => ({ shop_id: S.shopId, invoice_id: inv.id, description: String(it.desc).trim(), quantity: Number(it.qty), unit_price: Number(it.price) })));
      if (e2) throw e2;
      const total = r2(items.reduce((a, it) => a + Number(it.qty) * Number(it.price), 0));
      if (total > 0) {
        const { error: e3 } = await sb.from("dues").insert({ shop_id: S.shopId, contact_id: cid, invoice_id: inv.id, direction: "receivable", amount: total, due_date: f.due || null, note: no });
        if (e3) throw e3;
      }
      D.inv = null;
      await loadDues();
      await openInvoice(inv.id);
    } catch (e) { D.err = e.message || String(e); }
    D.busy = false; render();
  }

  async function deleteDue(id) {
    if (!confirm(t("delAsk"))) return;
    const { error } = await sb.from("dues").delete().eq("id", id);
    if (error) S.D.err = error.message;
    await loadDues();
  }

  /* ---------- data ---------- */
  async function loadTeam() {
    S.team = [];
    if (!S.shopId) return;
    const { data: m } = await sb.from("shop_members").select("user_id, role").eq("shop_id", S.shopId);
    const ids = (m || []).map((x) => x.user_id);
    const { data: p } = ids.length
      ? await sb.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] };
    const nm = Object.fromEntries((p || []).map((x) => [x.id, x.full_name]));
    S.team = (m || []).map((x) => ({ ...x, name: nm[x.user_id] || "—" }));
  }

  async function load() {
    S.loading = true; render();
    const { data } = await sb.from("shop_members")
      .select("role, shops(id, name)").eq("user_id", S.user.id);
    S.shops = (data || []).filter((r) => r.shops)
      .map((r) => ({ id: r.shops.id, name: r.shops.name, role: r.role }));
    if (!S.shops.find((s) => s.id === S.shopId)) S.shopId = S.shops[0] ? S.shops[0].id : null;
    if (S.shopId) localStorage.setItem("shop", S.shopId);
    await loadTeam();
    S.loading = false; render();
    loadLedger();
  }

  async function createInvite() {
    const role = $("#inviteRole").value;
    const { data, error } = await sb.from("shop_invites")
      .insert({ shop_id: S.shopId, role }).select("code").single();
    S.invite = error ? error.message : data.code;
    render();
    loadTeamData();
  }

  /* ---------- events (one listener each, so re-rendering is safe) ---------- */
  app.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-act]");
    if (!a) return;
    const act = a.dataset.act, v = a.dataset.v;
    if (act === "lang") setLang(v);
    else if (act === "theme") {
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      render();
    } else if (act === "tab") { S.tab = v; render(); if (v === "home" || v === "ledger") loadLedger(); else if (v === "team") { loadTeam().then(render); loadTeamData(); } else if (v === "cash") loadCash(); else if (v === "dues") loadDues(); }
    else if (act === "acct") { S.led.acct = v; render(); }
    else if (act === "mshift") shiftMonth(+v);
    else if (act === "rmmember") removeMember(v);
    else if (act === "revoke") revokeInvite(v);
    else if (act === "leave") leaveShop();
    else if (act === "cashedit") { const ex = S.C.existing; S.C.counted = String(ex.counted_cash); S.C.note = ex.note || ""; S.C.edit = true; render(); }
    else if (act === "cashcancel") { S.C.edit = false; S.C.err = ""; render(); }
    else if (act === "cashsave") saveCash();
    else if (act === "dseg") { S.D.seg = v; S.D.view = null; S.D.err = ""; render(); }
    else if (act === "dform") { S.D.form = { direction: "receivable", person: "", phone: "", amount: "", due_date: "", note: "" }; S.D.err = ""; render(); }
    else if (act === "fdir") { S.D.form.direction = v; render(); }
    else if (act === "dcancel") { S.D.form = null; S.D.err = ""; render(); }
    else if (act === "dsave") saveDue();
    else if (act === "person") { S.D.open[v] = !S.D.open[v]; S.D.pay = null; render(); }
    else if (act === "payopen") { const d = S.D.dues.find((x) => x.id === v); S.D.pay = { id: v, amount: String(remaining(d)), wallet: "cash", ledger: true }; S.D.err = ""; render(); }
    else if (act === "paycancel") { S.D.pay = null; S.D.err = ""; render(); }
    else if (act === "paysave") savePay();
    else if (act === "ddel") deleteDue(v);
    else if (act === "invnew") { S.D.inv = { person: "", issue: todayStr(), due: "", notes: "", items: [{ desc: "", qty: "1", price: "" }] }; S.D.err = ""; render(); }
    else if (act === "iadd") { S.D.inv.items.push({ desc: "", qty: "1", price: "" }); render(); }
    else if (act === "irem") { S.D.inv.items.splice(+v, 1); if (!S.D.inv.items.length) S.D.inv.items.push({ desc: "", qty: "1", price: "" }); render(); }
    else if (act === "invcancel") { S.D.inv = null; S.D.err = ""; render(); }
    else if (act === "invsave") saveInvoice();
    else if (act === "invview") openInvoice(v);
    else if (act === "invback") { S.D.view = null; render(); }
    else if (act === "invprint") window.print();
    else if (act === "copycode") { try { await navigator.clipboard.writeText(v); a.textContent = t("copied"); } catch (_) {} }
    else if (act === "del") delRow(v);
    else if (act === "logout") {
      // local sign-out never waits on the server, and the stored login is cleared even if it was stale
      try { await Promise.race([sb.auth.signOut({ scope: "local" }), new Promise((r) => setTimeout(r, 2000))]); } catch (_) { /* ignore */ }
      Object.keys(localStorage).filter((k) => k.startsWith("sb-")).forEach((k) => localStorage.removeItem(k));
      S.user = null; S.shops = []; S.team = []; S.shopId = null; S.tab = "home"; S.msg = ""; S.invite = "";
      render();
    }
    else if (act === "swap") { e.preventDefault(); S.mode = S.mode === "login" ? "signup" : "login"; S.msg = ""; render(); }
    else if (act === "invite") createInvite();
    else if (act === "vlang") { S.add.text = ($("#addText") ? $("#addText").value : S.add.text); S.voice = v; localStorage.setItem("voiceLang", v); render(); }
    else if (act === "mic") mic();
    else if (act === "pastesms") pasteSms();
    else if (act === "parse") parse();
    else if (act === "drop") { S.add.entries.splice(+v, 1); if (!S.add.entries.length) S.add.entries = null; render(); }
    else if (act === "back") { S.add.entries = null; S.add.err = ""; render(); }
    else if (act === "save") saveEntries();
    else if (act === "copy") {
      try { await navigator.clipboard.writeText(S.invite); a.textContent = t("copied"); } catch (_) {}
    }
  });

  app.addEventListener("change", async (e) => {
    const d = e.target.dataset;
    if (d.member) { await setRole(d.member, e.target.value); return; }
    if (d.bud) { await saveBudget(d.bud, e.target.value); return; }
    if (e.target.id !== "shopPick") return;
    S.shopId = e.target.value;
    localStorage.setItem("shop", S.shopId);
    S.invite = "";
    await loadTeam(); render(); loadLedger();
    if (S.tab === "cash") loadCash();
    if (S.tab === "dues") loadDues();
  });

  app.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.dform) { S.D.form[el.dataset.dform] = el.value; return; }
    if (el.dataset.pay) { S.D.pay[el.dataset.pay] = el.type === "checkbox" ? el.checked : el.value; return; }
    if (el.dataset.iform) { S.D.inv[el.dataset.iform] = el.value; return; }
    if (el.dataset.iitem !== undefined) { S.D.inv.items[+el.dataset.iitem][el.dataset.k] = el.value; const tt = $("#invTotal"); if (tt) tt.textContent = money(invTotal()); return; }
    if (el.dataset.cash) { cashInput(el); return; }
    if (el.dataset.led) { S.led[el.dataset.led] = el.value; if (el.dataset.led === "month") loadLedger(); else render(); }
    else if (el.id === "addText") S.add.text = el.value;
    else if (el.dataset.e !== undefined) S.add.entries[+el.dataset.e][el.dataset.f] = el.value;
  });

  app.addEventListener("submit", async (e) => {
    const kind = e.target.dataset.form;
    if (!kind) return;
    e.preventDefault();
    const f = new FormData(e.target);
    setMsg(t("loading"));
    if (kind === "auth") {
      const email = String(f.get("email")).trim(), password = String(f.get("password"));
      const r = S.mode === "signup"
        ? await sb.auth.signUp({ email, password, options: { data: { full_name: String(f.get("name")).trim() } } })
        : await sb.auth.signInWithPassword({ email, password });
      if (r.error) return setMsg(r.error.message);
      if (S.mode === "signup" && !r.data.session) setMsg(t("checkEmail"));
    } else if (kind === "create") {
      const { data, error } = await sb.rpc("create_shop", { p_name: String(f.get("name")) });
      if (error) return setMsg(error.message);
      S.shopId = data; await load();
    } else if (kind === "join") {
      const { data, error } = await sb.rpc("join_shop", { p_code: String(f.get("code")) });
      if (error) return setMsg(error.message);
      S.shopId = data; await load();
    }
  });

  /* ---------- start ---------- */
  if (sb) {
    sb.auth.onAuthStateChange((_event, session) => {
      // run outside the callback: calling Supabase inside it can hang
      setTimeout(() => {
        S.user = session ? session.user : null;
        S.msg = "";
        if (S.user) load();
        else { S.shops = []; S.team = []; S.shopId = null; render(); }
      }, 0);
    });
  }
  render();
})();
