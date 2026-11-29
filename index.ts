// Supabase Edge Function: parse-entry
// Turns a spoken/typed note (Bangla or English) into transaction entries with Gemini.
// The Gemini key stays here as a secret and never reaches the browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const CATS = ["sales", "rent_received", "service_income", "other_income", "rent", "utility",
  "repair", "inventory", "salary", "transport", "food", "transfer", "other"];
const WALLETS = ["cash", "bkash", "nagad", "rocket", "bank", "other"];
const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.8-flash";
// tried in order if the first model is busy (503/429) or not available (404)
const FALLBACKS = ["gemini-3.5-flash-lite", "gemini-3.7-flash"];

const SYSTEM = `You turn a shopkeeper's spoken or typed note (Bangla, English or mixed) into bookkeeping entries.
Return one entry per separate money movement.
- type: "income" if money came in, "expense" if money went out.
- amount: a plain number in taka. Convert Bangla digits (০-৯). "হাজার"/"k" = 1000, "লাখ" = 100000. Never invent an amount.
- category: sales, rent_received, service_income, other_income, rent, utility (electricity, gas, water, internet, phone), repair, inventory, salary (wages), transport, food, transfer (moving money between own wallets), other.
  inventory = anything bought to sell or use in the business: stock, goods, ingredients, spare parts, materials. If the note says "bought" an item (rice, pipe, cloth, wire) and does not say it was eaten or for a meal, choose inventory.
  food = only meals, tea, snacks, lunch or restaurant bills, clearly for eating or drinking.
- wallet: cash unless the note says bKash, Nagad, Rocket or bank.
- account: "business" unless the note clearly says personal or home/family use.
- note: a short description of what it was, written in the same language as the note (Bangla or English).
- txn_date: YYYY-MM-DD. Use today's date unless the note says another day ("yesterday"/"গতকাল" = the day before).
If the note has no money amount, return an empty list.`;

const SCHEMA = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      type: { type: "STRING", enum: ["income", "expense"] },
      amount: { type: "NUMBER" },
      category: { type: "STRING", enum: CATS },
      wallet: { type: "STRING", enum: WALLETS },
      account: { type: "STRING", enum: ["business", "personal"] },
      note: { type: "STRING" },
      txn_date: { type: "STRING" },
    },
    required: ["type", "amount", "category", "wallet", "account", "note", "txn_date"],
  },
};

const pick = (v: unknown, list: string[], d: string) => (list.includes(String(v)) ? String(v) : d);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!,
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: "Please log in again." }, 401);

    const body = await req.json();
    const text = String(body?.text ?? "").trim().slice(0, 600);
    if (!text) return json({ error: "Nothing to read. Say or type a note first." });

    // limit: 10 requests per minute and 150 per day for each user
    const now = Date.now();
    const since = (ms: number) => new Date(now - ms).toISOString();
    const { count: perMin } = await sb.from("ai_requests")
      .select("id", { count: "exact", head: true }).gte("created_at", since(60_000));
    const { count: perDay } = await sb.from("ai_requests")
      .select("id", { count: "exact", head: true }).gte("created_at", since(86_400_000));
    if ((perMin ?? 0) >= 10 || (perDay ?? 0) >= 150) {
      return json({ error: "Too many AI requests. Please wait a minute and try again." });
    }
    await sb.from("ai_requests").insert({ kind: "parse" });

    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
    const reqBody = JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: `Today is ${today}.\nNote: ${text}` }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA, temperature: 0.1 },
    });
    const models = [MODEL, ...FALLBACKS.filter((m) => m !== MODEL)];
    let res: Response | null = null;
    let lastStatus = 0;
    let lastMsg = "";
    for (const m of models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY") ?? "" },
            body: reqBody,
            signal: AbortSignal.timeout(25_000),
          },
        ).catch(() => null);
        if (res && res.ok) break;
        lastStatus = res ? res.status : 0;
        if (res) { try { lastMsg = (await res.json())?.error?.message ?? ""; } catch { /* ignore */ } }
        if ([400, 401, 403, 404].includes(lastStatus)) break; // retrying the same model will not help
        await new Promise((r) => setTimeout(r, 800));
      }
      if (res && res.ok) break;
    }
    if (!res || !res.ok) {
      return json({ error: `AI service busy or unavailable (${lastStatus || "no answer"}). ${lastMsg}`.slice(0, 300) });
    }

    const g = await res.json();
    let arr: unknown;
    try { arr = JSON.parse(g?.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]"); }
    catch { return json({ error: "Could not read the AI answer. Please try again." }); }

    const entries = (Array.isArray(arr) ? arr : []).slice(0, 10).map((e: Record<string, unknown>) => ({
      type: pick(e.type, ["income", "expense"], "expense"),
      category: pick(e.category, CATS, "other"),
      amount: Math.min(100000000, Math.round(Number(e.amount) * 100) / 100),
      note: String(e.note ?? "").slice(0, 300),
      account: pick(e.account, ["business", "personal"], "business"),
      wallet: pick(e.wallet, WALLETS, "cash"),
      txn_date: /^\d{4}-\d{2}-\d{2}$/.test(String(e.txn_date)) ? String(e.txn_date) : today,
    })).filter((e) => e.amount > 0);

    return json({ entries });
  } catch (err) {
    return json({ error: "Something went wrong: " + (err instanceof Error ? err.message : "unknown") }, 500);
  }
});
