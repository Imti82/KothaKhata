// All screen text lives here, in Bengali (bn) and English (en).
const I18N = {
  bn: {
    app: "কথাখাতা", tagline: "কথা বলুন, হিসাব রাখুন",
    login: "লগইন", signup: "সাইন আপ", email: "ইমেইল", password: "পাসওয়ার্ড",
    name: "আপনার নাম", logout: "লগআউট",
    noAccount: "অ্যাকাউন্ট নেই?", haveAccount: "অ্যাকাউন্ট আছে?",
    checkEmail: "ইমেইল চেক করে অ্যাকাউন্ট নিশ্চিত করুন, তারপর লগইন করুন।",
    setup: "config.js ফাইলে আপনার Supabase URL ও publishable key বসান।",
    welcome: "আপনার দোকান",
    welcomeSub: "নতুন দোকান খুলুন, অথবা আমন্ত্রণ কোড দিয়ে যোগ দিন",
    createShop: "নতুন দোকান", shopName: "দোকানের নাম", create: "তৈরি করুন",
    joinShop: "আমন্ত্রণ কোড আছে?", code: "কোড লিখুন", join: "যোগ দিন",
    home: "হোম", add: "যোগ", ledger: "খাতা", team: "টিম",
    soon: "শীঘ্রই আসছে", stage: "ধাপ",
    members: "সদস্য", invite: "আমন্ত্রণ", createInvite: "আমন্ত্রণ কোড তৈরি করুন",
    inviteHint: "কোডটি একজনের জন্য একবারই চলবে, আপনার বেছে নেওয়া সময়ের পর শেষ হবে",
    role_owner: "মালিক", role_staff: "স্টাফ", role_viewer: "দর্শক",
    yourRole: "আপনার ভূমিকা", inviteRole: "কোডধারীর ভূমিকা", copy: "কপি", copied: "কপি হয়েছে",
    loading: "লোড হচ্ছে…", theme: "থিম", shop: "দোকান"
  },
  en: {
    app: "KothaKhata", tagline: "Speak it, keep the books",
    login: "Log in", signup: "Sign up", email: "Email", password: "Password",
    name: "Your name", logout: "Log out",
    noAccount: "No account yet?", haveAccount: "Already have an account?",
    checkEmail: "Check your email to confirm your account, then log in.",
    setup: "Paste your Supabase URL and publishable key into config.js.",
    welcome: "Your shop",
    welcomeSub: "Open a new shop, or join one with an invite code",
    createShop: "New shop", shopName: "Shop name", create: "Create shop",
    joinShop: "Have an invite code?", code: "Enter code", join: "Join shop",
    home: "Home", add: "Add", ledger: "Ledger", team: "Team",
    soon: "Coming soon", stage: "Stage",
    members: "Members", invite: "Invite", createInvite: "Create invite code",
    inviteHint: "The code works once, for one person, and expires after the time you choose",
    role_owner: "Owner", role_staff: "Staff", role_viewer: "Viewer",
    yourRole: "Your role", inviteRole: "Role for the new member", copy: "Copy", copied: "Copied",
    loading: "Loading…", theme: "Theme", shop: "Shop"
  }
};

