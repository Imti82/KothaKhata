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
    voice: localStorage.getItem("voiceLang") || lang, led: { month: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()).slice(0, 7), type: "all", cat: "all", acct: "business", q: "", all: false, rows: [], busy: false, err: "" }, tour: { open: false, step: 0 }, rcpt: null, Z: { open: false, name: "", busy: false, err: "" }, report: false, installEvt: null, K: { items: [], form: null, open: {}, mv: {}, move: null, busy: false, err: "" }, R: { rules: [], form: null, busy: false, err: "" }, I: { budgets: {}, tx: [], dues: [], names: {}, items: [] }, Q: { q: "", a: "", busy: false, err: "" }, X: { open: false, email: "", busy: false, err: "" }, E: null, D: { contacts: [], dues: [], open: {}, form: null, pay: null, busy: false, err: "" }, C: { date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()), existing: null, history: [], calc: { opening: 0, cin: 0, cout: 0, expected: 0, since: null }, counted: "", note: "", edit: false, busy: false, err: "" }, T: { invites: [], budgets: {}, staff: [], log: [], busy: false, err: "" }, tab: "home", add: { text: "", entries: null, busy: false, err: "", src: "text", listening: false, saved: 0 }, mode: "login", msg: "", team: [], invite: "", loading: false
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
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    chat: '<path d="M21 12a8 8 0 01-11.6 7.1L3 21l1.9-6.2A8 8 0 1121 12z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    stock: '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    camera: '<path d="M3 8a2 2 0 012-2h2l2-2h6l2 2h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/><circle cx="12" cy="13" r="4"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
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

  const shell = (inner) => {
    app.innerHTML = bar() + inner;
    if (S.tour.open) { const b = app.querySelector("[data-act=tournext]"); if (b) b.focus(); }   // a dialog takes focus when it opens
  };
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
    if (S.report) return shell(`<main class="wrap app report">${reportView(shop)}</main>`);
    const nav = ["home", "add", "ledger", "dues", "stock", "cash", "team"].map((k) => `
      <button data-act="tab" data-v="${k}" ${S.tab === k ? 'aria-current="page"' : ""}>
        ${ic(k)}<span>${t(k)}</span>
      </button>`).join("");

    let body;
    if (S.tab === "home") {
      body = dash() + askCard() + `
        <section class="card span2">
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
    } else if (S.tab === "stock") {
      body = stockView(shop);
    } else {
      body = teamView(shop);
    }
    shell(`<main class="wrap app ${S.tab}">${body}</main><nav class="nav">${nav}</nav>${tourHtml()}`);
  }

  /* ---------- add entry (Stage 3) ---------- */
  const TYPES = ["income", "expense"];
  const CATS = ["sales", "rent_received", "service_income", "other_income", "rent", "utility",
    "repair", "inventory", "salary", "transport", "food", "transfer", "other"];
  const WALLETS = ["cash", "bkash", "nagad", "rocket", "bank", "other"];
  const ACCTS = ["business", "personal"];
  const freshAdd = (extra = {}) => ({ receipt: null, heard: "", text: "", entries: null, busy: false, err: "", src: "text", listening: false, saved: 0, ...extra });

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
      <div class="btns"><button class="btn" data-act="scan" ${A.busy ? "disabled" : ""}>${ic("camera")}<span>${t("scanReceipt")}</span></button></div>
      <input type="file" id="rcptFile" accept="image/*" hidden>
      <p class="muted">${t("smsHint")}</p>
      <p class="msg" role="alert">${esc(A.err)}</p></section>`;
  }

  function confirmView() {
    const A = S.add;
    const sel = (i, f, opts, pre) => `<select data-e="${i}" data-f="${f}" aria-label="${f}">${opts.map((o) =>
      `<option value="${o}" ${A.entries[i][f] === o ? "selected" : ""}>${t(pre + o)}</option>`).join("")}</select>`;
    return `<section class="card"><h2>${t("confirm")}</h2><p class="muted">${t("confirmHint")}</p>${A.heard ? `<p class="heard">“${esc(A.heard)}”</p>` : ""}${A.receipt ? `<img class="rcpt" src="${A.receipt.url}" alt="${t("receipt")}">` : ""}</section>` +
      A.entries.map((e, i) => `<section class="card entry ${e.dup ? "dup" : ""}">
        <div class="grid2">${sel(i, "type", TYPES, "ty_")}
          <input data-e="${i}" data-f="amount" type="number" inputmode="decimal" min="0.01" step="0.01" value="${esc(e.amount)}"></div>
        <div class="grid2">${sel(i, "category", CATS, "cat_")}${sel(i, "wallet", WALLETS, "wl_")}</div>
        <div class="grid2">${sel(i, "account", ACCTS, "ac_")}
          <input data-e="${i}" data-f="txn_date" type="date" value="${esc(e.txn_date)}"></div>
        <input data-e="${i}" data-f="note" maxlength="300" value="${esc(e.note)}" placeholder="${t("note")}">
        ${A.receipt ? `<input data-e="${i}" data-f="vendor" maxlength="100" value="${esc(e.vendor || "")}" placeholder="${esc(t("vendor"))}">` : ""}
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

  async function startRec(st, onAudio) {
    if (recorder) { recorder.stop(); return; }   // tap again to stop
    if (!navigator.mediaDevices || !window.MediaRecorder) { st.err = t("noSpeech"); return render(); }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { st.err = e.name === "NotReadableError" ? t("micAborted") : t("micBlocked"); return render(); }
    chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = async () => {
      clearTimeout(recTimer);
      stream.getTracks().forEach((tr) => tr.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      recorder = null; st.listening = false;
      if (blob.size < 2000) { st.err = t("noSpeechHeard"); return render(); }
      st.busy = true; st.err = ""; render();
      try { await onAudio(await toBase64(await toWav(blob))); }
      catch (e) { st.busy = false; st.err = t("audioFail"); render(); }
    };
    recorder.start();
    st.listening = true; st.err = "";
    if (st === S.add) st.saved = 0;
    render();
    recTimer = setTimeout(() => recorder && recorder.stop(), 30000);   // 30 second limit
  }
  const mic = () => startRec(S.add, (b64) => callParser({ audio: b64, mime: "audio/wav" }));
  const askMic = () => startRec(S.Q, askByVoice);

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
      if (data.transcript) { if (!payload.receipt) A.text = data.transcript; A.heard = payload.audio || payload.receipt ? data.transcript : ""; }
      if (data.error) throw new Error(data.error);
      if (!res.ok) throw new Error(`${data.message || "Function error"} (${res.status})`);
      if (!data.entries || !data.entries.length) throw new Error(t("parseFail"));
      A.src = payload.audio ? "voice" : payload.receipt ? "receipt" : "text";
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
      txn_date: e.txn_date || undefined, source: A.receipt ? "receipt" : e.ext_ref ? "sms" : A.src, ext_ref: e.ext_ref || null, vendor: e.vendor || null, receipt_path: null
    }));
    if (!rows.length || rows.length !== todo.length) { A.err = t("amountNeeded"); return render(); }
    A.busy = true; A.err = ""; render();
    let path = null;
    if (A.receipt) {   // the photo is stored only now, so a discarded scan leaves nothing behind
      path = `${S.shopId}/${crypto.randomUUID()}.jpg`;
      const up = await sb.storage.from("receipts").upload(path, A.receipt.blob, { contentType: "image/jpeg" });
      if (up.error) { A.busy = false; A.err = up.error.message; return render(); }
      rows.forEach((r) => { r.receipt_path = path; });
    }
    const { error } = await sb.from("transactions").insert(rows);
    if (error) { if (path) sb.storage.from("receipts").remove([path]); A.busy = false; A.err = error.code === "23505" ? t("dupSaved") : error.message; return render(); }
    if (A.receipt) URL.revokeObjectURL(A.receipt.url);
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
    const stepper = full && L.all ? `<b class="month">${t("allMonths")}</b>` : `<div class="stepper">
        <button class="icon-btn" data-act="mshift" data-v="-1" aria-label="${t("prev")}">${ic("prev")}</button>
        <b class="month">${monthLabel()}</b>
        <button class="icon-btn" data-act="mshift" data-v="1" aria-label="${t("next")}">${ic("next")}</button></div>`;
    return `<div class="toolbar span2">
      ${stepper}
      <span class="seg" role="group" aria-label="${t("account")}">${seg("business")}${seg("personal")}${seg("all")}</span>
      ${full ? `<input type="search" data-led="q" value="${esc(L.q || "")}" placeholder="${esc(t("searchPh"))}" aria-label="${t("search")}">
        <label class="check"><input type="checkbox" data-led="all" ${L.all ? "checked" : ""}>${t("allMonths")}</label>
        <button class="btn sm" data-act="csv">${ic("download", 16)}<span>${t("exportCsv")}</span></button>${L.all ? "" : `<button class="btn sm" data-act="report">${ic("print", 16)}<span>${t("report")}</span></button>`}
        <select data-led="type" aria-label="${t("typeLbl")}" style="width:auto">${opt("all", t("typeLbl") + ": " + t("all"), L.type)}${opt("income", t("ty_income"), L.type)}${opt("expense", t("ty_expense"), L.type)}</select>
        <select data-led="cat" aria-label="${t("catLbl")}" style="width:auto">${opt("all", t("catLbl") + ": " + t("all"), L.cat)}${CATS.map((c) => opt(c, t("cat_" + c), L.cat)).join("")}</select>` : ""}
    </div>`;
  }

  function dash() {
    const L = S.led, st = stats(L.rows), td = stats(L.rows.filter((r) => r.txn_date === todayStr()));
    if (S.I.ready && !L.busy && !L.rows.length && !S.I.tx.length) {   // a brand-new shop: one clear next step instead of empty charts
      return controls(false) + `<section class="card span2">${emptyBox("add", t("emptyHomeT"), t("emptyHomeB"), `<button class="btn primary" data-act="tab" data-v="add">${t("addEntryBtn")}</button>`)}</section>`;
    }
    return controls(false) + budgetBanner() + lowStockBanner() + `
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
      ${forecastCard()}${budgetCard()}${donut(st)}${trendCard()}`;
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

  const fmtDateY = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Intl.DateTimeFormat(loc(), { day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d))); };

  function ledgerRows(shop) {
    const L = S.led, isOwner = shop.role === "owner", canWrite = shop.role !== "viewer";
    const nm = Object.fromEntries(S.team.map((m) => [m.user_id, m.name]));
    const rows = ledgerFiltered();
    let tin = 0, tout = 0;
    for (const r of rows) {
      if (r.category === "transfer") continue;
      if (r.type === "income") tin += Number(r.amount); else tout += Number(r.amount);
    }
    const body = rows.map((r) => `<div class="tx">
      <span class="d num">${L.all ? fmtDateY(r.txn_date) : fmtDate(r.txn_date)}</span>
      <div class="n"><span>${esc(r.note || t("cat_" + r.category))}</span>
        <span class="muted">${t("cat_" + r.category)} · ${t("wl_" + r.wallet)}${nm[r.created_by] ? " · " + esc(nm[r.created_by]) : ""}${r.receipt_path ? `<button class="icon-btn sm" data-act="rview" data-v="${r.id}" aria-label="${t("viewReceipt")}" title="${t("viewReceipt")}">${ic("image", 16)}</button>` : ""}${canWrite ? `<button class="icon-btn sm" data-act="edit" data-v="${r.id}" aria-label="${t("editEntry")}" title="${t("editEntry")}">${ic("edit", 16)}</button>` : ""}${isOwner ? `<button class="icon-btn sm del" data-act="del" data-v="${r.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button>` : ""}</span></div>
      <span class="a num">${r.type === "income" ? numFmt(r.amount) : ""}</span>
      <span class="a num">${r.type === "expense" ? numFmt(r.amount) : ""}</span></div>`).join("");
    return `<div class="tx head"><span>${t("colDate")}</span><span>${t("colNote")}</span><span class="a">${t("colIn")}</span><span class="a">${t("colOut")}</span></div>
      ${L.busy ? `<p class="muted pad">${t("loading")}</p>` : ""}
      ${rows.length ? body : L.busy ? "" : q ? `<p class="muted pad">${t("noMatch")}</p>` : emptyBox("ledger", t("noData"), t("emptyLedgerB"), `<button class="btn" data-act="tab" data-v="add">${t("addEntryBtn")}</button>`)}
      <div class="tx foot"><span></span><span>${t("total")} · ${rows.length} ${t("entries")}</span><span class="a num">${numFmt(tin)}</span><span class="a num">${numFmt(tout)}</span></div>
      <p class="msg" role="alert">${esc(L.err)}</p>`;
  }

  function editCard() {
    const E = S.E;
    const sel = (f, opts, pre) => `<select data-edit="${f}" aria-label="${f}">${opts.map((o) => `<option value="${o}" ${E[f] === o ? "selected" : ""}>${t(pre + o)}</option>`).join("")}</select>`;
    return `<section class="card entry span2"><h2>${t("editEntry")}</h2>
      <div class="grid2">${sel("type", TYPES, "ty_")}<input data-edit="amount" type="number" inputmode="decimal" min="0.01" step="0.01" value="${esc(E.amount)}" aria-label="${t("amount")}"></div>
      <div class="grid2">${sel("category", CATS, "cat_")}${sel("wallet", WALLETS, "wl_")}</div>
      <div class="grid2">${sel("account", ACCTS, "ac_")}<input data-edit="txn_date" type="date" value="${esc(E.txn_date)}"></div>
      <input data-edit="note" maxlength="300" value="${esc(E.note)}" placeholder="${t("note")}">
      <div class="btns"><button class="btn primary" data-act="editsave" ${E.busy ? "disabled" : ""}>${t("saveEdit")}</button><button class="btn" data-act="editcancel">${t("back")}</button></div>
      <p class="msg" role="alert">${esc(E.err)}</p></section>`;
  }

  function ledgerView(shop) {
    return controls(true) + (S.rcpt ? receiptCard() : "") + (S.E ? editCard() : "") + `<section class="card paper span2" id="paper">${ledgerRows(shop)}</section>`;
  }

  async function saveEdit() {
    const E = S.E, amt = Number(E.amount);
    if (!(amt > 0)) { E.err = t("amountNeeded"); return render(); }
    E.busy = true; E.err = ""; render();
    const { error } = await sb.from("transactions").update({ type: E.type, amount: amt, category: E.category, wallet: E.wallet, account: E.account, txn_date: E.txn_date, note: String(E.note || "").trim() || null }).eq("id", E.id);
    if (error) { E.busy = false; E.err = error.message; return render(); }
    S.E = null;
    await loadLedger();
  }

  async function loadLedger() {
    const L = S.led;
    if (!S.shopId || !/^\d{4}-\d{2}$/.test(L.month)) return;
    const [y, m] = L.month.split("-").map(Number);
    const from = `${L.month}-01`, to = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    L.busy = true; L.err = ""; render();
    const { data, error } = await sb.from("transactions")
      .select("id, type, category, amount, note, wallet, account, txn_date, created_by, receipt_path, vendor")
      .eq("shop_id", S.shopId).gte("txn_date", L.all ? "1900-01-01" : from).lte("txn_date", L.all ? "2999-12-31" : to)
      .order("txn_date", { ascending: false }).order("created_at", { ascending: false }).limit(1000);
    L.busy = false;
    if (error) L.err = error.message; else L.rows = data;
    render();
    if (S.tab === "home") loadInsights();
  }

  async function delRow(id) {
    if (!confirm(t("delAsk"))) return;
    const row = S.led.rows.find((x) => x.id === id);
    const { error } = await sb.from("transactions").delete().eq("id", id);
    if (error) S.led.err = error.message;
    else if (row && row.receipt_path) sb.storage.from("receipts").remove([row.receipt_path]);   // the photo goes with the entry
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
    if (!isOwner) return html + accountCard() + `<p class="muted span2">${t("ownerOnly")}</p>`;

    html += `<section class="card"><h2>${t("invite")}</h2>
      <label>${t("inviteRole")}<select id="inviteRole"><option value="staff">${t("role_staff")}</option><option value="viewer">${t("role_viewer")}</option></select></label>
      <label>${t("inviteExpiry")}<select id="inviteExpiry"><option value="1">${t("exp1h")}</option><option value="24" selected>${t("exp24h")}</option><option value="168">${t("exp7d")}</option></select></label>
      <button class="btn" data-act="invite">${t("createInvite")}</button>
      ${S.invite ? `<div class="code">${esc(S.invite)}</div><button class="btn" data-act="copy">${t("copy")}</button>` : ""}
      ${T.invites.length ? `<h3 class="sub">${t("pending")}</h3>${T.invites.map((i) => `<div class="row">
        <span><span class="num">${esc(i.code)}</span> <span class="muted">· ${t("role_" + i.role)} · ${fmtTime(i.expires_at)}</span></span>
        <span class="actions"><button class="btn sm" data-act="copycode" data-v="${esc(i.code)}">${t("copy")}</button>
        <button class="icon-btn sm" data-act="revoke" data-v="${i.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button></span></div>`).join("")}` : ""}
      <p class="muted">${t("inviteHint")}</p></section>`;

    html += `<section class="card"><h2>${t("budgets")}</h2><p class="muted">${t("budgetsHint")}</p>
      ${BCATS.map((c) => `<label class="bud"><span>${t("cat_" + c)}</span><input type="number" inputmode="decimal" min="0" step="1" data-bud="${c}" value="${T.budgets[c] ?? ""}" placeholder="—"></label>`).join("")}</section>`;

    html += recurringCard();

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
    return html + dataCard() + accountCard();
  }

  async function loadTeamData() {
    const T = S.T;
    if (!S.shopId || !curShop() || curShop().role !== "owner") return;
    T.busy = true; T.err = ""; render();
    loadRecurring();
    const [y, m] = S.led.month.split("-").map(Number);
    const from = `${S.led.month}-01`, to = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    const [inv, bud, stf, log] = await Promise.all([
      sb.from("shop_invites").select("id, code, role, expires_at").eq("shop_id", S.shopId).eq("status", "pending").gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }),
      sb.from("budgets").select("category, monthly_limit").eq("shop_id", S.shopId),
      sb.rpc("staff_summary", { p_shop: S.shopId, p_from: from, p_to: to }),
      sb.from("activity_log").select("id, actor_id, table_name, action, old_data, new_data, created_at").eq("shop_id", S.shopId).order("created_at", { ascending: false }).limit(50)
    ]);
    T.invites = inv.data || [];
    if (S.invite && !T.invites.some((i) => i.code === S.invite)) S.invite = "";   // a used or expired code disappears from the screen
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
      : (C.busy ? `<p class="muted">${t("loading")}</p>` : emptyBox("cash", t("noCounts"), t("emptyCashB")))}</section>`;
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

  /* ---------- dues and payments (Stage 9) ---------- */
  const remaining = (d) => r2(Number(d.amount) - Number(d.paid_amount));
  const cname = (id) => (S.D.contacts.find((c) => c.id === id) || {}).name || "—";
  const isOverdue = (d) => d.status === "open" && d.due_date && d.due_date < todayStr();
  const peopleList = () => `<datalist id="peopleList">${S.D.contacts.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist>`;

  function duesView(shop) {
    return duesList(shop.role !== "viewer", shop.role === "owner");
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
        ${isOpen ? settleRow(p, canEdit) + p.ds.map((d) => dueRow(d, canEdit, isOwner)).join("") : ""}</div>`;
    }).join("") : (D.busy ? `<p class="muted">${t("loading")}</p>` : emptyBox("dues", t("noDues"), t("emptyDuesB")))}</section>`;
    return summary + form + list;
  }

  const sumRem = (arr) => r2(arr.reduce((a, d) => a + remaining(d), 0));

  function settleRow(p, canEdit) {
    const x = Math.min(p.recv, p.pay);
    return canEdit && x > 0 ? `<div class="due"><div class="drow"><span class="muted">${t("settleHint")}</span></div><button class="btn sm" data-act="settle" data-v="${p.id}">${t("settle")} ${money(x)}</button></div>` : "";
  }

  // WhatsApp link with a ready message; Bangladeshi numbers get the 880 country code
  function waLink(d) {
    const c = S.D.contacts.find((x) => x.id === d.contact_id) || {};
    let n = String(c.phone || "").replace(/\D/g, "");
    if (/^01\d{9}$/.test(n)) n = "88" + n; else if (/^1\d{9}$/.test(n)) n = "880" + n;
    const due = d.due_date ? ` (${fmtDate(d.due_date)})` : "";
    const shopName = curShop().name, amt = money(remaining(d));
    const msg = lang === "bn"
      ? `আসসালামু আলাইকুম ${c.name || ""}, ${shopName}-এর হিসাব অনুযায়ী আপনার ${amt} বাকি আছে${due}। সুবিধামতো পরিশোধ করলে ভালো হয়, ধন্যবাদ`
      : `Hello ${c.name || ""}, a reminder from ${shopName}: ${amt} is still due${due}. Please pay when you can, thank you`;
    return `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
  }

  async function settle(id) {
    const D = S.D, ds = D.dues.filter((d) => d.contact_id === id && d.status === "open");
    const byDate = (a, b) => String(a.due_date || "9999").localeCompare(String(b.due_date || "9999"));
    const rec = ds.filter((d) => d.direction === "receivable").sort(byDate), pay = ds.filter((d) => d.direction === "payable").sort(byDate);
    const x = Math.min(sumRem(rec), sumRem(pay));
    if (!(x > 0) || !confirm(`${t("settleAsk")} ${money(x)}`)) return;
    D.busy = true; D.err = ""; render();
    try {
      for (const list of [rec, pay]) {
        let left = x;
        for (const d of list) {
          if (left <= 0) break;
          const use = Math.min(left, remaining(d)), paid = r2(Number(d.paid_amount) + use);
          const { error } = await sb.from("dues").update({ paid_amount: paid, status: paid >= Number(d.amount) ? "paid" : "open" }).eq("id", d.id);
          if (error) throw error;
          left = r2(left - use);
        }
      }
      await loadDues();
    } catch (e) { D.err = e.message || String(e); }
    D.busy = false; render();
  }

  function dueRow(d, canEdit, isOwner) {
    const D = S.D, pay = D.pay && D.pay.id === d.id ? D.pay : null, late = isOverdue(d);
    return `<div class="due ${late ? "late" : ""}">
      <div class="drow"><span>${d.direction === "receivable" ? t("theyOwe") : t("iOwe")}${d.note ? " · " + esc(d.note) : ""}<br>
        <span class="muted num">${d.due_date ? t("dueDate") + ": " + fmtDate(d.due_date) : ""}${late ? " · " + t("overdue") : ""}${Number(d.paid_amount) > 0 ? " · " + t("paid") + " " + money(d.paid_amount) : ""}</span></span>
        <b class="num">${money(remaining(d))}</b></div>
      ${canEdit && !pay ? `<div class="btns"><button class="btn sm" data-act="payopen" data-v="${d.id}">${t("recordPay")}</button>${late && d.direction === "receivable" ? `<a class="btn sm" href="${waLink(d)}" target="_blank" rel="noopener">${ic("chat", 16)}<span>${t("remind")}</span></a>` : ""}${isOwner ? `<button class="icon-btn sm" data-act="ddel" data-v="${d.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button>` : ""}</div>` : ""}
      ${pay ? `<div class="payform"><div class="grid2">
          <label>${t("amount")}<input type="number" inputmode="decimal" min="0.01" step="0.01" data-pay="amount" value="${esc(pay.amount)}"></label>
          <label>${t("wallet")}<select data-pay="wallet">${WALLETS.map((w) => `<option value="${w}" ${pay.wallet === w ? "selected" : ""}>${t("wl_" + w)}</option>`).join("")}</select></label></div>
        <label class="check"><input type="checkbox" data-pay="ledger" ${pay.ledger ? "checked" : ""}>${t("alsoLedger")}</label>
        <div class="btns"><button class="btn primary sm" data-act="paysave" ${D.busy ? "disabled" : ""}>${t("savePay")}</button><button class="btn sm" data-act="paycancel">${t("back")}</button></div></div>` : ""}</div>`;
  }

  async function loadDues() {
    const D = S.D;
    if (!S.shopId) return;
    D.busy = true; D.err = ""; render();
    const [c, d] = await Promise.all([
      sb.from("contacts").select("id, name, phone").eq("shop_id", S.shopId).order("name").limit(1000),
      sb.from("dues").select("id, contact_id, invoice_id, direction, amount, paid_amount, due_date, note, status").eq("shop_id", S.shopId).order("created_at", { ascending: false }).limit(2000)
    ]);
    D.contacts = c.data || []; D.dues = d.data || [];
    D.err = (c.error || d.error || {}).message || "";
    D.busy = false; render();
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
      D.pay = null;
      await loadDues(); loadLedger();
    } catch (e) { D.err = e.message || String(e); }
    D.busy = false; render();
  }

  async function deleteDue(id) {
    if (!confirm(t("delAsk"))) return;
    const { error } = await sb.from("dues").delete().eq("id", id);
    if (error) S.D.err = error.message;
    await loadDues();
  }

  /* ---------- account (sign out and delete) ---------- */
  async function signOutLocal() {
    // local sign-out never waits on the server, and the stored login is cleared even if it was stale
    try { await Promise.race([sb.auth.signOut({ scope: "local" }), new Promise((r) => setTimeout(r, 2000))]); } catch (_) { /* ignore */ }
    Object.keys(localStorage).filter((k) => k.startsWith("sb-")).forEach((k) => localStorage.removeItem(k));
    S.user = null; S.shops = []; S.team = []; S.shopId = null; S.tab = "home"; S.msg = ""; S.invite = "";
    S.X = { open: false, email: "", busy: false, err: "" };
  }

  function accountCard() {
    const X = S.X, email = (S.user && S.user.email) || "";
    const owned = S.shops.filter((x) => x.role === "owner").map((x) => x.name);
    if (!X.open) return `<section class="card span2"><h2>${t("account")}</h2><p class="muted">${esc(email)}</p><div class="btns"><button class="btn" data-act="tourshow">${t("tourShow")}</button></div>
      <div class="btns">${S.installEvt ? `<button class="btn" data-act="install">${t("installApp")}</button>` : ""}<button class="btn" data-act="acctopen">${t("deleteAcct")}</button></div>${S.installEvt ? "" : `<p class="muted">${t("installHint")}</p>`}</section>`;
    return `<section class="card span2"><h2>${t("deleteAcct")}</h2>
      <p>${t("deleteWarn")}</p>
      ${owned.length ? `<p class="neg"><b>${t("ownedWarn")}</b> ${esc(owned.join(", "))}</p>` : `<p class="muted">${t("staffWarn")}</p>`}
      <label>${t("typeEmail")}<input data-x="email" value="${esc(X.email)}" autocomplete="off" placeholder="${esc(email)}"></label>
      <div class="btns"><button class="btn primary" data-act="acctdelete" ${X.busy ? "disabled" : ""}>${t("deleteForever")}</button><button class="btn" data-act="acctcancel">${t("back")}</button></div>
      <p class="msg" role="alert">${esc(X.err)}</p></section>`;
  }

  async function deleteAccount() {
    const X = S.X, email = String((S.user && S.user.email) || "").toLowerCase();
    if (X.email.trim().toLowerCase() !== email) { X.err = t("emailMismatch"); return render(); }
    X.busy = true; X.err = ""; render();
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) throw new Error(t("relogin"));
      const res = await fetch(`${cfg.SUPABASE_URL}/functions/v1/delete-account`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: cfg.SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ confirm: email })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || `Function error (${res.status})`);
      await signOutLocal();
      render();
      setTimeout(() => { S.msg = t("acctDeleted"); render(); }, 150);   // the sign-out event clears messages, so set it after
      return;
    } catch (e) { X.err = e.message || String(e); }
    X.busy = false; render();
  }

  /* ---------- insights: budgets, forecast, trend, ask your ledger (Stage 10) ---------- */
  async function loadInsights() {
    if (!S.shopId) return;
    const I = S.I, [cy, cm] = todayStr().split("-").map(Number);
    const from = new Date(Date.UTC(cy, cm - 12, 1)).toISOString().slice(0, 10);
    const [b, tx, dd, cc, it] = await Promise.all([
      sb.from("budgets").select("category, monthly_limit").eq("shop_id", S.shopId),
      pageAll((a, z) => sb.from("transactions").select("type, category, amount, account, txn_date, note").eq("shop_id", S.shopId).gte("txn_date", from).order("txn_date").order("id").range(a, z)),
      sb.from("dues").select("contact_id, direction, amount, paid_amount, due_date").eq("shop_id", S.shopId).eq("status", "open").limit(500),
      sb.from("contacts").select("id, name").eq("shop_id", S.shopId).limit(1000),
      sb.from("items").select("name, quantity_on_hand, reorder_level").eq("shop_id", S.shopId).gt("reorder_level", 0).limit(500)
    ]);
    I.budgets = Object.fromEntries((b.data || []).map((x) => [x.category, Number(x.monthly_limit)]));
    I.tx = tx.data || []; I.dues = dd.data || []; I.items = it.data || []; I.ready = true;
    I.names = Object.fromEntries((cc.data || []).map((c) => [c.id, c.name]));
    if (S.tab === "home") render();
  }

  // twelve months ending this month, with the same filters as the dashboard (no transfers, chosen account)
  function monthSeries() {
    const [cy, cm] = todayStr().split("-").map(Number);
    const keys = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(cy, cm - 12 + i, 1)).toISOString().slice(0, 7));
    const map = Object.fromEntries(keys.map((k) => [k, { key: k, inc: 0, out: 0, cats: {} }]));
    for (const r of S.I.tx) {
      if (r.category === "transfer" || (S.led.acct !== "all" && r.account !== S.led.acct)) continue;
      const m = map[r.txn_date.slice(0, 7)];
      if (!m) continue;
      const a = Number(r.amount);
      if (r.type === "income") m.inc += a; else { m.out += a; m.cats[r.category] = r2((m.cats[r.category] || 0) + a); }
    }
    return keys.map((k) => map[k]);
  }

  function budgetRows() {
    const lim = S.I.budgets, spent = Object.fromEntries(stats(S.led.rows).cats);
    return Object.keys(lim).map((c) => ({ c, v: spent[c] || 0, limit: lim[c], p: (spent[c] || 0) / lim[c] })).sort((a, b) => b.p - a.p);
  }
  function budgetBanner() {
    const over = budgetRows().filter((r) => r.p >= 1);
    return over.length ? `<section class="card span2"><p class="neg"><b>${t("overBudget")}</b> ${over.map((r) => t("cat_" + r.c)).join(", ")}</p></section>` : "";
  }
  function budgetCard() {
    const rows = budgetRows();
    if (!rows.length) return "";
    return `<section class="card"><h2>${t("budgets")}</h2>${rows.map((r) => `<div class="bud-row">
        <div class="row"><span>${t("cat_" + r.c)}</span><span class="num muted">${money(r.v)} / ${money(r.limit)}</span></div>
        <div class="cb-track"><div class="cb-fill ${r.p >= 1 ? "over" : r.p >= 0.8 ? "warn" : ""}" style="width:${Math.max(r.v > 0 ? 3 : 0, Math.min(100, Math.round(r.p * 100)))}%"></div></div></div>`).join("")}</section>`;
  }

  function forecastCard() {
    const L = S.led, today = todayStr();
    if (L.month !== today.slice(0, 7)) return "";
    const d = Number(today.slice(8, 10)), [y, m] = today.split("-").map(Number), N = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const st = stats(L.rows);
    if (d < 3 || (st.inc === 0 && st.out === 0)) return `<section class="card"><h2>${t("forecast")}</h2><p class="muted">${t("forecastWait")}</p></section>`;
    const projNet = r2(st.net + (st.inc / d - st.out / d) * (N - d));
    const end = `${today.slice(0, 7)}-${String(N).padStart(2, "0")}`;
    const due = S.I.dues.filter((x) => x.due_date && x.due_date <= end), rem = (x) => Number(x.amount) - Number(x.paid_amount);
    const recv = r2(due.filter((x) => x.direction === "receivable").reduce((a, x) => a + rem(x), 0));
    const pay = r2(due.filter((x) => x.direction === "payable").reduce((a, x) => a + rem(x), 0));
    return `<section class="card"><h2>${t("forecast")}</h2>
      <p class="muted">${t("forecastMonthEnd")}</p>
      <p class="figure num ${projNet < 0 ? "neg" : ""}">${projNet < 0 ? "−" : ""}${money(Math.abs(projNet))}</p>
      <div class="split"><div><span class="muted">${t("duesIn")}</span><b class="num pos">+${money(recv)}</b></div><div><span class="muted">${t("duesOut")}</span><b class="num">−${money(pay)}</b></div></div>
      <p class="muted">${t("forecastNote")}</p></section>`;
  }

  function trendCard() {
    const series = monthSeries(), i = Math.max(0, series.findIndex((x) => x.key === S.led.month));
    const shown = series.slice(Math.max(0, i - 5), i + 1);
    const max = Math.max(...shown.flatMap((x) => [x.inc, x.out]));
    if (!(max > 0)) return `<section class="card"><h2>${t("trend")}</h2><p class="muted">${S.led.busy ? t("loading") : t("noData")}</p></section>`;
    const W = 320, base = 120, bw = 14, step = W / shown.length;
    const h = (v) => Math.max(v > 0 ? 2 : 0, Math.round((v / max) * (base - 8)));
    const bars = shown.map((x, k) => {
      const cx = k * step + step / 2;
      const label = new Intl.DateTimeFormat(loc(), { month: "short", timeZone: "UTC" }).format(new Date(x.key + "-01T00:00:00Z"));
      return `<g><title>${label}: ${t("colIn")} ${money(x.inc)}, ${t("colOut")} ${money(x.out)}</title>
        <rect x="${cx - bw - 1}" y="${base - h(x.inc)}" width="${bw}" height="${h(x.inc)}" rx="3" fill="var(--d2)"/>
        <rect x="${cx + 1}" y="${base - h(x.out)}" width="${bw}" height="${h(x.out)}" rx="3" fill="var(--d1)"/>
        <text x="${cx}" y="${base + 18}" text-anchor="middle" class="tick">${label}</text></g>`;
    }).join("");
    const cur = series[i], prev = series[i - 1];
    const note = prev && prev.out > 0
      ? `<p class="muted">${t("vsLast")}: ${cur.out >= prev.out ? "+" : "−"}${new Intl.NumberFormat(loc(), { style: "percent", maximumFractionDigits: 0 }).format(Math.abs(cur.out - prev.out) / prev.out)}</p>` : "";
    return `<section class="card"><h2>${t("trend")}</h2>
      <svg viewBox="0 0 ${W} 146" role="img" aria-label="${t("trend")}" class="trend">${bars}<line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="var(--line)"/></svg>
      <div class="legendrow"><span><i style="background:var(--d2)"></i>${t("colIn")}</span><span><i style="background:var(--d1)"></i>${t("colOut")}</span></div>${note}</section>`;
  }

  function askCard() {
    const Q = S.Q;
    return `<section class="card span2"><h2>${t("askTitle")}</h2><p class="muted">${t("askHint")}</p>
      <div class="btns"><input data-q="q" value="${esc(Q.q)}" maxlength="300" placeholder="${esc(t("askPh"))}" aria-label="${t("askTitle")}" style="flex:1">
        <button class="icon-btn mic-sm ${Q.listening ? "on" : ""}" data-act="askmic" ${Q.busy ? "disabled" : ""} aria-label="${Q.listening ? t("listening") : t("speak")}" title="${Q.listening ? t("listening") : t("speak")}">${ic(Q.listening ? "stop" : "mic")}</button>
        <button class="btn primary" data-act="ask" ${Q.busy ? "disabled" : ""} style="flex:none">${Q.busy ? t("thinking") : t("ask")}</button></div>
      ${Q.listening ? `<p class="muted">${t("listening")}</p>` : Q.busy ? `<p class="muted">${t("thinking")}</p>` : ""}
      ${Q.a ? `<p class="answer">${esc(Q.a)}</p>` : ""}<p class="msg" role="alert">${esc(Q.err)}</p></section>`;
  }

  async function fnPost(name, payload) {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) throw new Error(t("relogin"));
    const send = (token) => fetch(`${cfg.SUPABASE_URL}/functions/v1/${name}`, {
      method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.SUPABASE_KEY, Authorization: `Bearer ${token}` }, body: JSON.stringify(payload)
    });
    let res = await send(session.access_token);
    if (res.status === 401) { const fresh = (await sb.auth.refreshSession()).data.session; if (fresh) res = await send(fresh.access_token); }
    const data = await res.json().catch(() => ({}));
    if (data.error) throw new Error(data.error);
    if (!res.ok) throw new Error(`${data.message || "Function error"} (${res.status})`);
    return data;
  }

  function askContext() {
    const recent = [...S.I.tx].sort((a, b) => b.txn_date.localeCompare(a.txn_date)).slice(0, 100)
      .map((r) => ({ date: r.txn_date, type: r.type, category: r.category, amount: Number(r.amount), account: r.account, note: String(r.note || "").slice(0, 60) }));
    return {
      currency: "BDT taka", accountFilter: S.led.acct, selectedMonth: S.led.month,
      months: monthSeries().map((x) => ({ month: x.key, income: r2(x.inc), expense: r2(x.out), expenseByCategory: x.cats })),
      openDues: S.I.dues.slice(0, 60).map((d) => ({ person: S.I.names[d.contact_id] || "?", direction: d.direction, remaining: r2(Number(d.amount) - Number(d.paid_amount)), due: d.due_date })),
      budgets: S.I.budgets, recentEntries: recent
    };
  }

  async function askLedger() {
    const Q = S.Q, question = Q.q.trim();
    if (!question || Q.busy) return;
    Q.busy = true; Q.err = ""; Q.a = ""; render();
    try {
      const data = await fnPost("bright-task", { ask: question, context: askContext() });
      Q.a = data.answer || "";
    } catch (e) { Q.err = e.message || String(e); }
    Q.busy = false; render();
  }

  async function askByVoice(b64) {
    const Q = S.Q;
    Q.a = "";
    try {
      const data = await fnPost("bright-task", { mode: "ask", audio: b64, mime: "audio/wav", context: askContext() });
      Q.q = data.question || Q.q;
      Q.a = data.answer || "";
    } catch (e) { Q.err = e.message || String(e); }
    Q.busy = false; render();
  }

  /* ---------- recurring entries ---------- */
  const occ = (y, m, day) => {   // m is 1-12; short months use their last day
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return `${y}-${String(m).padStart(2, "0")}-${String(Math.min(day, last)).padStart(2, "0")}`;
  };
  const occurrenceAfter = (iso, day) => {
    const [y, m] = iso.split("-").map(Number);
    return m === 12 ? occ(y + 1, 1, day) : occ(y, m + 1, day);
  };
  const firstOccurrence = (day) => {
    const today = todayStr(), [y, m] = today.split("-").map(Number), thisMonth = occ(y, m, day);
    return thisMonth >= today ? thisMonth : occurrenceAfter(thisMonth, day);
  };

  // runs when someone opens the app: adds every entry that came due, once (the TrxID-style key blocks duplicates)
  async function runRecurring() {
    const shop = curShop();
    if (!shop || shop.role === "viewer") return;
    const today = todayStr();
    const { data: rules, error } = await sb.from("recurring_entries").select("*").eq("shop_id", S.shopId).eq("active", true).lte("next_date", today);
    if (error || !rules || !rules.length) return;
    for (const r of rules) {
      let next = r.next_date, n = 0;
      while (next <= today && n < 12) {
        const { error: e } = await sb.from("transactions").insert({ shop_id: S.shopId, type: r.type, category: r.category, amount: r.amount, note: r.note, account: r.account, wallet: r.wallet, txn_date: next, ext_ref: `rec:${r.id}:${next}`, source: "manual" });
        if (e && e.code !== "23505") return;   // a real problem: try again next time
        next = occurrenceAfter(next, r.day_of_month);
        n++;
      }
      await sb.from("recurring_entries").update({ next_date: next }).eq("id", r.id);
    }
  }

  async function loadRecurring() {
    if (!S.shopId) return;
    const { data, error } = await sb.from("recurring_entries").select("id, type, category, amount, note, account, wallet, day_of_month, next_date, active").eq("shop_id", S.shopId).order("created_at");
    S.R.rules = data || [];
    if (error) S.R.err = error.message;
    render();
  }

  function recurringCard() {
    const R = S.R, f = R.form;
    const sel = (key, opts, pre) => `<select data-rform="${key}" aria-label="${key}">${opts.map((o) => `<option value="${o}" ${f[key] === o ? "selected" : ""}>${t(pre + o)}</option>`).join("")}</select>`;
    const rows = R.rules.map((r) => `<div class="row"><span>${esc(r.note || t("cat_" + r.category))}<br>
        <span class="muted num">${t("monthlyOn").replace("{n}", numFmt(r.day_of_month))} · ${t("wl_" + r.wallet)} · ${r.active ? t("nextOn") + " " + fmtDate(r.next_date) : t("paused")}</span></span>
      <span class="actions"><b class="num">${money(r.amount)}</b>
        <button class="icon-btn sm" data-act="rpause" data-v="${r.id}" aria-label="${r.active ? t("pause") : t("resume")}" title="${r.active ? t("pause") : t("resume")}">${ic(r.active ? "pause" : "play", 16)}</button>
        <button class="icon-btn sm" data-act="rdel" data-v="${r.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button></span></div>`).join("");
    const form = f ? `<div class="grid2">${sel("type", TYPES, "ty_")}<input data-rform="amount" type="number" inputmode="decimal" min="0.01" step="0.01" value="${esc(f.amount)}" placeholder="${esc(t("amount"))}" aria-label="${t("amount")}"></div>
        <div class="grid2">${sel("category", CATS, "cat_")}${sel("wallet", WALLETS, "wl_")}</div>
        <div class="grid2">${sel("account", ACCTS, "ac_")}<input data-rform="day" type="number" inputmode="numeric" min="1" max="31" step="1" value="${esc(f.day)}" placeholder="${esc(t("dayOfMonth"))}" aria-label="${t("dayOfMonth")}"></div>
        <input data-rform="note" maxlength="300" value="${esc(f.note)}" placeholder="${esc(t("note"))}" aria-label="${t("note")}">
        <div class="btns"><button class="btn primary" data-act="rsave" ${R.busy ? "disabled" : ""}>${t("saveRule")}</button><button class="btn" data-act="rcancel">${t("back")}</button></div>`
      : `<button class="btn" data-act="rnew">${t("addRecurring")}</button>`;
    return `<section class="card"><h2>${t("recurring")}</h2><p class="muted">${t("recurringHint")}</p>
      ${rows || `<p class="muted">${t("noRecurring")}</p>`}${form}<p class="msg" role="alert">${esc(R.err)}</p></section>`;
  }

  async function saveRecurring() {
    const R = S.R, f = R.form, amount = Number(f.amount), day = Math.round(Number(f.day));
    if (!(amount > 0)) { R.err = t("amountNeeded"); return render(); }
    if (!(day >= 1 && day <= 31)) { R.err = t("dayNeeded"); return render(); }
    R.busy = true; R.err = ""; render();
    const { error } = await sb.from("recurring_entries").insert({ shop_id: S.shopId, type: f.type, category: f.category, amount, note: String(f.note || "").trim() || null, account: f.account, wallet: f.wallet, day_of_month: day, next_date: firstOccurrence(day) });
    R.busy = false;
    if (error) { R.err = error.message; return render(); }
    R.form = null;
    await loadRecurring();
  }

  async function toggleRecurring(id) {
    const r = S.R.rules.find((x) => x.id === id);
    // resuming starts from the next upcoming date, so paused months are not backfilled
    const patch = r.active ? { active: false } : { active: true, next_date: firstOccurrence(r.day_of_month) };
    const { error } = await sb.from("recurring_entries").update(patch).eq("id", id);
    if (error) S.R.err = error.message;
    await loadRecurring();
  }

  async function deleteRecurring(id) {
    if (!confirm(t("delAsk"))) return;
    const { error } = await sb.from("recurring_entries").delete().eq("id", id);
    if (error) S.R.err = error.message;
    await loadRecurring();
  }

  /* ---------- stock (Stage 11) ---------- */
  const isLow = (i) => Number(i.reorder_level) > 0 && Number(i.quantity_on_hand) <= Number(i.reorder_level);

  function lowStockBanner() {
    const low = S.I.items.filter(isLow);
    return low.length ? `<section class="card span2"><p class="neg"><b>${t("lowStock")}</b> ${low.map((i) => esc(i.name)).join(", ")}</p></section>` : "";
  }

  async function loadStock() {
    if (!S.shopId) return;
    const K = S.K;
    K.busy = true; K.err = ""; render();
    const { data, error } = await sb.from("items").select("id, name, unit, quantity_on_hand, reorder_level, cost_price, sale_price").eq("shop_id", S.shopId).order("name").limit(1000);
    K.items = data || [];
    if (error) K.err = error.message;
    K.busy = false; render();
  }

  async function loadMoves(id) {
    const { data } = await sb.from("stock_movements").select("change, reason, unit_price, created_at").eq("item_id", id).order("created_at", { ascending: false }).limit(10);
    S.K.mv[id] = data || [];
    render();
  }

  function stockView(shop) {
    const K = S.K, canEdit = shop.role !== "viewer", isOwner = shop.role === "owner", f = K.form;
    const lowN = K.items.filter(isLow).length;
    const value = r2(K.items.reduce((a, i) => a + Number(i.quantity_on_hand) * Number(i.cost_price || 0), 0));
    const summary = `<section class="card span2"><div class="split3">
        <div><span class="muted">${t("stkItems")}</span><b class="num">${numFmt(K.items.length)}</b></div>
        <div><span class="muted">${t("stkLowN")}</span><b class="num ${lowN ? "neg" : ""}">${numFmt(lowN)}</b></div>
        <div><span class="muted">${t("stkValue")}</span><b class="num">${money(value)}</b></div></div>
      ${canEdit && !f ? `<button class="btn primary" data-act="stkadd">${t("stkAdd")}</button>` : ""}
      <p class="muted">${t("stkHint")}</p>${f ? "" : `<p class="msg" role="alert">${esc(K.err)}</p>`}</section>`;
    const form = f ? `<section class="card span2"><h2>${f.id ? t("stkEdit") : t("stkAdd")}</h2>
        <div class="grid2"><label>${t("stkName")}<input data-kform="name" maxlength="100" value="${esc(f.name)}"></label>
          <label>${t("stkUnit")}<input data-kform="unit" list="unitList" maxlength="20" value="${esc(f.unit)}"></label></div>
        <datalist id="unitList"><option value="pcs"><option value="kg"><option value="g"><option value="litre"><option value="box"><option value="dozen"><option value="metre"></datalist>
        ${f.id ? "" : `<label>${t("stkOpening")}<input data-kform="opening" type="number" inputmode="decimal" min="0" step="any" value="${esc(f.opening)}"></label>`}
        <label>${t("stkReorder")}<input data-kform="reorder" type="number" inputmode="decimal" min="0" step="any" value="${esc(f.reorder)}"></label>
        <div class="grid2"><label>${t("stkCost")}<input data-kform="cost" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(f.cost)}"></label>
          <label>${t("stkSale")}<input data-kform="sale" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(f.sale)}"></label></div>
        <div class="btns"><button class="btn primary" data-act="stksave" ${K.busy ? "disabled" : ""}>${t("stkSave")}</button><button class="btn" data-act="stkcancel">${t("back")}</button></div>
        <p class="msg" role="alert">${esc(K.err)}</p></section>` : "";
    const list = `<section class="card span2"><h2>${t("stkProducts")}</h2>${K.items.length ? K.items.map((i) => {
      const open = K.open[i.id], out = Number(i.quantity_on_hand) <= 0;
      return `<div class="person"><button class="prow" data-act="stkitem" data-v="${i.id}" aria-expanded="${!!open}">
          <span><b>${esc(i.name)}</b>${isLow(i) ? ` <span class="badge low">${out ? t("stkOutOf") : t("stkLow")}</span>` : ""}<br><span class="muted num">${i.sale_price != null ? t("stkSale") + " " + money(i.sale_price) : ""}</span></span>
          <span class="num">${numFmt(i.quantity_on_hand)} ${esc(i.unit)}</span>${ic(open ? "up" : "down")}</button>
        ${open ? stockDetail(i, canEdit, isOwner) : ""}</div>`;
    }).join("") : (K.busy ? `<p class="muted">${t("loading")}</p>` : emptyBox("stock", t("stkNone"), t("emptyStockB")))}</section>`;
    return summary + form + list;
  }

  function stockDetail(i, canEdit, isOwner) {
    const K = S.K, m = K.move && K.move.id === i.id ? K.move : null, hist = K.mv[i.id] || [];
    const actions = canEdit && !m ? `<div class="btns"><button class="btn sm" data-act="stkmove" data-v="${i.id}" data-k="in">${t("stkIn")}</button><button class="btn sm" data-act="stkmove" data-v="${i.id}" data-k="out">${t("stkOut")}</button><button class="btn sm" data-act="stkmove" data-v="${i.id}" data-k="adjust">${t("stkAdjust")}</button></div>
        <div class="btns"><button class="btn sm" data-act="stkedit" data-v="${i.id}">${t("stkEdit")}</button>${isOwner ? `<button class="icon-btn sm" data-act="stkdel" data-v="${i.id}" aria-label="${t("del")}" title="${t("del")}">${ic("trash", 16)}</button>` : ""}</div>` : "";
    const form = m ? `<div class="payform">
        <label>${m.kind === "adjust" ? t("stkCounted") : t("qty")}<input data-kmove="qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(m.qty)}"></label>
        ${m.kind === "adjust" ? "" : `<div class="grid2"><label>${t("unitPrice")}<input data-kmove="price" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(m.price)}"></label>
          <label>${t("wallet")}<select data-kmove="wallet">${WALLETS.map((w) => `<option value="${w}" ${m.wallet === w ? "selected" : ""}>${t("wl_" + w)}</option>`).join("")}</select></label></div>
          <label class="check"><input type="checkbox" data-kmove="ledger" ${m.ledger ? "checked" : ""}>${t("alsoLedger")}</label>`}
        <div class="btns"><button class="btn primary sm" data-act="stkmovesave" ${K.busy ? "disabled" : ""}>${t("stkSaveMove")}</button><button class="btn sm" data-act="stkmovecancel">${t("back")}</button></div>
        <p class="msg" role="alert">${esc(K.err)}</p></div>` : "";
    return `<div class="due"><div class="drow"><span class="muted num">${t("stkReorder")}: ${numFmt(i.reorder_level || 0)} · ${t("stkCost")}: ${i.cost_price != null ? money(i.cost_price) : "—"}</span></div>${actions}${form}
      ${hist.length ? `<h3 class="sub">${t("stkHistory")}</h3>${hist.map((h) => `<div class="drow"><span class="muted num">${fmtDate(h.created_at.slice(0, 10))} · ${t("r_" + h.reason)}</span><b class="num">${Number(h.change) > 0 ? "+" : ""}${numFmt(h.change)}</b></div>`).join("")}` : ""}</div>`;
  }

  async function saveItem() {
    const K = S.K, f = K.form, name = String(f.name || "").trim();
    if (!name) { K.err = t("stkNameNeeded"); return render(); }
    const row = { name, unit: String(f.unit || "pcs").trim() || "pcs", reorder_level: Number(f.reorder) || 0, cost_price: f.cost === "" ? null : Number(f.cost), sale_price: f.sale === "" ? null : Number(f.sale) };
    K.busy = true; K.err = ""; render();
    try {
      if (f.id) {
        const { error } = await sb.from("items").update(row).eq("id", f.id);
        if (error) throw error;
      } else {
        const { data, error } = await sb.from("items").insert({ shop_id: S.shopId, ...row }).select("id").single();
        if (error) throw error;
        const opening = Number(f.opening);
        if (opening > 0) {
          const { error: e2 } = await sb.from("stock_movements").insert({ shop_id: S.shopId, item_id: data.id, change: opening, reason: "adjustment", note: t("stkOpeningNote") });
          if (e2) throw e2;
        }
      }
      K.form = null;
      await loadStock();
    } catch (e) { K.err = e.code === "23505" ? t("stkExists") : (e.message || String(e)); }
    K.busy = false; render();
  }

  async function saveMove() {
    const K = S.K, m = K.move, it = K.items.find((x) => x.id === m.id), onHand = Number(it.quantity_on_hand), qty = Number(m.qty);
    if (m.kind === "adjust" ? !(qty >= 0 && m.qty !== "") : !(qty > 0)) { K.err = t("stkQtyNeeded"); return render(); }
    const change = m.kind === "in" ? qty : m.kind === "out" ? -qty : r2(qty - onHand);
    if (change === 0) { K.err = t("stkNoChange"); return render(); }
    if (m.kind === "out" && qty > onHand && !confirm(t("stkNeg"))) return;
    const price = Number(m.price) || 0;
    K.busy = true; K.err = ""; render();
    try {
      let txId = null;
      if (m.kind !== "adjust" && m.ledger && price > 0) {
        const inn = m.kind === "in";
        const { data, error } = await sb.from("transactions").insert({ shop_id: S.shopId, type: inn ? "expense" : "income", category: inn ? "inventory" : "sales", amount: r2(qty * price), wallet: m.wallet, account: "business", note: `${inn ? t("stkBought") : t("stkSold")} ${it.name} × ${numFmt(qty)}`, source: "manual" }).select("id").single();
        if (error) throw error;
        txId = data.id;
      }
      const { error } = await sb.from("stock_movements").insert({ shop_id: S.shopId, item_id: it.id, transaction_id: txId, change, reason: m.kind === "in" ? "purchase" : m.kind === "out" ? "sale" : "adjustment", unit_price: price > 0 ? price : null });
      if (error) throw error;
      K.move = null;
      await loadStock(); loadMoves(it.id); loadLedger();
    } catch (e) { K.err = e.message || String(e); }
    K.busy = false; render();
  }

  async function deleteItem(id) {
    if (!confirm(t("delAsk"))) return;
    const { error } = await sb.from("items").delete().eq("id", id);
    if (error) S.K.err = error.message;
    await loadStock();
  }

  /* ---------- export, report, your data (Stage 12) ---------- */
  async function pageAll(make) {   // the API returns at most 1000 rows per request, so read in pages
    let all = [], from = 0;
    for (;;) {
      const { data, error } = await make(from, from + 999);
      if (error) return { data: all, error };
      all = all.concat(data || []);
      if (!data || data.length < 1000) return { data: all, error: null };
      from += 1000;
    }
  }
  const fetchAll = async (tb) => {
    const r = await pageAll((a, z) => sb.from(tb).select("*").eq("shop_id", S.shopId).order("id").range(a, z));
    if (r.error) throw r.error;
    return r.data;
  };

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const csvCell = (v) => {
    let x = String(v ?? "");
    if (/^[=+@]/.test(x) || /^-[^0-9.]/.test(x)) x = "'" + x;   // stops spreadsheet formulas from running
    return /[",\n\r]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x;
  };
  const toCsv = (head, rows) => "\ufeff" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");   // BOM keeps Bangla correct in Excel
  const entryRow = (r, nm) => [r.txn_date, t("ty_" + r.type), t("cat_" + r.category), r.amount, t("wl_" + r.wallet), t("ac_" + r.account), r.note || "", nm[r.created_by] || ""];
  const entryHead = () => [t("colDate"), t("typeLbl"), t("catLbl"), t("amount"), t("wallet"), t("account"), t("note"), t("addedBy")];
  const teamNames = () => Object.fromEntries(S.team.map((m) => [m.user_id, m.name]));

  function ledgerFiltered() {
    const L = S.led, q = (L.q || "").trim().toLowerCase(), nm = teamNames();
    return L.rows.filter((r) => (L.acct === "all" || r.account === L.acct) &&
      (L.type === "all" || r.type === L.type) && (L.cat === "all" || r.category === L.cat) &&
      (!q || [r.note, r.category, t("cat_" + r.category), t("wl_" + r.wallet), nm[r.created_by], String(r.amount)].some((x) => String(x || "").toLowerCase().includes(q))));
  }

  function exportCsv() {
    const nm = teamNames();
    download(`kothakhata-${S.led.all ? "all" : S.led.month}.csv`, toCsv(entryHead(), ledgerFiltered().map((r) => entryRow(r, nm))), "text/csv;charset=utf-8");
  }

  function reportView(shop) {
    const L = S.led, st = stats(L.rows), rows = L.rows.filter((r) => L.acct === "all" || r.account === L.acct);
    const pct = (v) => new Intl.NumberFormat(loc(), { style: "percent", maximumFractionDigits: 0 }).format(st.out ? v / st.out : 0);
    return `<section class="card"><div class="row"><h2>${esc(shop.name)}</h2><span class="num muted">${monthLabel()} · ${t(L.acct === "all" ? "all" : "ac_" + L.acct)}</span></div>
      <div class="split3"><div><span class="muted">${t("inflow")}</span><b class="num pos">${money(st.inc)}</b></div>
        <div><span class="muted">${t("outflow")}</span><b class="num">${money(st.out)}</b></div>
        <div><span class="muted">${t("net")}</span><b class="num ${st.net < 0 ? "neg" : ""}">${st.net < 0 ? "−" : ""}${money(Math.abs(st.net))}</b></div></div>
      <h3 class="sub">${t("byCat")}</h3>
      ${st.cats.length ? st.cats.map(([c, v]) => `<div class="row"><span>${t("cat_" + c)}</span><span class="num">${money(v)} <span class="muted">${pct(v)}</span></span></div>`).join("") : `<p class="muted">${t("noData")}</p>`}
      <h3 class="sub">${t("ledger")}</h3>
      <div class="tx head"><span>${t("colDate")}</span><span>${t("colNote")}</span><span class="a">${t("colIn")}</span><span class="a">${t("colOut")}</span></div>
      ${rows.map((r) => `<div class="tx"><span class="d num">${fmtDate(r.txn_date)}</span>
        <div class="n"><span>${esc(r.note || t("cat_" + r.category))}</span><span class="muted">${t("cat_" + r.category)} · ${t("wl_" + r.wallet)}</span></div>
        <span class="a num">${r.type === "income" ? numFmt(r.amount) : ""}</span><span class="a num">${r.type === "expense" ? numFmt(r.amount) : ""}</span></div>`).join("")}
      <p class="muted">${t("generated")}: ${fmtDate(todayStr())} · KothaKhata</p>
      <div class="btns no-print"><button class="btn primary" data-act="print">${ic("print")}<span>${t("printPdf")}</span></button><button class="btn" data-act="reportclose">${t("back")}</button></div></section>`;
  }

  function dataCard() {
    const Z = S.Z, shop = curShop();
    return `<section class="card span2"><h2>${t("yourData")}</h2>
      <div class="btns"><button class="btn" data-act="exportall" ${Z.busy ? "disabled" : ""}>${ic("download", 16)}<span>${Z.busy ? t("exporting") : t("exportAll")}</span></button>
        <button class="btn" data-act="exportentries" ${Z.busy ? "disabled" : ""}>${ic("download", 16)}<span>${t("exportEntries")}</span></button></div>
      ${Z.open ? `<p class="neg"><b>${t("deleteShopWarn")}</b></p>
        <label>${t("typeShop")}<input data-z="name" value="${esc(Z.name)}" autocomplete="off" placeholder="${esc(shop.name)}"></label>
        <div class="btns"><button class="btn primary" data-act="zdelete" ${Z.busy ? "disabled" : ""}>${t("deleteForever")}</button><button class="btn" data-act="zcancel">${t("back")}</button></div>`
        : `<button class="btn" data-act="zopen">${t("deleteShop")}</button>`}
      <p class="msg" role="alert">${esc(Z.err)}</p></section>`;
  }

  async function exportAll() {
    const Z = S.Z;
    Z.busy = true; Z.err = ""; render();
    try {
      const out = { app: "KothaKhata", exported_at: new Date().toISOString(), shop: { name: curShop().name } };
      for (const tb of ["transactions", "dues", "contacts", "cash_closings", "items", "stock_movements", "budgets", "recurring_entries"]) out[tb] = await fetchAll(tb);
      download(`kothakhata-backup-${todayStr()}.json`, JSON.stringify(out, null, 2), "application/json");
    } catch (e) { Z.err = e.message || String(e); }
    Z.busy = false; render();
  }

  async function exportEntries() {
    const Z = S.Z;
    Z.busy = true; Z.err = ""; render();
    try {
      const rows = (await fetchAll("transactions")).sort((a, b) => b.txn_date.localeCompare(a.txn_date)), nm = teamNames();
      download(`kothakhata-all-entries-${todayStr()}.csv`, toCsv(entryHead(), rows.map((r) => entryRow(r, nm))), "text/csv;charset=utf-8");
    } catch (e) { Z.err = e.message || String(e); }
    Z.busy = false; render();
  }

  async function deleteShop() {
    const Z = S.Z, shop = curShop();
    if (Z.name.trim() !== shop.name.trim()) { Z.err = t("nameMismatch"); return render(); }
    Z.busy = true; Z.err = ""; render();
    try {
      try {   // receipt photos live in storage and are not removed by the database cascade
        const { data: files } = await sb.storage.from("receipts").list(S.shopId, { limit: 1000 });
        if (files && files.length) await sb.storage.from("receipts").remove(files.map((f) => `${S.shopId}/${f.name}`));
      } catch (_) { /* nothing to clean up */ }
      const { error } = await sb.from("shops").delete().eq("id", S.shopId);
      if (error) throw error;
      S.Z = { open: false, name: "", busy: false, err: "" };
      S.shopId = null; S.tab = "home"; localStorage.removeItem("shop");
      await load();
      return;
    } catch (e) { Z.err = e.message || String(e); }
    Z.busy = false; render();
  }

  /* ---------- receipt photos (Stage 13) ---------- */
  const clearReceipt = () => { if (S.add.receipt) { URL.revokeObjectURL(S.add.receipt.url); S.add.receipt = null; } };
  const receiptCard = () => `<section class="card span2"><img class="rcpt" src="${esc(S.rcpt)}" alt="${t("receipt")}"><button class="btn" data-act="rclose">${t("back")}</button></section>`;

  async function shrinkImage(file, max = 1280, quality = 0.8) {   // phone photos are huge; this keeps them small and readable
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    return new Promise((res) => c.toBlob(res, "image/jpeg", quality));
  }

  async function scanReceipt(file) {
    const A = S.add;
    clearReceipt();
    A.busy = true; A.err = ""; A.saved = 0; render();
    try {
      const blob = await shrinkImage(file);
      A.receipt = { blob, url: URL.createObjectURL(blob) };
      await callParser({ receipt: await toBase64(blob), mime: "image/jpeg" });
      if (!A.entries) clearReceipt();   // nothing readable, so keep nothing
    } catch (e) { clearReceipt(); A.busy = false; A.err = t("receiptFail"); render(); }
  }

  /* ---------- welcome tour and empty states ---------- */
  const TOUR = [["mic", "tour1t", "tour1b"], ["edit", "tour2t", "tour2b"], ["home", "tour3t", "tour3b"], ["team", "tour4t", "tour4b"]];
  const tourSeen = () => { try { return localStorage.getItem("tourDone") === "1"; } catch (_) { return true; } };
  function endTour() {
    try { localStorage.setItem("tourDone", "1"); } catch (_) { /* private mode */ }
    S.tour.open = false; render();
  }
  function tourHtml() {
    const T = S.tour;
    if (!T.open) return "";
    const [icn, title, body] = TOUR[T.step], last = T.step === TOUR.length - 1;
    return `<div class="tour-back" role="dialog" aria-modal="true" aria-labelledby="tourTitle">
      <div class="card tour">
        <div class="tour-ic">${ic(icn, 24)}</div>
        <h2 id="tourTitle">${t(title)}</h2><p>${t(body)}</p>
        <div class="dots" role="img" aria-label="${numFmt(T.step + 1)} / ${numFmt(TOUR.length)}">${TOUR.map((_, i) => `<i class="${i === T.step ? "on" : ""}"></i>`).join("")}</div>
        <div class="btns"><button class="btn quiet" data-act="tourskip">${t("tourSkip")}</button>${T.step > 0 ? `<button class="btn" data-act="tourback">${t("tourBack")}</button>` : ""}
          <button class="btn primary" data-act="tournext">${last ? t("tourDone") : t("tourNext")}</button></div>
      </div></div>`;
  }
  function emptyBox(icon, title, hint, action = "") {
    return `<div class="empty">${ic(icon, 24)}<b>${title}</b><span class="muted">${hint}</span>${action}</div>`;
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
    await runRecurring();
    if (S.shops.length && !tourSeen()) S.tour = { open: true, step: 0 };
    S.loading = false; render();
    loadLedger();
  }

  async function createInvite() {
    const role = $("#inviteRole").value;
    const { data, error } = await sb.from("shop_invites")
      .insert({ shop_id: S.shopId, role, expires_at: new Date(Date.now() + Number($("#inviteExpiry").value || 24) * 3600000).toISOString() }).select("code").single();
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
    } else if (act === "tab") { S.tab = v; if (v === "home") S.led.all = false; render(); if (v === "home" || v === "ledger") loadLedger(); else if (v === "stock") loadStock(); else if (v === "team") { loadTeam().then(render); loadTeamData(); } else if (v === "cash") loadCash(); else if (v === "dues") loadDues(); }
    else if (act === "acct") { S.led.acct = v; render(); }
    else if (act === "mshift") shiftMonth(+v);
    else if (act === "rmmember") removeMember(v);
    else if (act === "revoke") revokeInvite(v);
    else if (act === "leave") leaveShop();
    else if (act === "cashedit") { const ex = S.C.existing; S.C.counted = String(ex.counted_cash); S.C.note = ex.note || ""; S.C.edit = true; render(); }
    else if (act === "cashcancel") { S.C.edit = false; S.C.err = ""; render(); }
    else if (act === "cashsave") saveCash();
    else if (act === "tournext") { if (S.tour.step >= TOUR.length - 1) endTour(); else { S.tour.step++; render(); } }
    else if (act === "tourback") { S.tour.step = Math.max(0, S.tour.step - 1); render(); }
    else if (act === "tourskip") endTour();
    else if (act === "tourshow") { S.tour = { open: true, step: 0 }; render(); }
    else if (act === "scan") { const fi = $("#rcptFile"); if (fi) fi.click(); }
    else if (act === "rview") {
      const r = S.led.rows.find((x) => x.id === v);
      sb.storage.from("receipts").createSignedUrl(r.receipt_path, 600).then(({ data, error }) => {
        if (error) S.led.err = error.message; else S.rcpt = data.signedUrl;
        render(); window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    else if (act === "rclose") { S.rcpt = null; render(); }
    else if (act === "csv") exportCsv();
    else if (act === "report") { S.report = true; render(); window.scrollTo({ top: 0 }); }
    else if (act === "reportclose") { S.report = false; render(); }
    else if (act === "print") window.print();
    else if (act === "exportall") exportAll();
    else if (act === "exportentries") exportEntries();
    else if (act === "zopen") { S.Z.open = true; S.Z.err = ""; render(); }
    else if (act === "zcancel") { S.Z = { open: false, name: "", busy: false, err: "" }; render(); }
    else if (act === "zdelete") deleteShop();
    else if (act === "install") { const ev = S.installEvt; S.installEvt = null; render(); if (ev) ev.prompt(); }
    else if (act === "stkadd") { S.K.form = { id: null, name: "", unit: "pcs", opening: "", reorder: "", cost: "", sale: "" }; S.K.err = ""; render(); }
    else if (act === "stkcancel") { S.K.form = null; S.K.err = ""; render(); }
    else if (act === "stksave") saveItem();
    else if (act === "stkitem") { S.K.open[v] = !S.K.open[v]; S.K.move = null; render(); if (S.K.open[v]) loadMoves(v); }
    else if (act === "stkedit") { const i = S.K.items.find((x) => x.id === v); S.K.form = { id: i.id, name: i.name, unit: i.unit, opening: "", reorder: String(i.reorder_level || ""), cost: i.cost_price == null ? "" : String(i.cost_price), sale: i.sale_price == null ? "" : String(i.sale_price) }; S.K.err = ""; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else if (act === "stkdel") deleteItem(v);
    else if (act === "stkmove") { const i = S.K.items.find((x) => x.id === v), kind = a.dataset.k; S.K.move = { id: v, kind, qty: kind === "adjust" ? String(i.quantity_on_hand) : "", price: kind === "in" ? String(i.cost_price ?? "") : kind === "out" ? String(i.sale_price ?? "") : "", wallet: "cash", ledger: true }; S.K.err = ""; render(); }
    else if (act === "stkmovecancel") { S.K.move = null; S.K.err = ""; render(); }
    else if (act === "stkmovesave") saveMove();
    else if (act === "rnew") { S.R.form = { type: "expense", amount: "", category: "rent", wallet: "cash", account: "business", day: "1", note: "" }; S.R.err = ""; render(); }
    else if (act === "rcancel") { S.R.form = null; S.R.err = ""; render(); }
    else if (act === "rsave") saveRecurring();
    else if (act === "rpause") toggleRecurring(v);
    else if (act === "rdel") deleteRecurring(v);
    else if (act === "ask") askLedger();
    else if (act === "askmic") askMic();
    else if (act === "acctopen") { S.X.open = true; S.X.err = ""; render(); }
    else if (act === "acctcancel") { S.X = { open: false, email: "", busy: false, err: "" }; render(); }
    else if (act === "acctdelete") deleteAccount();
    else if (act === "edit") { const r = S.led.rows.find((x) => x.id === v); S.E = { id: r.id, type: r.type, amount: String(r.amount), category: r.category, wallet: r.wallet, account: r.account, txn_date: r.txn_date, note: r.note || "", busy: false, err: "" }; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else if (act === "editcancel") { S.E = null; render(); }
    else if (act === "editsave") saveEdit();
    else if (act === "settle") settle(v);
    else if (act === "dform") { S.D.form = { direction: "receivable", person: "", phone: "", amount: "", due_date: "", note: "" }; S.D.err = ""; render(); }
    else if (act === "fdir") { S.D.form.direction = v; render(); }
    else if (act === "dcancel") { S.D.form = null; S.D.err = ""; render(); }
    else if (act === "dsave") saveDue();
    else if (act === "person") { S.D.open[v] = !S.D.open[v]; S.D.pay = null; render(); }
    else if (act === "payopen") { const d = S.D.dues.find((x) => x.id === v); S.D.pay = { id: v, amount: String(remaining(d)), wallet: "cash", ledger: true }; S.D.err = ""; render(); }
    else if (act === "paycancel") { S.D.pay = null; S.D.err = ""; render(); }
    else if (act === "paysave") savePay();
    else if (act === "ddel") deleteDue(v);
    else if (act === "copycode") { try { await navigator.clipboard.writeText(v); a.textContent = t("copied"); } catch (_) {} }
    else if (act === "del") delRow(v);
    else if (act === "logout") { await signOutLocal(); render(); }
    else if (act === "swap") { e.preventDefault(); S.mode = S.mode === "login" ? "signup" : "login"; S.msg = ""; render(); }
    else if (act === "invite") createInvite();
    else if (act === "vlang") { S.add.text = ($("#addText") ? $("#addText").value : S.add.text); S.voice = v; localStorage.setItem("voiceLang", v); render(); }
    else if (act === "mic") mic();
    else if (act === "pastesms") pasteSms();
    else if (act === "parse") parse();
    else if (act === "drop") { S.add.entries.splice(+v, 1); if (!S.add.entries.length) { S.add.entries = null; clearReceipt(); } render(); }
    else if (act === "back") { S.add.entries = null; S.add.err = ""; clearReceipt(); render(); }
    else if (act === "save") saveEntries();
    else if (act === "copy") {
      try { await navigator.clipboard.writeText(S.invite); a.textContent = t("copied"); } catch (_) {}
    }
  });

  app.addEventListener("change", async (e) => {
    if (e.target.id === "rcptFile") { const file = e.target.files[0]; e.target.value = ""; if (file) scanReceipt(file); return; }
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
    if (S.tab === "stock") loadStock();
  });

  app.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.dform) { S.D.form[el.dataset.dform] = el.value; return; }
    if (el.dataset.pay) { S.D.pay[el.dataset.pay] = el.type === "checkbox" ? el.checked : el.value; return; }
    if (el.dataset.cash) { cashInput(el); return; }
    if (el.dataset.z) { S.Z[el.dataset.z] = el.value; return; }
    if (el.dataset.kform) { S.K.form[el.dataset.kform] = el.value; return; }
    if (el.dataset.kmove) { S.K.move[el.dataset.kmove] = el.type === "checkbox" ? el.checked : el.value; return; }
    if (el.dataset.rform) { S.R.form[el.dataset.rform] = el.value; return; }
    if (el.dataset.q !== undefined) { S.Q.q = el.value; return; }
    if (el.dataset.x) { S.X[el.dataset.x] = el.value; return; }
    if (el.dataset.edit) { S.E[el.dataset.edit] = el.value; return; }
    if (el.dataset.led === "q") { S.led.q = el.value; const pp = $("#paper"); if (pp) pp.innerHTML = ledgerRows(curShop()); return; }
    if (el.dataset.led === "all") { S.led.all = el.checked; loadLedger(); return; }
    if (el.dataset.led) { S.led[el.dataset.led] = el.value; render(); }
    else if (el.id === "addText") S.add.text = el.value;
    else if (el.dataset.e !== undefined) S.add.entries[+el.dataset.e][el.dataset.f] = el.value;
  });

  app.addEventListener("keydown", (e) => {
    if (S.tour.open) {
      if (e.key === "Escape") { endTour(); return; }
      if (e.key === "Tab") {   // keep keyboard focus inside the dialog
        const f = [...app.querySelectorAll(".tour button")], i = f.indexOf(document.activeElement);
        if (f.length) { e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
        return;
      }
    }
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.q !== undefined) { e.preventDefault(); askLedger(); }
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
  // installable app: keep the browser's install offer, and register the service worker
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); S.installEvt = e; render(); });
  window.addEventListener("appinstalled", () => { S.installEvt = null; render(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  render();
})();