Object.assign(I18N.bn, {
  addTitle: "নতুন এন্ট্রি", speakIn: "ভয়েসের ভাষা:", addHint: "বলুন বা লিখুন, যেমন: আজ দোকানের ভাড়া ৫০০০ টাকা দিলাম",
  addExample: "আজ ৮৫০ টাকার তামার পাইপ কিনলাম", speak: "ট্যাপ করে বলুন", listening: "রেকর্ড হচ্ছে, থামাতে ট্যাপ করুন",
  parse: "এন্ট্রি তৈরি করুন", thinking: "বুঝে নিচ্ছি…", confirm: "ঠিক আছে কিনা দেখুন",
  confirmHint: "সেভ করার আগে প্রয়োজনে বদলে নিন", note: "বিবরণ", remove: "বাদ দিন", back: "ফিরে যান",
  saveAll: "সেভ করুন", saved: "সেভ হয়েছে", viewerNoAdd: "দর্শক হিসেবে আপনি এন্ট্রি যোগ করতে পারবেন না",
  noSpeech: "এই ব্রাউজারে ভয়েস চলে না। Chrome ব্যবহার করুন বা লিখে দিন।", micError: "মাইক্রোফোন সমস্যা:", noSpeechHeard: "কিছু শোনা যায়নি। মাইকের কাছে স্পষ্ট করে বলুন।",
  emptyText: "আগে কিছু বলুন বা লিখুন", parseFail: "বোঝা যায়নি। টাকার অঙ্কসহ আবার বলুন।",
  amountNeeded: "প্রতিটি এন্ট্রিতে টাকার অঙ্ক দিন",
  ty_income: "আয়", ty_expense: "খরচ",
  cat_sales: "বিক্রি", cat_rent_received: "ভাড়া পাওয়া", cat_service_income: "সেবার আয়", cat_other_income: "অন্যান্য আয়",
  cat_rent: "ভাড়া", cat_utility: "বিল", cat_repair: "মেরামত", cat_inventory: "মালামাল", cat_salary: "বেতন",
  cat_transport: "যাতায়াত", cat_food: "খাবার", cat_transfer: "স্থানান্তর", cat_other: "অন্যান্য",
  wl_cash: "নগদ টাকা", wl_bkash: "বিকাশ", wl_nagad: "নগদ (অ্যাপ)", wl_rocket: "রকেট", wl_bank: "ব্যাংক", wl_other: "অন্যান্য",
  ac_business: "ব্যবসা", ac_personal: "ব্যক্তিগত"
});
Object.assign(I18N.en, {
  addTitle: "New entry", speakIn: "Speak in:", addHint: "Speak or type, for example: paid 5000 taka shop rent today",
  addExample: "Bought copper pipe for 850 taka today", speak: "Tap and speak", listening: "Recording, tap to stop",
  parse: "Create entry", thinking: "Reading…", confirm: "Check the entry",
  confirmHint: "Edit anything that looks wrong before saving", note: "Note", remove: "Remove", back: "Back",
  saveAll: "Save", saved: "Saved", viewerNoAdd: "Viewers can't add entries",
  noSpeech: "Voice input isn't supported in this browser. Use Chrome, or type instead.", micError: "Microphone problem:", noSpeechHeard: "Nothing heard. Speak clearly, close to the mic.",
  emptyText: "Say or type something first", parseFail: "Couldn't read that. Try again and include the amount.",
  amountNeeded: "Every entry needs an amount",
  ty_income: "Income", ty_expense: "Expense",
  cat_sales: "Sales", cat_rent_received: "Rent received", cat_service_income: "Service income", cat_other_income: "Other income",
  cat_rent: "Rent", cat_utility: "Utility", cat_repair: "Repair", cat_inventory: "Inventory", cat_salary: "Salary",
  cat_transport: "Transport", cat_food: "Food", cat_transfer: "Transfer", cat_other: "Other",
  wl_cash: "Cash", wl_bkash: "bKash", wl_nagad: "Nagad", wl_rocket: "Rocket", wl_bank: "Bank", wl_other: "Other",
  ac_business: "Business", ac_personal: "Personal"
});

Object.assign(I18N.bn, {
  net: "নিট নগদ প্রবাহ", inflow: "মোট আয়", outflow: "মোট খরচ", today: "আজ", byCat: "খরচের ধরন",
  noData: "এই মাসে কোনো এন্ট্রি নেই", all: "সব", month: "মাস", del: "মুছুন", delAsk: "এন্ট্রিটি মুছে ফেলবেন?",
  account: "অ্যাকাউন্ট", transferNote: "স্থানান্তর হিসাবে ধরা হয় না", entries: "এন্ট্রি", typeLbl: "ধরন", catLbl: "ক্যাটাগরি"
});
Object.assign(I18N.en, {
  net: "Net cash flow", inflow: "Total in", outflow: "Total out", today: "Today", byCat: "Spending by category",
  noData: "No entries this month", all: "All", month: "Month", del: "Delete", delAsk: "Delete this entry?",
  account: "Account", transferNote: "Transfers are not counted", entries: "entries", typeLbl: "Type", catLbl: "Category"
});

Object.assign(I18N.bn, { colDate: "তারিখ", colNote: "বিবরণ", colIn: "আয়", colOut: "খরচ", total: "মোট", prev: "আগের মাস", next: "পরের মাস" });
Object.assign(I18N.en, { colDate: "Date", colNote: "Details", colIn: "In", colOut: "Out", total: "Total", prev: "Previous month", next: "Next month" });

Object.assign(I18N.bn, {
  leave: "দোকান ছাড়ুন", leaveAsk: "এই দোকান ছেড়ে যাবেন?", rmAsk: "এই সদস্যকে সরাবেন?",
  ownerOnly: "আমন্ত্রণ, বাজেট ও কার্যকলাপ শুধু মালিক দেখতে পান", pending: "অপেক্ষমাণ কোড",
  budgets: "মাসিক বাজেট", budgetsHint: "প্রতিটি খরচের ধরনের মাসিক সীমা দিন, খালি রাখলে সীমা নেই",
  byPerson: "ব্যক্তি অনুযায়ী", colPerson: "ব্যক্তি", activity: "কার্যকলাপ", noActivity: "এখনও কোনো সম্পাদনা বা মুছে ফেলা নেই",
  edited: "সম্পাদনা করেছেন", deleted: "মুছেছেন",
  tbl_transactions: "এন্ট্রি", tbl_dues: "বাকি", tbl_cash_closings: "নগদ হিসাব", tbl_invoices: "ইনভয়েস", tbl_contacts: "যোগাযোগ"
});
Object.assign(I18N.en, {
  leave: "Leave shop", leaveAsk: "Leave this shop?", rmAsk: "Remove this member?",
  ownerOnly: "Invites, budgets and activity are visible to the owner only", pending: "Pending codes",
  budgets: "Monthly budgets", budgetsHint: "Set a monthly limit per spending category, leave empty for no limit",
  byPerson: "By person", colPerson: "Person", activity: "Activity", noActivity: "No edits or deletions yet",
  edited: "edited", deleted: "deleted",
  tbl_transactions: "an entry", tbl_dues: "a due", tbl_cash_closings: "a cash closing", tbl_invoices: "an invoice", tbl_contacts: "a contact"
});
Object.assign(I18N.bn, { micAborted: "ব্রাউজার মাইক বন্ধ করে দিয়েছে, স্ক্রিন রেকর্ডার বা মাইক ব্যবহার করা অন্য অ্যাপ বন্ধ করে আবার চেষ্টা করুন" });
Object.assign(I18N.en, { micAborted: "The browser stopped the microphone. Close any app that uses the mic, such as a screen recorder, and try again" });
Object.assign(I18N.bn, { relogin: "আবার লগইন করুন" });
Object.assign(I18N.en, { relogin: "Please log in again" });
Object.assign(I18N.bn, { micBlocked: "মাইক্রোফোনের অনুমতি বন্ধ আছে, ব্রাউজারের সাইট সেটিংসে মাইক চালু করুন", audioFail: "রেকর্ডিং প্রসেস করা যায়নি, আবার চেষ্টা করুন" });
Object.assign(I18N.en, { micBlocked: "Microphone access is blocked, allow it in your browser's site settings", audioFail: "Couldn't process the recording, try again" });
Object.assign(I18N.bn, {
  cash: "নগদ", closeDay: "দিনের নগদ মেলান", closeHint: "রাতে ড্রয়ারের নগদ গুনে খাতার সাথে মেলান",
  opening: "শুরুর নগদ", cashIn: "নগদ আয়", cashOut: "নগদ খরচ", expected: "ড্রয়ারে থাকার কথা", counted: "গুনে পাওয়া নগদ",
  balanced: "মিলেছে", short: "কম", over: "বেশি", since: "শেষ গণনা", noPrev: "আগের কোনো গণনা নেই, শুরুর নগদ নিজে দিন",
  recount: "আবার গুনুন", saveCount: "গণনা সেভ করুন", history: "আগের গণনা", countNeeded: "গুনে পাওয়া নগদের পরিমাণ দিন",
  cashNote: "বিবরণ (ঐচ্ছিক)", noCounts: "এখনও কোনো গণনা নেই", hExp: "প্রত্যাশিত", hCnt: "গোনা", hDiff: "পার্থক্য",
  cashHint: "নগদ ওয়ালেটের সব এন্ট্রি ধরা হয়, ব্যক্তিগত তোলাও"
});
Object.assign(I18N.en, {
  cash: "Cash", closeDay: "Close the day", closeHint: "Count the drawer at night and compare it with the book",
  opening: "Opening cash", cashIn: "Cash in", cashOut: "Cash out", expected: "Expected in drawer", counted: "Counted cash",
  balanced: "Balanced", short: "Short", over: "Over", since: "Since last count", noPrev: "No earlier count, enter the opening cash yourself",
  recount: "Recount", saveCount: "Save count", history: "Past counts", countNeeded: "Enter the cash you counted",
  cashNote: "Note (optional)", noCounts: "No counts yet", hExp: "Expected", hCnt: "Counted", hDiff: "Diff",
  cashHint: "All cash-wallet entries count, including personal withdrawals"
});
Object.assign(I18N.bn, {
  pasteSms: "এসএমএস পেস্ট", smsHint: "বিকাশ বা নগদের এসএমএস পেস্ট করলেও চলবে", pasteFail: "ক্লিপবোর্ড পড়া যায়নি, লেখার বাক্সে পেস্ট করুন",
  trxid: "ট্রানজেকশন আইডি", dup: "আগেই সেভ করা আছে", allDup: "এগুলো সবই আগে সেভ করা আছে", dupSaved: "এই লেনদেন আগেই সেভ হয়েছে"
});
Object.assign(I18N.en, {
  pasteSms: "Paste SMS", smsHint: "You can also paste a bKash or Nagad SMS", pasteFail: "Couldn't read the clipboard, paste into the box instead",
  trxid: "TrxID", dup: "Already saved", allDup: "All of these are already saved", dupSaved: "This transaction is already saved"
});
Object.assign(I18N.bn, {
  dues: "বাকি", invoices: "ইনভয়েস", toReceive: "পাবো", toPay: "দেবো", overdue: "মেয়াদ পার", addDue: "নতুন বাকি",
  theyOwe: "তারা আমাকে দেবে", iOwe: "আমি দেবো", person: "ব্যক্তির নাম", phone: "ফোন", amount: "টাকা", dueDate: "ফেরতের তারিখ",
  saveDue: "বাকি সেভ করুন", people: "ব্যক্তি", owesYou: "পাবেন", youOwe: "দেবেন", noDues: "কোনো বাকি নেই",
  recordPay: "পেমেন্ট লিখুন", wallet: "ওয়ালেট", alsoLedger: "খাতায়ও যোগ করুন", savePay: "পেমেন্ট সেভ", paid: "পরিশোধ",
  payRange: "পরিমাণ বাকির বেশি হতে পারবে না, সর্বোচ্চ", payFrom: "পেমেন্ট পেয়েছি:", payTo: "পেমেন্ট দিয়েছি:",
  personNeeded: "ব্যক্তির নাম দিন", newInvoice: "নতুন ইনভয়েস", client: "ক্লায়েন্ট", issueDate: "ইনভয়েসের তারিখ",
  items: "আইটেম", itemDesc: "বিবরণ", qty: "পরিমাণ", unitPrice: "একক দাম", addItem: "আইটেম যোগ করুন",
  saveInvoice: "ইনভয়েস তৈরি করুন", itemsNeeded: "কমপক্ষে একটি আইটেম দিন, সাথে পরিমাণ ও দাম", billTo: "প্রাপক", status: "অবস্থা",
  st_draft: "খসড়া", st_sent: "পাঠানো", st_paid: "পরিশোধিত", st_cancelled: "বাতিল", printPdf: "প্রিন্ট / PDF",
  noInvoices: "এখনও কোনো ইনভয়েস নেই"
});
Object.assign(I18N.en, {
  dues: "Dues", invoices: "Invoices", toReceive: "To receive", toPay: "To pay", overdue: "Overdue", addDue: "Add due",
  theyOwe: "They owe me", iOwe: "I owe them", person: "Person", phone: "Phone", amount: "Amount", dueDate: "Due date",
  saveDue: "Save due", people: "People", owesYou: "Owes you", youOwe: "You owe", noDues: "No open dues",
  recordPay: "Record payment", wallet: "Wallet", alsoLedger: "Also add to the ledger", savePay: "Save payment", paid: "Paid",
  payRange: "Amount can't exceed the balance, at most", payFrom: "Payment from", payTo: "Payment to",
  personNeeded: "Enter the person's name", newInvoice: "New invoice", client: "Client", issueDate: "Issue date",
  items: "Items", itemDesc: "Description", qty: "Qty", unitPrice: "Unit price", addItem: "Add item",
  saveInvoice: "Create invoice", itemsNeeded: "Add at least one item with a quantity and price", billTo: "Bill to", status: "Status",
  st_draft: "Draft", st_sent: "Sent", st_paid: "Paid", st_cancelled: "Cancelled", printPdf: "Print or save as PDF",
  noInvoices: "No invoices yet"
});
Object.assign(I18N.bn, {
  editEntry: "এন্ট্রি সম্পাদনা", saveEdit: "পরিবর্তন সেভ করুন", search: "খুঁজুন", searchPh: "নোট, ক্যাটাগরি, নাম বা টাকা",
  allMonths: "সব মাস", noMatch: "কিছু পাওয়া যায়নি", remind: "রিমাইন্ডার", settle: "মিটমাট",
  settleHint: "পাওনা ও দেনা একে অপরের সাথে কাটাকাটি করুন", settleAsk: "কাটাকাটি করে মিটমাট করবেন?"
});
Object.assign(I18N.en, {
  editEntry: "Edit entry", saveEdit: "Save changes", search: "Search", searchPh: "Note, category, name or amount",
  allMonths: "All months", noMatch: "No matches", remind: "Remind", settle: "Settle",
  settleHint: "Offset what they owe you against what you owe them", settleAsk: "Settle by offsetting"
});
Object.assign(I18N.bn, { inviteExpiry: "কোডের মেয়াদ", exp1h: "১ ঘণ্টা", exp24h: "২৪ ঘণ্টা", exp7d: "৭ দিন" });
Object.assign(I18N.en, { inviteExpiry: "Code expires after", exp1h: "1 hour", exp24h: "24 hours", exp7d: "7 days" });
Object.assign(I18N.bn, {
  deleteAcct: "অ্যাকাউন্ট মুছুন", deleteWarn: "এটি স্থায়ীভাবে আপনার লগইন অ্যাকাউন্ট মুছে ফেলবে, ফেরানো যাবে না",
  ownedWarn: "আপনার মালিকানার দোকান ও তার সব তথ্যও মুছে যাবে:", staffWarn: "অন্য দোকানে আপনার যোগ করা এন্ট্রি থাকবে, কিন্তু আপনার নাম ছাড়া",
  typeEmail: "নিশ্চিত করতে আপনার ইমেইল লিখুন", deleteForever: "স্থায়ীভাবে মুছুন", emailMismatch: "ইমেইল মেলেনি", acctDeleted: "অ্যাকাউন্ট মুছে ফেলা হয়েছে"
});
Object.assign(I18N.en, {
  deleteAcct: "Delete my account", deleteWarn: "This permanently deletes your login account and can't be undone",
  ownedWarn: "Shops you own, and all their data, will be deleted too:", staffWarn: "Entries you added to other shops stay, without your name",
  typeEmail: "Type your email to confirm", deleteForever: "Delete permanently", emailMismatch: "The email doesn't match", acctDeleted: "Your account was deleted"
});
Object.assign(I18N.bn, {
  trend: "মাসিক আয় ও খরচ", vsLast: "গত মাসের তুলনায় খরচ", forecast: "পূর্বাভাস",
  forecastMonthEnd: "মাস শেষে প্রত্যাশিত নিট, দৈনিক গড় থেকে", forecastWait: "পূর্বাভাসের জন্য আরও কয়েক দিনের এন্ট্রি দরকার",
  duesIn: "এই মাসে পাওনা বাকি", duesOut: "এই মাসে দেনা বাকি", forecastNote: "এটি একটি আনুমানিক হিসাব",
  overBudget: "বাজেট ছাড়িয়েছে:", askTitle: "খাতাকে জিজ্ঞাসা করুন", askHint: "যেমন: এই মাসে ভাড়া বাবদ কত খরচ হয়েছে?",
  askPh: "আপনার প্রশ্ন লিখুন", ask: "জিজ্ঞাসা"
});
Object.assign(I18N.en, {
  trend: "Cash in and out by month", vsLast: "Spending vs last month", forecast: "Forecast",
  forecastMonthEnd: "Expected net at month end, from your daily average", forecastWait: "A few more days of entries are needed for a forecast",
  duesIn: "Dues to receive this month", duesOut: "Dues to pay this month", forecastNote: "This is an estimate",
  overBudget: "Over budget:", askTitle: "Ask your ledger", askHint: "For example: how much did I spend on rent this month?",
  askPh: "Type your question", ask: "Ask"
});
Object.assign(I18N.bn, {
  recurring: "প্রতি মাসের এন্ট্রি", recurringHint: "ভাড়া বা বিল প্রতি মাসে নিজে থেকে যোগ হবে, পরের বার কেউ অ্যাপ খুললে",
  addRecurring: "নতুন নিয়ম যোগ করুন", dayOfMonth: "মাসের কত তারিখে", monthlyOn: "প্রতি মাসের {n} তারিখ", nextOn: "পরের",
  paused: "বন্ধ আছে", pause: "বন্ধ করুন", resume: "চালু করুন", dayNeeded: "১ থেকে ৩১ এর মধ্যে একটি তারিখ দিন",
  saveRule: "নিয়ম সেভ করুন", noRecurring: "এখনও কোনো নিয়ম নেই"
});
Object.assign(I18N.en, {
  recurring: "Recurring entries", recurringHint: "Rent and bills are added by themselves each month, the next time someone opens the app",
  addRecurring: "Add recurring entry", dayOfMonth: "Day of the month", monthlyOn: "Monthly on day {n}", nextOn: "Next",
  paused: "Paused", pause: "Pause", resume: "Resume", dayNeeded: "Enter a day between 1 and 31",
  saveRule: "Save rule", noRecurring: "No recurring entries yet"
});
Object.assign(I18N.bn, {
  stock: "স্টক", stkItems: "পণ্য", stkLowN: "কম স্টক", stkValue: "স্টকের মূল্য", stkProducts: "পণ্যের তালিকা",
  stkAdd: "নতুন পণ্য", stkEdit: "পণ্য সম্পাদনা", stkName: "পণ্যের নাম", stkUnit: "একক", stkOpening: "শুরুর পরিমাণ",
  stkReorder: "এর নিচে নামলে সতর্ক করুন", stkCost: "কেনা দাম", stkSale: "বিক্রির দাম", stkSave: "পণ্য সেভ করুন",
  stkIn: "স্টক যোগ", stkOut: "স্টক বিক্রি", stkAdjust: "গণনা মেলান", stkCounted: "গুনে পাওয়া পরিমাণ", stkSaveMove: "সেভ করুন",
  stkLow: "কম", stkOutOf: "শেষ", stkHistory: "সাম্প্রতিক নড়াচড়া", stkNone: "এখনও কোনো পণ্য নেই",
  stkHint: "পণ্য কিনলে বা বিক্রি করলে স্টক নিজে থেকে বাড়ে-কমে", stkNeg: "স্টকের চেয়ে বেশি বিক্রি হচ্ছে, তবুও সেভ করবেন?",
  stkExists: "এই নামের পণ্য আগেই আছে", stkNameNeeded: "পণ্যের নাম দিন", stkQtyNeeded: "সঠিক পরিমাণ দিন", stkNoChange: "পরিমাণে কোনো পরিবর্তন নেই",
  stkBought: "কেনা:", stkSold: "বিক্রি:", stkOpeningNote: "শুরুর স্টক", lowStock: "কম স্টক:",
  r_purchase: "ক্রয়", r_sale: "বিক্রি", r_adjustment: "গণনা", r_return: "ফেরত"
});
Object.assign(I18N.en, {
  stock: "Stock", stkItems: "Products", stkLowN: "Low stock", stkValue: "Stock value", stkProducts: "Products",
  stkAdd: "Add product", stkEdit: "Edit product", stkName: "Product name", stkUnit: "Unit", stkOpening: "Opening quantity",
  stkReorder: "Warn me at or below", stkCost: "Cost price", stkSale: "Sale price", stkSave: "Save product",
  stkIn: "Stock in", stkOut: "Stock out", stkAdjust: "Adjust count", stkCounted: "Counted quantity", stkSaveMove: "Save",
  stkLow: "Low", stkOutOf: "Out", stkHistory: "Recent movements", stkNone: "No products yet",
  stkHint: "Stock goes up and down as you record purchases and sales", stkNeg: "This is more than you have in stock, save anyway?",
  stkExists: "A product with this name already exists", stkNameNeeded: "Enter the product name", stkQtyNeeded: "Enter a valid quantity", stkNoChange: "The quantity hasn't changed",
  stkBought: "Bought", stkSold: "Sold", stkOpeningNote: "Opening stock", lowStock: "Low stock:",
  r_purchase: "Purchase", r_sale: "Sale", r_adjustment: "Count", r_return: "Return"
});
Object.assign(I18N.bn, {
  exportCsv: "CSV ডাউনলোড", report: "মাসিক রিপোর্ট", generated: "তৈরি হয়েছে", addedBy: "যোগ করেছেন",
  yourData: "আপনার তথ্য", exportAll: "সব তথ্য ডাউনলোড (JSON)", exportEntries: "সব এন্ট্রি (CSV)", exporting: "তৈরি হচ্ছে…",
  deleteShop: "দোকান মুছুন", deleteShopWarn: "দোকান ও তার সব তথ্য, এন্ট্রি, বাকি ও স্টকসহ স্থায়ীভাবে মুছে যাবে, ফেরানো যাবে না",
  typeShop: "নিশ্চিত করতে দোকানের নাম লিখুন", nameMismatch: "নাম মেলেনি",
  installApp: "অ্যাপ ইনস্টল করুন", installHint: "ক্রোমের মেনু খুলে “হোম স্ক্রিনে যোগ করুন” বেছে নিন"
});
Object.assign(I18N.en, {
  exportCsv: "Export CSV", report: "Monthly report", generated: "Generated", addedBy: "Added by",
  yourData: "Your data", exportAll: "Download everything (JSON)", exportEntries: "All entries (CSV)", exporting: "Preparing…",
  deleteShop: "Delete this shop", deleteShopWarn: "The shop and everything in it, entries, dues and stock, will be deleted permanently",
  typeShop: "Type the shop name to confirm", nameMismatch: "The name doesn't match",
  installApp: "Install app", installHint: "In Chrome, open the menu and choose Add to Home screen"
});
Object.assign(I18N.bn, { scanReceipt: "রসিদ স্ক্যান", receipt: "রসিদ", receiptFail: "ছবিটি পড়া যায়নি, আবার চেষ্টা করুন", vendor: "বিক্রেতা", viewReceipt: "রসিদ দেখুন" });
Object.assign(I18N.en, { scanReceipt: "Scan receipt", receipt: "Receipt", receiptFail: "Couldn't read that photo, try again", vendor: "Vendor", viewReceipt: "View receipt" });
Object.assign(I18N.bn, {
  tour1t: "টাইপ নয়, বলুন", tour1b: "যোগ ট্যাবের বড় মাইক চেপে কী দিলেন বা পেলেন বলুন, বাংলা বা ইংরেজিতে। এক বাক্যে একাধিক হিসাবও চলবে।",
  tour2t: "আপনি দেখে নিলে তবেই সেভ", tour2b: "অ্যাপ আপনার কথা পড়ে এন্ট্রি দেখায়। ভুল থাকলে ঠিক করে সেভ করুন। আপনার অনুমতি ছাড়া কিছু সেভ হয় না।",
  tour3t: "টাকা কোথায় যাচ্ছে দেখুন", tour3b: "হোমে নগদ প্রবাহ, খরচ ও বাজেট। খাতায় সব এন্ট্রি, নগদ ট্যাবে প্রতি রাতে ড্রয়ার মেলানো, আর বাকি ট্যাবে কে কত দেবে।",
  tour4t: "টিমের সাথে কাজ করুন", tour4b: "টিম ট্যাব থেকে একবারের কোড দিয়ে স্টাফ যোগ করুন। রসিদ স্ক্যান, বিকাশ বা নগদের এসএমএস পেস্ট, আর ফোনে ইনস্টলও করা যায়।",
  tourNext: "পরের", tourBack: "আগের", tourSkip: "বাদ দিন", tourDone: "শুরু করুন", tourShow: "পরিচিতি আবার দেখুন",
  emptyHomeT: "এখনও কোনো এন্ট্রি নেই", emptyHomeB: "মাইকে বলুন বা লিখুন কী দিলেন বা পেলেন, প্রথম এন্ট্রি এখনই হয়ে যাবে", addEntryBtn: "এন্ট্রি যোগ করুন",
  emptyLedgerB: "মাইক, লেখা, এসএমএস বা রসিদের ছবি দিয়ে এন্ট্রি যোগ করুন", emptyDuesB: "কেউ বাকিতে কিনলে বা আপনি বাকিতে নিলে এখানে লিখে রাখুন",
  emptyStockB: "পণ্য যোগ করুন, কেনা-বেচায় স্টক নিজে থেকে মিলবে", emptyCashB: "রাতে ড্রয়ারের নগদ গুনে এখানে সেভ করুন, কম বা বেশি হলে সাথে সাথে জানা যাবে"
});
Object.assign(I18N.en, {
  tour1t: "Say it, don't type it", tour1b: "Tap the big mic on Add and say what you paid or received, in Bangla or English. Several items in one sentence work too.",
  tour2t: "You check, then it's saved", tour2b: "The app reads what you said and shows the entry. Fix anything that looks wrong, then save. Nothing is saved without your OK.",
  tour3t: "See where the money goes", tour3b: "Home shows cash flow, spending and budgets. Ledger lists every entry, Cash checks your drawer each night, and Dues tracks who owes what.",
  tour4t: "Work with your team", tour4b: "Invite staff from Team with a one-time code. You can also scan receipts, paste bKash or Nagad SMS, and install KothaKhata on your phone.",
  tourNext: "Next", tourBack: "Back", tourSkip: "Skip", tourDone: "Get started", tourShow: "Show the tour again",
  emptyHomeT: "No entries yet", emptyHomeB: "Tap the mic or type what you paid or received, and your first entry is done", addEntryBtn: "Add an entry",
  emptyLedgerB: "Add one with the mic, a typed note, an SMS or a receipt photo", emptyDuesB: "When someone buys on credit, or you do, record it here",
  emptyStockB: "Add a product, and stock keeps itself up to date as you buy and sell", emptyCashB: "Count the drawer at night and save it here, and you'll see any shortage the same day"
});
let lang = localStorage.getItem("lang") || "bn";
const t = (k) => (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k;
