/* =====================================================================
   DailyDrop v2 — Highlighted Supplier • Optional On-Screen Sign • A4 Print
   Decimal Qty/Rates • Payments • Android Back Fix • JSON/CSV • EN/HI/Hinglish
   ===================================================================== */
(function () {
  "use strict";

  const DATA_KEY = "dailydrop_data_v1";
  const THEME_KEY = "dailydrop_theme_v1";
  const LANG_KEY = "dailydrop_lang_v1";

  const ITEM_PRESETS = {
    milk:   { name: "Milk",          unit: "L",     defQty: 1, rate: 64, icon: "i-drop",   color: "#1d6fb8" },
    water:  { name: "20L Water Jar", unit: "Jar",   defQty: 1, rate: 40, icon: "i-water",  color: "#0284c7" },
    tiffin: { name: "Tiffin Dabba",  unit: "Dabba", defQty: 1, rate: 90, icon: "i-tiffin", color: "#d97706" },
    news:   { name: "Newspaper",     unit: "Paper", defQty: 1, rate: 6,  icon: "i-news",   color: "#059669" },
    curd:   { name: "Curd / Dahi",   unit: "kg",    defQty: 0.5, rate: 100, icon: "i-bag",  color: "#7c3aed" }
  };

  const VALID_ICONS = ["i-drop", "i-water", "i-tiffin", "i-news", "i-bag", "i-box"];

  const I18N = {
    en: {
      brandSub: "Milk, Water & Deliveries",
      installApp: "App",
      navCal: "Calendar",
      navBills: "Bills",
      navItems: "Items",
      navMore: "More",
      stDelivered: "Delivered",
      stOff: "Off / Skip",
      stTotal: "Total Bill",
      stPaid: "Paid",
      btnPay: "Pay",
      btnBill: "Bill Slip",
      legDef: "Regular",
      legExt: "Changed Qty",
      legOff: "Off / Skip",
      blHeroKicker: "Total Pending Balance",
      blTotalBilled: "Total Billed",
      blTotalPaid: "Paid",
      blItemsLbl: "Active Items",
      tabItemBills: "Item Bills",
      tabPayHist: "Payments",
      itemsTitle: "Daily Items",
      itemsSub: "Add milk, water jars, tiffin, newspaper or anything delivered daily.",
      btnAddItem: "Add Item",
      secHouse: "Your Name / House Info (For Bill)",
      lblMyName: "Name / House / Shop",
      lblMyPhone: "Phone (Optional)",
      btnSaveInfo: "Save Details",
      secBackup: "Backup & Restore",
      secGuide: "Guide, Terms & Privacy"
    },
    hi: {
      brandSub: "दूध, पानी व रोज़ की डिलीवरी",
      installApp: "ऐप",
      navCal: "कैलेंडर",
      navBills: "बिल",
      navItems: "आइटम",
      navMore: "अधिक",
      stDelivered: "आया",
      stOff: "बंद / छुट्टी",
      stTotal: "कुल बिल",
      stPaid: "भुगतान",
      btnPay: "पेमेंट",
      btnBill: "बिल पर्ची",
      legDef: "रोज़ जितना",
      legExt: "कम / ज़्यादा",
      legOff: "बंद / छुट्टी",
      blHeroKicker: "कुल बाकी बिल",
      blTotalBilled: "कुल बिल",
      blTotalPaid: "दिया गया",
      blItemsLbl: "कुल आइटम",
      tabItemBills: "आइटम बिल",
      tabPayHist: "पेमेंट रिकॉर्ड",
      itemsTitle: "रोज़ के आइटम",
      itemsSub: "दूध, पानी का जार, टिफिन, अख़बार या कोई भी रोज़ आने वाला सामान जोड़ें।",
      btnAddItem: "आइटम जोड़ें",
      secHouse: "आपका नाम / घर पता (बिल पर दिखेगा)",
      lblMyName: "नाम / घर / दुकान",
      lblMyPhone: "मोबाइल (वैकल्पिक)",
      btnSaveInfo: "सेव करें",
      secBackup: "बैकअप व रीस्टोर",
      secGuide: "गाइड, नियम व प्राइवेसी"
    },
    hinglish: {
      brandSub: "Doodh, Paani & Roz ka Hisaab",
      installApp: "App",
      navCal: "Calendar",
      navBills: "Bills",
      navItems: "Items",
      navMore: "More",
      stDelivered: "Aaya",
      stOff: "Off / Band",
      stTotal: "Total Bill",
      stPaid: "Paid",
      btnPay: "Pay",
      btnBill: "Bill Slip",
      legDef: "Regular",
      legExt: "Kam / Zyada",
      legOff: "Off / Band",
      blHeroKicker: "Total Baaki Bill",
      blTotalBilled: "Total Bill",
      blTotalPaid: "Paid",
      blItemsLbl: "Total Items",
      tabItemBills: "Item Bills",
      tabPayHist: "Payments",
      itemsTitle: "Daily Items",
      itemsSub: "Doodh, 20L paani jar, tiffin, newspaper ya koi bhi daily item jodo.",
      btnAddItem: "Item Jodo",
      secHouse: "Aapka Naam / Ghar Info (Bill Ke Liye)",
      lblMyName: "Name / Ghar / Dukaan",
      lblMyPhone: "Phone (Optional)",
      btnSaveInfo: "Save Karo",
      secBackup: "Backup & Restore",
      secGuide: "Guide, Rules & Privacy"
    }
  };

  /* ---------- STATE ---------- */
  let state = loadState();
  let activeView = "calendar";
  let activeLang = "en";
  let selectedMonth = localDateStr().slice(0, 7);
  let activeItemId = state.items[0] ? state.items[0].id : null;
  let billsTab = "items";

  let activeDayDate = localDateStr();
  let dayDraftMode = "";
  let dayDraftQty = 0;

  let draftIcon = "i-drop";
  let draftColor = "#1d6fb8";

  let activeSlipItemId = null;

  // Signature pad state
  let activeSignRole = "customer"; // "supplier" | "customer"
  let signDrawing = false;
  let signHasInk = false;
  let signCanvasW = 360;
  let signCanvasH = 190;

  let deferredInstallPrompt = null;
  const modalStack = [];
  let ignoreNextPop = false;

  /* ---------- HELPERS ---------- */
  const $ = (id) => document.getElementById(id);
  const on = (el, ev, fn) => { if (el) el.addEventListener(ev, fn); };

  function round2(val) {
    const n = Number(val) || 0;
    const res = Math.sign(n) * Math.round((Math.abs(n) + 1e-9) * 100) / 100;
    return Math.abs(res) < 0.004 ? 0 : res;
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeColor(c) {
    return /^#[0-9a-fA-F]{3,6}$/.test(String(c || "")) ? String(c) : "#1d6fb8";
  }

  function safeIcon(ic) {
    return VALID_ICONS.includes(ic) ? ic : "i-drop";
  }

  function safePngDataUrl(val) {
    const s = String(val || "");
    return /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s) ? s : "";
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function fmtINR(val) {
    const n = round2(val);
    const abs = Math.abs(n);
    const isWhole = Math.abs(abs - Math.round(abs)) < 0.005;
    const str = isWhole
      ? Math.round(abs).toLocaleString("en-IN")
      : abs.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < -0.004 ? "−₹" : "₹") + str;
  }

  function fmtNum(val) {
    const n = round2(val);
    return Number.isInteger(n) ? String(n) : String(n).replace(/\.?0+$/, "");
  }

  function localDateStr(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function shiftDate(iso, deltaDays) {
    const [y, m, day] = String(iso || localDateStr()).split("-").map(Number);
    const d = new Date(y, (m || 1) - 1, day || 1);
    d.setDate(d.getDate() + deltaDays);
    return localDateStr(d);
  }

  function shiftMonth(ym, delta) {
    const [y, m] = String(ym || localDateStr().slice(0, 7)).split("-").map(Number);
    const d = new Date(y, (m || 1) - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  function daysInMonth(ym) {
    const [y, m] = ym.split("-").map(Number);
    return new Date(y, m, 0).getDate();
  }

  function formatINDate(iso) {
    if (!iso || typeof iso !== "string") return "";
    const parts = iso.split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
  }

  function formatPrettyDate(iso) {
    if (!iso) return "";
    const [y, m, day] = iso.split("-").map(Number);
    const d = new Date(y, (m || 1) - 1, day || 1);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", weekday: "short" });
  }

  function formatMonthLabel(ym, shortMon = false) {
    if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || "";
    const [y, m] = ym.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString("en-IN", {
      month: shortMon ? "short" : "long",
      year: "numeric"
    });
  }

  function showToast(msg) {
    const el = $("ddToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
  }

  function waUrl(phone, text) {
    const digits = String(phone || "").replace(/\D/g, "");
    let target = "";
    if (digits.length === 10) target = "91" + digits;
    else if (digits.length >= 11 && digits.length <= 13) target = digits;
    return target
      ? `https://wa.me/${target}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  /* ---------- STORAGE (BACKWARD-COMPATIBLE WITH dailydrop_data_v1) ---------- */
  function starterState() {
    return {
      meta: { name: "", phone: "", defaultCustomerSign: "" },
      items: [
        { id: "it_milk", name: "Milk", unit: "L", defQty: 1, rate: 64, vendor: "", phone: "", icon: "i-drop", color: "#1d6fb8" },
        { id: "it_water", name: "20L Water Jar", unit: "Jar", defQty: 1, rate: 40, vendor: "", phone: "", icon: "i-water", color: "#0284c7" }
      ],
      logs: {},
      payments: [],
      billSigns: {}
    };
  }

  function normalizeState(p) {
    const items = Array.isArray(p && p.items)
      ? p.items.map((it) => ({
          id: String(it.id || makeId("it")),
          name: String(it.name || "Item").slice(0, 32),
          unit: String(it.unit || "Unit").slice(0, 10),
          defQty: Math.max(0.01, round2(it.defQty || 1)),
          rate: Math.max(0, round2(it.rate || 0)),
          vendor: String(it.vendor || "").slice(0, 40),
          phone: String(it.phone || "").slice(0, 15),
          icon: safeIcon(it.icon),
          color: safeColor(it.color)
        }))
      : [];

    const rawSigns = p && p.billSigns && typeof p.billSigns === "object" ? p.billSigns : {};
    const billSigns = {};
    Object.keys(rawSigns).forEach((k) => {
      const entry = rawSigns[k] || {};
      const sup = safePngDataUrl(entry.supplier);
      const cust = safePngDataUrl(entry.customer);
      if (sup || cust) billSigns[k] = { supplier: sup, customer: cust };
    });

    return {
      meta: {
        name: String((p && p.meta && p.meta.name) || ""),
        phone: String((p && p.meta && p.meta.phone) || ""),
        defaultCustomerSign: safePngDataUrl(p && p.meta && p.meta.defaultCustomerSign)
      },
      items,
      logs: p && p.logs && typeof p.logs === "object" ? p.logs : {},
      payments: Array.isArray(p && p.payments) ? p.payments : [],
      billSigns
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (!raw) {
        const fresh = starterState();
        localStorage.setItem(DATA_KEY, JSON.stringify(fresh));
        return fresh;
      }
      return normalizeState(JSON.parse(raw));
    } catch (_) {
      return starterState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(state));
    } catch (_) {
      showToast("Storage full — save a JSON backup first.");
    }
  }

  function signKey(itemId, ym) {
    return `${itemId}_${ym}`;
  }

  function getBillSign(itemId, ym, role) {
    const rec = state.billSigns[signKey(itemId, ym)];
    return rec ? safePngDataUrl(rec[role]) : "";
  }

  function setBillSign(itemId, ym, role, dataUrl) {
    const key = signKey(itemId, ym);
    if (!state.billSigns[key]) state.billSigns[key] = { supplier: "", customer: "" };
    state.billSigns[key][role] = safePngDataUrl(dataUrl);
    if (!state.billSigns[key].supplier && !state.billSigns[key].customer) {
      delete state.billSigns[key];
    }
    saveState();
  }

  function getItem(id) {
    return state.items.find((it) => it.id === id) || null;
  }

  function getLog(dateStr, itemId) {
    const rec = state.logs[dateStr] && state.logs[dateStr][itemId];
    if (!rec) return null;
    return { qty: Math.max(0, round2(rec.qty)), off: Boolean(rec.off), note: String(rec.note || "") };
  }

  function setLog(dateStr, itemId, entry) {
    if (!state.logs[dateStr]) state.logs[dateStr] = {};
    if (!entry) {
      delete state.logs[dateStr][itemId];
      if (!Object.keys(state.logs[dateStr]).length) delete state.logs[dateStr];
    } else {
      state.logs[dateStr][itemId] = {
        qty: entry.off ? 0 : Math.max(0, round2(entry.qty)),
        off: Boolean(entry.off),
        note: String(entry.note || "").trim().slice(0, 40)
      };
    }
    saveState();
  }

  function calcItemMonth(item, ym) {
    const prefix = ym + "-";
    let totalQty = 0, delivDays = 0, offDays = 0;
    const offDates = [];

    Object.keys(state.logs).sort().forEach((d) => {
      if (!d.startsWith(prefix)) return;
      const rec = state.logs[d] && state.logs[d][item.id];
      if (!rec) return;
      if (rec.off) { offDays += 1; offDates.push(d); }
      else if (Number(rec.qty) > 0) { delivDays += 1; totalQty += Number(rec.qty); }
    });

    totalQty = round2(totalQty);
    const gross = round2(totalQty * round2(item.rate));

    const payItems = state.payments
      .filter((p) => p.itemId === item.id && (p.month === ym || (!p.month && String(p.date || "").startsWith(prefix))))
      .sort((x, y) => String(x.date).localeCompare(String(y.date)));
    const totalPaid = round2(payItems.reduce((s, p) => s + (Number(p.amount) || 0), 0));
    const balance = round2(gross - totalPaid);

    let payState = "due";
    if (gross > 0 && balance <= 0.009) payState = "paid";
    else if (totalPaid > 0 && balance > 0.009) payState = "partial";

    return { item, ym, totalQty, delivDays, offDays, offDates, gross, payItems, totalPaid, balance, payState };
  }

  function ensureActiveItem() {
    if (activeItemId && getItem(activeItemId)) return getItem(activeItemId);
    activeItemId = state.items[0] ? state.items[0].id : null;
    return activeItemId ? getItem(activeItemId) : null;
  }

  /* ---------- THEME & LANGUAGE ---------- */
  function applyTheme(theme) {
    const mode = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", mode);
    const btn = $("themeToggleBtn");
    if (btn) {
      btn.innerHTML = `<svg class="ico" viewBox="0 0 24 24"><use href="${mode === "dark" ? "#i-sun" : "#i-moon"}"/></svg>`;
      btn.title = mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
    }
    const meta = $("metaThemeColor");
    if (meta) meta.setAttribute("content", mode === "dark" ? "#0b1320" : "#1d6fb8");
    try { localStorage.setItem(THEME_KEY, mode); } catch (_) {}
  }

  function applyLanguage(lang) {
    activeLang = I18N[lang] ? lang : "en";
    const dict = I18N[activeLang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    if ($("langSelect") && $("langSelect").value !== activeLang) $("langSelect").value = activeLang;
    try { localStorage.setItem(LANG_KEY, activeLang); } catch (_) {}
    renderActiveView();
  }

  /* ---------- HISTORY-AWARE VIEWS & MODALS ---------- */
  function switchView(viewName, fromPop = false) {
    const valid = ["calendar", "bills", "items", "more"];
    const nextView = valid.includes(viewName) ? viewName : "calendar";

    if (!fromPop && nextView !== activeView) {
      try {
        if (nextView === "calendar") history.replaceState({ app: "dd", view: "calendar" }, "");
        else if (activeView === "calendar") history.pushState({ app: "dd", view: nextView }, "");
        else history.replaceState({ app: "dd", view: nextView }, "");
      } catch (_) {}
    }

    activeView = nextView;
    document.querySelectorAll(".dd-view").forEach((el) => el.classList.toggle("active", el.id === `view-${activeView}`));
    document.querySelectorAll(".dd-nav-btn[data-view]").forEach((btn) => btn.classList.toggle("active", btn.getAttribute("data-view") === activeView));

    renderActiveView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openModal(id) {
    const el = $(id);
    if (!el || el.classList.contains("open")) return;
    el.classList.add("open");
    modalStack.push(id);
    document.body.classList.add("modal-open");
    try { history.pushState({ app: "dd", modal: id, view: activeView }, ""); } catch (_) {}
  }

  function closeModal(id, fromPop = false) {
    const el = $(id);
    if (!el) return;
    el.classList.remove("open");
    const idx = modalStack.indexOf(id);
    if (idx >= 0) modalStack.splice(idx, 1);
    if (!modalStack.length) document.body.classList.remove("modal-open");

    if (!fromPop && history.state && history.state.modal === id) {
      ignoreNextPop = true;
      try { history.back(); } catch (_) { ignoreNextPop = false; }
    }
  }

  function renderActiveView() {
    if (activeView === "calendar") renderCalendarView();
    else if (activeView === "bills") renderBillsView();
    else if (activeView === "items") renderItemsView();
    else if (activeView === "more") renderMoreView();
  }

  /* ---------- VIEW 1: 7-COLUMN MONTH CALENDAR ---------- */
  function renderCalendarView() {
    $("calMonthLabel").textContent = formatMonthLabel(selectedMonth);
    const active = ensureActiveItem();

    const pills = state.items.map((it) => `
      <button type="button" class="item-pill${active && it.id === active.id ? " active" : ""}" data-pick-item="${escHtml(it.id)}" role="tab" aria-selected="${active && it.id === active.id ? "true" : "false"}">
        <i class="item-dot" style="background:${safeColor(it.color)};"></i>
        <span>${escHtml(it.name)}</span>
      </button>
    `).join("");
    $("itemStrip").innerHTML = `${pills}<button type="button" class="item-pill-add" id="stripAddItemBtn"><svg class="ico sm" viewBox="0 0 24 24"><use href="#i-plus"/></svg> Add</button>`;
    on($("stripAddItemBtn"), "click", () => openItemModal(null));

    const fillBtn = $("calFillBtn");
    const payBtn = $("calPayBtn");
    const slipBtn = $("calSlipBtn");

    if (!active) {
      $("calStatusPill").textContent = "No Item";
      $("calStatusPill").className = "dh-status";
      $("calHeroKicker").textContent = "Balance Due";
      $("calHeroBill").textContent = "₹0";
      $("calHeroRate").textContent = "Add milk, water jar, tiffin or newspaper";
      $("calHeroQty").textContent = "0";
      $("calHeroUnit").textContent = "Units";
      $("calStatDays").textContent = "0 d";
      $("calStatOff").textContent = "0 d";
      $("calStatGross").textContent = "₹0";
      $("calStatPaid").textContent = "₹0";
      fillBtn.disabled = true;
      payBtn.disabled = true;
      slipBtn.disabled = true;
      $("calGrid").innerHTML = `
        <div class="empty-box" style="grid-column:1 / -1;">
          <strong>No delivery items yet</strong>
          <p>Add your daily milk, 20L water jar, tiffin or newspaper to start tracking on the calendar.</p>
          <button type="button" class="btn btn-primary btn-sm" id="calEmptyAddBtn">
            <svg class="ico sm" viewBox="0 0 24 24"><use href="#i-plus"/></svg> Add First Item
          </button>
        </div>
      `;
      on($("calEmptyAddBtn"), "click", () => openItemModal(null));
      return;
    }

    payBtn.disabled = false;
    slipBtn.disabled = false;

    const m = calcItemMonth(active, selectedMonth);
    const pill = $("calStatusPill");
    if (m.payState === "paid") { pill.textContent = activeLang === "hi" ? "चुकाया गया" : "PAID"; pill.className = "dh-status paid"; }
    else if (m.payState === "partial") { pill.textContent = activeLang === "hi" ? "आधा दिया" : "PARTIAL"; pill.className = "dh-status partial"; }
    else { pill.textContent = activeLang === "hi" ? "बाकी" : "PENDING"; pill.className = "dh-status"; }

    $("calHeroKicker").textContent = m.balance < -0.004
      ? (activeLang === "hi" ? "अतिरिक्त जमा (क्रेडिट)" : "Advance Credit")
      : m.payState === "paid"
        ? (activeLang === "hi" ? "बाकी बिल (चुकता)" : "Balance Due (Settled)")
        : (activeLang === "hi" ? "बाकी बिल" : activeLang === "hinglish" ? "Baaki Bill" : "Balance Due");

    $("calHeroBill").textContent = fmtINR(Math.abs(m.balance) < 0.005 ? 0 : m.balance);
    $("calHeroRate").textContent = `${fmtINR(active.rate)}/${active.unit} • Regular ${fmtNum(active.defQty)} ${active.unit}/day${active.vendor ? ` • ${active.vendor}` : ""}`;
    $("calHeroQty").textContent = fmtNum(m.totalQty);
    $("calHeroUnit").textContent = active.unit;

    $("calStatDays").textContent = `${m.delivDays} d`;
    $("calStatOff").textContent = `${m.offDays} d`;
    $("calStatGross").textContent = fmtINR(m.gross);
    $("calStatPaid").textContent = fmtINR(m.totalPaid);

    const todayIso = localDateStr();
    const curYm = todayIso.slice(0, 7);
    const todayDay = Number(todayIso.slice(8, 10));
    if (selectedMonth === curYm) { $("calFillLabel").textContent = `Fill 1→${todayDay} (${fmtNum(active.defQty)})`; fillBtn.disabled = false; }
    else if (selectedMonth < curYm) { $("calFillLabel").textContent = `Fill Month (${fmtNum(active.defQty)})`; fillBtn.disabled = false; }
    else { $("calFillLabel").textContent = "Future Month"; fillBtn.disabled = true; }

    $("calHintText").textContent = activeLang === "hi"
      ? "किसी भी तारीख पर टैप करें और मात्रा (0.5, 1, 1.5, 2, Off या अपनी संख्या) व छोटा नोट सेव करें।"
      : activeLang === "hinglish"
        ? "Kisi bhi date par tap karo aur quantity (0.5, 1, 1.5, 2, Off ya custom) aur note save karo."
        : "Tap any date on the calendar to set quantity (0.5, 1, 1.5, 2, Off or custom) and add a short note.";

    const [yr, mo] = selectedMonth.split("-").map(Number);
    const leadBlanks = (new Date(yr, mo - 1, 1).getDay() + 6) % 7;
    const totalDays = daysInMonth(selectedMonth);
    const unitTrim = String(active.unit || "").trim();
    const shortSuffix = unitTrim.length <= 2 ? unitTrim : "";

    const cells = [];
    for (let i = 0; i < leadBlanks; i++) cells.push(`<div class="cal-cell is-empty" aria-hidden="true"></div>`);

    for (let day = 1; day <= totalDays; day++) {
      const dd = String(day).padStart(2, "0");
      const iso = `${selectedMonth}-${dd}`;
      const dt = new Date(yr, mo - 1, day);
      const isSun = dt.getDay() === 0;
      const isToday = iso === todayIso;
      const isFuture = iso > todayIso;
      const rec = getLog(iso, active.id);

      let stateCls = "", badge = "—";
      if (rec) {
        if (rec.off) { stateCls = "is-off"; badge = "Off"; }
        else if (rec.qty > 0) {
          stateCls = Math.abs(rec.qty - active.defQty) < 0.005 ? "has-qty" : "is-extra";
          badge = `${fmtNum(rec.qty)}${shortSuffix}`;
        }
      }
      const cls = ["cal-cell", isSun ? "is-sun" : "", isToday ? "is-today" : "", isFuture ? "is-future" : "", stateCls].filter(Boolean).join(" ");
      cells.push(`
        <button type="button" class="${cls}" data-cal-date="${iso}" aria-label="${escHtml(formatPrettyDate(iso))} ${escHtml(badge)}">
          ${rec && rec.note ? '<span class="cal-dot" aria-hidden="true"></span>' : ""}
          <span class="cal-day-num">${day}</span>
          <span class="cal-qty-badge">${escHtml(badge)}</span>
        </button>
      `);
    }
    $("calGrid").innerHTML = cells.join("");
  }

  /* ---------- VIEW 2: BILLS & PAYMENTS ---------- */
  function renderBillsView() {
    $("blMonthLabel").textContent = formatMonthLabel(selectedMonth);
    $("blTabItems").classList.toggle("active", billsTab === "items");
    $("blTabPays").classList.toggle("active", billsTab === "pays");

    const summaries = state.items.map((it) => calcItemMonth(it, selectedMonth));
    const totalGross = round2(summaries.reduce((s, m) => s + m.gross, 0));
    const totalPaid = round2(summaries.reduce((s, m) => s + m.totalPaid, 0));
    const totalBal = round2(totalGross - totalPaid);

    $("blHeroBalance").textContent = fmtINR(totalBal);
    $("blTotalGross").textContent = fmtINR(totalGross);
    $("blTotalPaid").textContent = fmtINR(totalPaid);
    $("blItemCount").textContent = String(state.items.length);
    $("blStatusBadge").textContent = `${state.items.length} Item${state.items.length === 1 ? "" : "s"}`;

    const wrap = $("billsContent");
    if (billsTab === "items") {
      if (!summaries.length) {
        wrap.innerHTML = `<div class="dd-card"><div class="empty-box"><strong>No items added</strong><p>Add your daily delivery items to view monthly bills here.</p></div></div>`;
        return;
      }
      wrap.innerHTML = `<div class="bill-cards">${summaries.map((m) => {
        const it = m.item;
        const stCls = m.payState === "paid" ? "paid" : m.payState === "partial" ? "partial" : "due";
        const stLbl = m.payState === "paid" ? "PAID" : m.payState === "partial" ? "PARTIAL" : "PENDING";
        const balCls = m.payState === "paid" ? " settled" : m.balance < -0.004 ? " neg" : "";
        return `
          <div class="bill-card">
            <div class="bc-head">
              <div class="bc-icon" style="background:${safeColor(it.color)};"><svg class="ico" viewBox="0 0 24 24"><use href="#${safeIcon(it.icon)}"/></svg></div>
              <div class="bc-info">
                <strong>${escHtml(it.name)}</strong>
                <small>${fmtINR(it.rate)}/${escHtml(it.unit)}${it.vendor ? ` • ${escHtml(it.vendor)}` : ""}</small>
              </div>
              <div class="bc-right">
                <span class="status-tag ${stCls}">${stLbl}</span>
                <strong class="${balCls}">${fmtINR(m.balance)}</strong>
              </div>
            </div>
            <div class="bc-meta">
              <span class="meta-pill">${fmtNum(m.totalQty)} ${escHtml(it.unit)}</span>
              <span class="meta-pill">${m.delivDays} days</span>
              ${m.offDays > 0 ? `<span class="meta-pill">${m.offDays} off</span>` : ""}
              <span class="meta-pill">Bill: ${fmtINR(m.gross)}</span>
              ${m.totalPaid > 0 ? `<span class="meta-pill" style="color:var(--ok);">Paid: ${fmtINR(m.totalPaid)}</span>` : ""}
            </div>
            <div class="bc-actions">
              <button type="button" class="btn btn-sm" data-bl-cal="${escHtml(it.id)}">Calendar</button>
              <button type="button" class="btn btn-success btn-sm" data-bl-pay="${escHtml(it.id)}">Pay</button>
              <button type="button" class="btn btn-primary btn-sm" data-bl-slip="${escHtml(it.id)}">Bill Slip</button>
            </div>
          </div>
        `;
      }).join("")}</div>`;
    } else {
      const pays = state.payments
        .filter((p) => p.month === selectedMonth || (!p.month && String(p.date || "").startsWith(selectedMonth + "-")))
        .sort((x, y) => String(y.date).localeCompare(String(x.date)));
      if (!pays.length) {
        wrap.innerHTML = `<div class="dd-card"><div class="empty-box"><strong>No payments in ${escHtml(formatMonthLabel(selectedMonth))}</strong><p>Tap "Pay" on any item to record cash, UPI, or bank settlements.</p></div></div>`;
        return;
      }
      wrap.innerHTML = `<div class="dd-card">${pays.map((p) => {
        const it = getItem(p.itemId);
        return `
          <div class="pay-row">
            <div>
              <strong>${escHtml(it ? it.name : "Deleted Item")}</strong>
              <small>${escHtml(formatINDate(p.date))} • ${escHtml(p.mode || "Cash")}${p.note ? ` • ${escHtml(p.note)}` : ""}</small>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <span class="pay-amt">${fmtINR(p.amount)}</span>
              <button type="button" class="btn btn-danger btn-icon sm" data-bl-del-pay="${escHtml(p.id)}" aria-label="Delete payment"><svg class="ico sm" viewBox="0 0 24 24"><use href="#i-trash"/></svg></button>
            </div>
          </div>
        `;
      }).join("")}</div>`;
    }
  }

  /* ---------- VIEW 3: MANAGE ITEMS ---------- */
  function renderItemsView() {
    const wrap = $("itemsManageGrid");
    if (!state.items.length) {
      wrap.innerHTML = `<div class="dd-card" style="grid-column:1 / -1;"><div class="empty-box"><strong>No items yet</strong><p>Tap "+ Add Item" to create Milk, 20L Water Jar, Tiffin, Newspaper or custom deliveries.</p></div></div>`;
      return;
    }
    wrap.innerHTML = state.items.map((it) => `
      <div class="item-manage-card">
        <div class="bc-icon" style="background:${safeColor(it.color)};"><svg class="ico" viewBox="0 0 24 24"><use href="#${safeIcon(it.icon)}"/></svg></div>
        <div class="im-info">
          <strong>${escHtml(it.name)}</strong>
          <div class="im-chips">
            <span class="im-chip rate">${fmtINR(it.rate)}/${escHtml(it.unit)}</span>
            <span class="im-chip">${fmtNum(it.defQty)} ${escHtml(it.unit)}/day</span>
            ${it.vendor ? `<span class="im-chip">${escHtml(it.vendor)}</span>` : ""}
          </div>
        </div>
        <div class="im-actions">
          <button type="button" class="btn btn-icon sm" data-it-edit="${escHtml(it.id)}" aria-label="Edit ${escHtml(it.name)}"><svg class="ico sm" viewBox="0 0 24 24"><use href="#i-edit"/></svg></button>
          <button type="button" class="btn btn-soft btn-sm" data-it-open="${escHtml(it.id)}">Open</button>
        </div>
      </div>
    `).join("");
  }

  /* ---------- VIEW 4: MORE ---------- */
  function renderMoreView() {
    if ($("myName") && document.activeElement !== $("myName")) $("myName").value = state.meta.name || "";
    if ($("myPhone") && document.activeElement !== $("myPhone")) $("myPhone").value = state.meta.phone || "";
  }

  /* ---------- MODAL 1: DAY KEYPAD ---------- */
  function buildQtyOptions(item) {
    const u = String(item.unit || "").trim().toLowerCase();
    const isDec = ["l", "ltr", "litre", "liter", "kg", "kilo", "gm", "g"].includes(u);
    const base = isDec ? [0.5, 1, 1.5, 2, 3] : [1, 2, 3, 4, 5];
    const set = new Set(base);
    if (item.defQty > 0) set.add(round2(item.defQty));
    return Array.from(set).sort((a, b) => a - b).slice(0, 5);
  }

  function openDayModal(iso) {
    const item = ensureActiveItem();
    if (!item) return;
    activeDayDate = iso;
    populateDayModal(item);
    openModal("dayModal");
  }

  function populateDayModal(item) {
    $("dayItemLabel").textContent = `${item.name} (${fmtINR(item.rate)}/${item.unit})`;
    $("dayDateLabel").textContent = formatPrettyDate(activeDayDate);
    $("dayUnitTag").textContent = item.unit;

    const existing = getLog(activeDayDate, item.id);
    if (existing) {
      dayDraftMode = existing.off ? "off" : existing.qty > 0 ? "qty" : "";
      dayDraftQty = existing.off ? 0 : existing.qty;
      $("dayCustomQty").value = existing.off ? "0" : existing.qty > 0 ? String(existing.qty) : "";
      $("dayNote").value = existing.note || "";
      $("dayDeleteBtn").style.display = "inline-flex";
    } else {
      dayDraftMode = "qty";
      dayDraftQty = item.defQty;
      $("dayCustomQty").value = String(item.defQty);
      $("dayNote").value = "";
      $("dayDeleteBtn").style.display = "none";
    }

    const opts = buildQtyOptions(item);
    const padTiles = [
      `<button type="button" class="qty-tile off${dayDraftMode === "off" ? " active" : ""}" data-qty-pick="off">Off<small>Skipped</small></button>`,
      ...opts.map((q) => {
        const isDef = Math.abs(q - item.defQty) < 0.005;
        const active = dayDraftMode === "qty" && Math.abs(dayDraftQty - q) < 0.005;
        return `<button type="button" class="qty-tile${active ? " active" : ""}" data-qty-pick="${q}">${fmtNum(q)}<small>${isDef ? "Regular" : escHtml(item.unit)}</small></button>`;
      })
    ];
    $("dayQtyPad").innerHTML = padTiles.join("");
  }

  function syncDayPadHighlight() {
    document.querySelectorAll("#dayQtyPad .qty-tile").forEach((btn) => {
      const val = btn.getAttribute("data-qty-pick");
      if (val === "off") btn.classList.toggle("active", dayDraftMode === "off");
      else btn.classList.toggle("active", dayDraftMode === "qty" && Math.abs(dayDraftQty - Number(val)) < 0.005);
    });
  }

  function saveDayEntry() {
    const item = ensureActiveItem();
    if (!item) return;
    const note = $("dayNote").value.trim();

    if (dayDraftMode === "off") { setLog(activeDayDate, item.id, { off: true, qty: 0, note }); showToast(`Marked Off (${formatINDate(activeDayDate)})`); }
    else if (dayDraftMode === "qty" && dayDraftQty > 0) { setLog(activeDayDate, item.id, { off: false, qty: dayDraftQty, note }); showToast(`Saved ${fmtNum(dayDraftQty)} ${item.unit}`); }
    else { setLog(activeDayDate, item.id, null); showToast("Entry cleared"); }

    selectedMonth = activeDayDate.slice(0, 7);
    closeModal("dayModal");
    renderCalendarView();
  }

  /* ---------- MODAL 2: ADD / EDIT ITEM ---------- */
  function syncIconColorPickers() {
    document.querySelectorAll("#itIconPicker .icon-opt").forEach((b) => b.classList.toggle("active", b.getAttribute("data-icon") === draftIcon));
    document.querySelectorAll("#itColorPicker .color-opt").forEach((b) => b.classList.toggle("active", b.getAttribute("data-color").toLowerCase() === draftColor.toLowerCase()));
  }

  function openItemModal(itemId) {
    const it = itemId ? getItem(itemId) : null;
    $("itemModalTitleText").textContent = it ? "Edit Item" : "Add Item";
    $("itEditId").value = it ? it.id : "";
    $("itName").value = it ? it.name : "";
    $("itUnit").value = it ? it.unit : "";
    $("itDefQty").value = it ? String(it.defQty) : "1";
    $("itRate").value = it ? String(it.rate) : "";
    $("itVendor").value = it ? (it.vendor || "") : "";
    $("itPhone").value = it ? (it.phone || "") : "";
    draftIcon = it ? safeIcon(it.icon) : "i-drop";
    draftColor = it ? safeColor(it.color) : "#1d6fb8";
    syncIconColorPickers();
    $("itDeleteBtn").style.display = it ? "inline-flex" : "none";
    openModal("itemModal");
    setTimeout(() => $("itName").focus(), 90);
  }

  function handleSaveItem(e) {
    e.preventDefault();
    const editId = $("itEditId").value.trim();
    const name = $("itName").value.trim();
    const unit = $("itUnit").value.trim();
    const defQty = parseFloat($("itDefQty").value);
    const rate = parseFloat($("itRate").value);

    if (!name) { showToast("Enter item name."); $("itName").focus(); return; }
    if (!unit) { showToast("Enter unit (e.g. L, Jar)."); $("itUnit").focus(); return; }
    if (!Number.isFinite(defQty) || defQty <= 0) { showToast("Enter valid daily quantity."); $("itDefQty").focus(); return; }
    if (!Number.isFinite(rate) || rate < 0) { showToast("Enter valid rate."); $("itRate").focus(); return; }

    const rec = {
      id: editId || makeId("it"),
      name: name.slice(0, 32),
      unit: unit.slice(0, 10),
      defQty: round2(defQty),
      rate: round2(rate),
      vendor: $("itVendor").value.trim().slice(0, 40),
      phone: $("itPhone").value.trim().slice(0, 15),
      icon: safeIcon(draftIcon),
      color: safeColor(draftColor)
    };

    if (editId) {
      const idx = state.items.findIndex((x) => x.id === editId);
      if (idx >= 0) state.items[idx] = rec;
      showToast(`${rec.name} updated!`);
    } else {
      state.items.push(rec);
      activeItemId = rec.id;
      showToast(`${rec.name} added!`);
    }
    saveState();
    closeModal("itemModal");
    renderActiveView();
  }

  function handleDeleteItem() {
    const id = $("itEditId").value.trim();
    const it = getItem(id);
    if (!it) return;
    if (!confirm(`Delete "${it.name}" and all its calendar logs & payments?`)) return;

    state.items = state.items.filter((x) => x.id !== id);
    Object.keys(state.logs).forEach((d) => {
      if (state.logs[d]) {
        delete state.logs[d][id];
        if (!Object.keys(state.logs[d]).length) delete state.logs[d];
      }
    });
    state.payments = state.payments.filter((p) => p.itemId !== id);
    Object.keys(state.billSigns).forEach((k) => { if (k.startsWith(id + "_")) delete state.billSigns[k]; });
    if (activeItemId === id) activeItemId = state.items[0] ? state.items[0].id : null;
    saveState();
    closeModal("itemModal");
    renderActiveView();
    showToast(`${it.name} deleted.`);
  }

  /* ---------- MODAL 3: PAYMENT ---------- */
  function openPayModal(itemId, ymOverride) {
    if (!state.items.length) { showToast("Add an item first."); return; }
    const sel = $("payItemSelect");
    sel.innerHTML = state.items.map((it) => `<option value="${escHtml(it.id)}">${escHtml(it.name)}</option>`).join("");
    if (itemId && getItem(itemId)) sel.value = itemId;

    $("payMonth").value = ymOverride || selectedMonth;
    $("payDate").value = localDateStr();
    $("payAmount").value = "";
    $("payNote").value = "";
    $("payMode").value = "Cash";
    renderPayModalSummary();
    openModal("payModal");
  }

  function renderPayModalSummary() {
    const it = getItem($("payItemSelect").value);
    const ym = $("payMonth").value || selectedMonth;
    if (!it) return;
    const m = calcItemMonth(it, ym);

    $("paySummaryBox").innerHTML = `
      <div><small>Delivered (${m.delivDays}d)</small><strong>${fmtNum(m.totalQty)} ${escHtml(it.unit)}</strong></div>
      <div><small>Total Bill</small><strong>${fmtINR(m.gross)}</strong></div>
      <div><small>Already Paid</small><strong style="color:var(--ok);">−${fmtINR(m.totalPaid)}</strong></div>
      <div><small>Pending Balance</small><strong style="color:${m.balance <= 0.009 ? "var(--ok)" : "var(--blue)"};">${fmtINR(m.balance)}</strong></div>
    `;

    const fillBtn = $("payFillFullBtn");
    if (m.balance > 0.009) {
      fillBtn.disabled = false;
      fillBtn.textContent = `Fill Full Pending Balance (${fmtINR(m.balance)})`;
      fillBtn.setAttribute("data-fill", String(m.balance));
    } else {
      fillBtn.disabled = true;
      fillBtn.textContent = m.gross > 0 ? "Bill Already Paid in Full ✓" : "No pending bill for this month";
      fillBtn.removeAttribute("data-fill");
    }

    const wrap = $("payHistoryWrap");
    const list = $("payHistoryList");
    if (!m.payItems.length) { wrap.style.display = "none"; list.innerHTML = ""; return; }
    wrap.style.display = "block";
    list.innerHTML = m.payItems.map((p) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;background:var(--ok-soft);border:1px solid var(--ok-border);">
        <div style="font-size:12.5px;">
          <strong style="color:var(--ok);">${fmtINR(p.amount)}</strong>
          <span style="color:var(--text-soft);"> • ${escHtml(formatINDate(p.date))} • ${escHtml(p.mode || "Cash")}${p.note ? ` • ${escHtml(p.note)}` : ""}</span>
        </div>
        <button type="button" class="btn btn-danger btn-icon sm" data-p-del="${escHtml(p.id)}" aria-label="Delete payment"><svg class="ico sm" viewBox="0 0 24 24"><use href="#i-trash"/></svg></button>
      </div>
    `).join("");
  }

  function handleSavePayment() {
    const item = getItem($("payItemSelect").value);
    const ym = $("payMonth").value || selectedMonth;
    const dateVal = $("payDate").value || localDateStr();
    const amt = parseFloat($("payAmount").value);
    if (!item) return;
    if (!Number.isFinite(amt) || amt <= 0) { showToast("Enter valid amount."); $("payAmount").focus(); return; }

    const before = calcItemMonth(item, ym);
    const defNote = amt >= before.balance - 0.01 && before.balance > 0 ? "Full month paid" : "Part payment";

    state.payments.push({
      id: makeId("p"), itemId: item.id, month: ym, date: dateVal,
      amount: round2(amt), mode: $("payMode").value || "Cash", note: $("payNote").value.trim() || defNote
    });
    saveState();
    $("payAmount").value = "";
    $("payNote").value = "";
    renderPayModalSummary();
    renderActiveView();
    refreshOpenSlip();
    showToast(`${fmtINR(amt)} payment saved!`);
  }

  /* ---------- MODAL 4: BILL SLIP (HIGHLIGHTED SUPPLIER + SIGN BOXES) ---------- */
  function openSlipModal(itemId, ymOverride) {
    const it = getItem(itemId);
    if (!it) return;
    activeSlipItemId = it.id;
    const ym = ymOverride || selectedMonth;
    $("slipMonthInput").value = ym;
    renderMilkBill(it, ym);
    openModal("slipModal");
  }

  function refreshOpenSlip() {
    if ($("slipModal").classList.contains("open") && activeSlipItemId) {
      const it = getItem(activeSlipItemId);
      if (it) renderMilkBill(it, $("slipMonthInput").value || selectedMonth);
    }
  }

  function renderMilkBill(item, ym) {
    const m = calcItemMonth(item, ym);
    const customerName = state.meta.name.trim() || "Household / Customer";
    const customerPhone = state.meta.phone.trim();
    const supplierName = item.vendor.trim() || "Supplier / Shop";
    const supplierPhone = item.phone.trim();

    const stCls = m.payState === "paid" ? "paid" : m.payState === "partial" ? "partial" : "due";
    const stLbl = m.payState === "paid" ? "PAID IN FULL" : m.payState === "partial" ? "PARTIAL PAID" : "PENDING";

    const [yr, mo] = ym.split("-").map(Number);
    const blanks = (new Date(yr, mo - 1, 1).getDay() + 6) % 7;
    const totalDays = daysInMonth(ym);
    const mc = ["M", "T", "W", "T", "F", "S", "S"].map((w) => `<div class="mb-mc-cell" style="font-weight:800;color:#475569;">${w}</div>`);
    for (let i = 0; i < blanks; i++) mc.push(`<div class="mb-mc-cell"></div>`);
    for (let day = 1; day <= totalDays; day++) {
      const dd = String(day).padStart(2, "0");
      const iso = `${ym}-${dd}`;
      const rec = getLog(iso, item.id);
      if (rec && rec.off) mc.push(`<div class="mb-mc-cell off"><b>${dd}</b>Off</div>`);
      else if (rec && rec.qty > 0) mc.push(`<div class="mb-mc-cell ok"><b>${dd}</b>${fmtNum(rec.qty)}</div>`);
      else mc.push(`<div class="mb-mc-cell"><b>${dd}</b>—</div>`);
    }

    const payLines = m.payItems.map((p) => `
      <div class="mb-line paid">
        <span>Paid ${escHtml(formatINDate(p.date))} (${escHtml(p.mode || "Cash")}${p.note ? ` • ${escHtml(p.note)}` : ""})</span>
        <strong>−${fmtINR(p.amount)}</strong>
      </div>
    `).join("");

    const supSign = getBillSign(item.id, ym, "supplier");
    const custSign = getBillSign(item.id, ym, "customer");

    const totCls = m.balance < -0.004 ? " excess" : m.payState === "paid" ? " settled" : "";
    const totLbl = m.balance < -0.004 ? "Advance Credit" : m.payState === "paid" ? "Balance Due (Settled)" : "Balance Payable";

    $("milkBillSheet").innerHTML = `
      <div class="mb-stripe"></div>
      <div class="mb-body">
        <div class="mb-head">
          <div class="mb-biz">
            <strong>DailyDrop</strong>
            <small>Daily Delivery Bill Summary</small>
          </div>
          <div class="mb-right">
            <span class="mb-month">${escHtml(formatMonthLabel(ym))}</span>
            <span class="status-tag ${stCls}">${stLbl}</span>
          </div>
        </div>

        <div class="mb-parties-grid">
          <div class="mb-supplier-box">
            <span class="mb-party-kicker">From / Supplier</span>
            <strong class="mb-supplier-name">${escHtml(supplierName)}</strong>
            ${supplierPhone ? `<span class="mb-party-phone">Mob: ${escHtml(supplierPhone)}</span>` : ""}
          </div>
          <div class="mb-customer-box">
            <span class="mb-party-kicker">To / Customer</span>
            <strong class="mb-customer-name">${escHtml(customerName)}</strong>
            ${customerPhone ? `<span class="mb-party-phone">Mob: ${escHtml(customerPhone)}</span>` : ""}
          </div>
        </div>

        <div class="mb-item-card">
          <div>
            <strong>${escHtml(item.name)}</strong>
            <small>Regular ${fmtNum(item.defQty)} ${escHtml(item.unit)}/day</small>
          </div>
          <span class="mb-rate-chip">${fmtINR(item.rate)}/${escHtml(item.unit)}</span>
        </div>

        <div class="mb-stats">
          <div class="mb-stat"><strong>${fmtNum(m.totalQty)} ${escHtml(item.unit)}</strong><small>Total Qty</small></div>
          <div class="mb-stat"><strong style="color:#1d6fb8;">${m.delivDays}</strong><small>Days Came</small></div>
          <div class="mb-stat"><strong style="color:#e11d48;">${m.offDays}</strong><small>Off Days</small></div>
        </div>

        <div class="mb-mini-cal">${mc.join("")}</div>

        <div class="mb-lines">
          <div class="mb-line">
            <span>${fmtNum(m.totalQty)} ${escHtml(item.unit)} &times; ${fmtINR(item.rate)}</span>
            <strong>${fmtINR(m.gross)}</strong>
          </div>
          ${payLines}
        </div>

        <div class="mb-total${totCls}">
          <span>${totLbl}</span>
          <strong>${fmtINR(Math.abs(m.balance) < 0.005 ? 0 : Math.abs(m.balance))}</strong>
        </div>

        <div class="mb-sign-grid">
          <button type="button" class="mb-sign-btn" data-sign-role="supplier" aria-label="Add or edit Supplier signature">
            <span class="mb-sign-pad-preview${supSign ? " signed" : ""}">
              ${supSign ? `<img class="mb-sign-img" src="${supSign}" alt="Supplier signature" />` : `<span class="mb-sign-hint">Tap to sign (optional)</span>`}
            </span>
            <span class="mb-sign-label">Supplier Sign</span>
            <span class="mb-sign-sub">${supSign ? "Tap to edit / remove" : escHtml(item.vendor ? item.vendor : "Optional digital sign")}</span>
          </button>

          <button type="button" class="mb-sign-btn" data-sign-role="customer" aria-label="Add or edit Customer signature">
            <span class="mb-sign-pad-preview${custSign ? " signed" : ""}">
              ${custSign ? `<img class="mb-sign-img" src="${custSign}" alt="Customer signature" />` : `<span class="mb-sign-hint">Tap to sign (optional)</span>`}
            </span>
            <span class="mb-sign-label">Customer Sign</span>
            <span class="mb-sign-sub">${custSign ? "Tap to edit / remove" : "Optional digital sign"}</span>
          </button>
        </div>

        <div class="mb-foot">
          Informal delivery summary — verify dates before payment.<br />
          Generated: ${escHtml(formatINDate(localDateStr()))} • DailyDrop
        </div>
      </div>
    `;
  }

  /* ---------- MODAL 5: OPTIONAL ON-SCREEN SIGNATURE PAD ---------- */
  function setupSignCanvas(existingUrl) {
    const canvas = $("signCanvas");
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rectW = Math.max(240, Math.floor(canvas.getBoundingClientRect().width) || 380);
    signCanvasW = rectW;
    signCanvasH = 190;
    canvas.width = Math.round(signCanvasW * dpr);
    canvas.height = Math.round(signCanvasH * dpr);

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, signCanvasW, signCanvasH);
    ctx.strokeStyle = "#0f172a";
    ctx.fillStyle = "#0f172a";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    signHasInk = false;

    if (existingUrl) {
      drawImageOnSignCanvas(existingUrl);
    }
  }

  function drawImageOnSignCanvas(dataUrl) {
    const canvas = $("signCanvas");
    if (!canvas || !dataUrl) return;
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, signCanvasW, signCanvasH);
      const scale = Math.min(signCanvasW / img.width, signCanvasH / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (signCanvasW - w) / 2, (signCanvasH - h) / 2, w, h);
      signHasInk = true;
    };
    img.src = dataUrl;
  }

  function openSignModal(role) {
    if (!activeSlipItemId) return;
    const ym = $("slipMonthInput").value || selectedMonth;
    activeSignRole = role === "supplier" ? "supplier" : "customer";
    const existing = getBillSign(activeSlipItemId, ym, activeSignRole);

    $("signModalTitleText").textContent = activeSignRole === "supplier" ? "Supplier Signature" : "Customer Signature";
    $("signRemoveBtn").style.display = existing ? "inline-flex" : "none";

    const isCust = activeSignRole === "customer";
    $("signDefaultWrap").style.display = isCust ? "flex" : "none";
    $("signSaveDefaultChk").checked = false;
    $("signUseSavedBtn").style.display = isCust && state.meta.defaultCustomerSign ? "inline-flex" : "none";

    openModal("signModal");
    requestAnimationFrame(() => setupSignCanvas(existing));
  }

  function clearSignPad() {
    const canvas = $("signCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, signCanvasW, signCanvasH);
    signHasInk = false;
  }

  function getCanvasPoint(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function handleSaveSign() {
    if (!activeSlipItemId) return;
    if (!signHasInk) { showToast("Draw a signature first, or press Cancel."); return; }
    const canvas = $("signCanvas");
    const ym = $("slipMonthInput").value || selectedMonth;
    const dataUrl = canvas.toDataURL("image/png");

    setBillSign(activeSlipItemId, ym, activeSignRole, dataUrl);
    if (activeSignRole === "customer" && $("signSaveDefaultChk").checked) {
      state.meta.defaultCustomerSign = dataUrl;
      saveState();
    }
    closeModal("signModal");
    refreshOpenSlip();
    showToast(`${activeSignRole === "supplier" ? "Supplier" : "Customer"} sign added!`);
  }

  function buildBillText(item, ym) {
    const m = calcItemMonth(item, ym);
    const house = state.meta.name.trim() || "DailyDrop";
    const status = m.payState === "paid" ? "PAID IN FULL" : m.payState === "partial" ? "PARTIAL PAID" : "PENDING";

    const lines = [
      `*${house} — ${item.name} Bill (${formatMonthLabel(ym)})* [${status}]`,
      item.vendor ? `*Supplier: ${item.vendor}*${item.phone ? ` (${item.phone})` : ""}` : "",
      `Rate: ${fmtINR(item.rate)}/${item.unit}`,
      `Delivered: ${m.delivDays} days (${fmtNum(m.totalQty)} ${item.unit})${m.offDays ? ` | Off: ${m.offDays} days` : ""}`,
      m.offDates.length ? `Off dates: ${m.offDates.map((d) => d.slice(8, 10)).join(", ")}` : "",
      "----------------",
      `Total Bill: ${fmtINR(m.gross)}`,
      m.totalPaid > 0 ? `Paid: −${fmtINR(m.totalPaid)}` : "Paid: ₹0",
      ...m.payItems.map((p) => `  • ${formatINDate(p.date)}: ${fmtINR(p.amount)} (${p.mode || "Cash"})`),
      "----------------",
      `*${m.balance < -0.004 ? "Credit Balance" : m.payState === "paid" ? "Settled (Due ₹0)" : "Balance Payable"}: ${fmtINR(Math.abs(m.balance))}*`,
      "_Verify dates before payment • DailyDrop_"
    ].filter(Boolean);
    return lines.join("\n");
  }

  /* ---------- DEMO / BACKUP / RESTORE / CSV / SHARE ---------- */
  function loadSampleDeliveries() {
    if (!state.items.length) state = starterState();
    const todayIso = localDateStr();
    const ym = todayIso.slice(0, 7);
    const todayNum = Number(todayIso.slice(8, 10));
    const first = state.items[0];
    const second = state.items[1];

    for (let d = 1; d <= todayNum; d++) {
      const iso = `${ym}-${String(d).padStart(2, "0")}`;
      if (first) {
        if (d === Math.max(2, todayNum - 4) || d === Math.max(5, todayNum - 9)) setLog(iso, first.id, { off: true, qty: 0, note: "Out of town" });
        else if (d === Math.max(3, todayNum - 2)) setLog(iso, first.id, { off: false, qty: round2(first.defQty + 1), note: "Guests" });
        else setLog(iso, first.id, { off: false, qty: first.defQty, note: "" });
      }
      if (second && d % 2 === 1) setLog(iso, second.id, { off: false, qty: second.defQty, note: "" });
    }
    if (second) {
      const m2 = calcItemMonth(second, ym);
      if (m2.gross > 0 && m2.totalPaid === 0) {
        state.payments.push({ id: makeId("p"), itemId: second.id, month: ym, date: todayIso, amount: round2(m2.gross * 0.5), mode: "UPI", note: "Sample part payment" });
      }
    }
    saveState();
    selectedMonth = ym;
    activeItemId = first ? first.id : null;
    switchView("calendar");
    showToast("Sample deliveries added!");
  }

  function exportJsonBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dailydrop-backup-${localDateStr()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("JSON backup downloaded!");
  }

  function handleRestoreFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || !Array.isArray(parsed.items)) throw new Error("Invalid");
        if (!confirm(`Restore ${parsed.items.length} items and all delivery/payment logs? Current data will be replaced.`)) return;
        state = normalizeState(parsed);
        activeItemId = state.items[0] ? state.items[0].id : null;
        saveState();
        switchView("calendar", true);
        showToast("Backup restored!");
      } catch (_) {
        showToast("Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
  }

  function exportCsv() {
    if (!state.items.length) { showToast("No items to export."); return; }
    const safeCell = (val) => {
      let s = String(val == null ? "" : val).replace(/\r?\n/g, " ");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [
      ["DailyDrop Summary", formatMonthLabel(selectedMonth)].map(safeCell).join(","),
      ["Item", "Unit", "Rate", "Vendor", "Days Came", "Off Days", "Total Qty", "Total Bill", "Paid", "Balance"].map(safeCell).join(",")
    ];
    state.items.forEach((it) => {
      const m = calcItemMonth(it, selectedMonth);
      lines.push([it.name, it.unit, it.rate, it.vendor || "", m.delivDays, m.offDays, m.totalQty, m.gross, m.totalPaid, m.balance].map(safeCell).join(","));
    });

    const csv = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dailydrop-${selectedMonth}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("CSV downloaded!");
  }

  function shareApp() {
    const data = {
      title: "DailyDrop — Milk, Water & Daily Delivery Tracker",
      text: "Track milk, 20L water jars, tiffin & newspaper on a simple calendar with clean A4 & WhatsApp bills — free & offline.",
      url: "https://sahilansari-ui.github.io/dailydrop/"
    };
    if (navigator.share) navigator.share(data).catch(() => {});
    else copyTextSafe(`${data.text}\n${data.url}`).then(() => showToast("App link copied!"));
  }

  /* ---------- INIT ---------- */
  function init() {
    const splash = $("appSplash");
    if (splash) {
      setTimeout(() => splash.classList.add("hide"), 680);
      setTimeout(() => { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 1250);
    }

    try { history.replaceState({ app: "dd", view: "calendar" }, ""); } catch (_) {}
    window.addEventListener("popstate", (e) => {
      if (ignoreNextPop) { ignoreNextPop = false; return; }
      if (modalStack.length > 0) { closeModal(modalStack[modalStack.length - 1], true); return; }
      if (e.state && e.state.view) switchView(e.state.view, true);
      else if (activeView !== "calendar") switchView("calendar", true);
    });

    let savedTheme = "light", savedLang = "en";
    try { savedTheme = localStorage.getItem(THEME_KEY) || "light"; savedLang = localStorage.getItem(LANG_KEY) || "en"; } catch (_) {}
    applyTheme(savedTheme);
    applyLanguage(savedLang);

    on($("topBrandBtn"), "click", () => switchView("calendar"));
    on($("topBrandBtn"), "keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); switchView("calendar"); } });
    on($("langSelect"), "change", (e) => applyLanguage(e.target.value));
    on($("themeToggleBtn"), "click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"));

    document.querySelectorAll(".dd-nav-btn[data-view]").forEach((btn) => {
      on(btn, "click", () => switchView(btn.getAttribute("data-view")));
    });

    on($("itemStrip"), "click", (e) => {
      const btn = e.target.closest("[data-pick-item]");
      if (!btn) return;
      activeItemId = btn.getAttribute("data-pick-item");
      renderCalendarView();
    });
    on($("calPrevMonthBtn"), "click", () => { selectedMonth = shiftMonth(selectedMonth, -1); renderCalendarView(); });
    on($("calNextMonthBtn"), "click", () => { selectedMonth = shiftMonth(selectedMonth, 1); renderCalendarView(); });

    on($("calFillBtn"), "click", () => {
      const it = ensureActiveItem();
      if (!it) return;
      const todayIso = localDateStr();
      const curYm = todayIso.slice(0, 7);
      if (selectedMonth > curYm) { showToast("Cannot auto-fill a future month."); return; }
      const maxDay = selectedMonth === curYm ? Number(todayIso.slice(8, 10)) : daysInMonth(selectedMonth);
      let count = 0;
      for (let d = 1; d <= maxDay; d++) {
        const iso = `${selectedMonth}-${String(d).padStart(2, "0")}`;
        if (!getLog(iso, it.id)) { setLog(iso, it.id, { off: false, qty: it.defQty, note: "" }); count += 1; }
      }
      renderCalendarView();
      showToast(count > 0 ? `Filled ${count} blank day${count > 1 ? "s" : ""} with ${fmtNum(it.defQty)} ${it.unit}` : "All days up to date are filled.");
    });

    on($("calPayBtn"), "click", () => { const it = ensureActiveItem(); if (it) openPayModal(it.id, selectedMonth); });
    on($("calSlipBtn"), "click", () => { const it = ensureActiveItem(); if (it) openSlipModal(it.id, selectedMonth); });
    on($("calGrid"), "click", (e) => {
      const cell = e.target.closest("[data-cal-date]");
      if (cell) openDayModal(cell.getAttribute("data-cal-date"));
    });

    on($("blPrevMonthBtn"), "click", () => { selectedMonth = shiftMonth(selectedMonth, -1); renderBillsView(); });
    on($("blNextMonthBtn"), "click", () => { selectedMonth = shiftMonth(selectedMonth, 1); renderBillsView(); });
    on($("blTabItems"), "click", () => { billsTab = "items"; renderBillsView(); });
    on($("blTabPays"), "click", () => { billsTab = "pays"; renderBillsView(); });
    on($("billsContent"), "click", (e) => {
      const calBtn = e.target.closest("[data-bl-cal]");
      const payBtn = e.target.closest("[data-bl-pay]");
      const slipBtn = e.target.closest("[data-bl-slip]");
      const delPay = e.target.closest("[data-bl-del-pay]");
      if (calBtn) { activeItemId = calBtn.getAttribute("data-bl-cal"); switchView("calendar"); }
      else if (payBtn) openPayModal(payBtn.getAttribute("data-bl-pay"), selectedMonth);
      else if (slipBtn) openSlipModal(slipBtn.getAttribute("data-bl-slip"), selectedMonth);
      else if (delPay && confirm("Delete this payment entry?")) {
        state.payments = state.payments.filter((p) => p.id !== delPay.getAttribute("data-bl-del-pay"));
        saveState(); renderBillsView(); showToast("Payment deleted.");
      }
    });

    on($("itAddBtn"), "click", () => openItemModal(null));
    on($("itemsManageGrid"), "click", (e) => {
      const edit = e.target.closest("[data-it-edit]");
      const open = e.target.closest("[data-it-open]");
      if (edit) openItemModal(edit.getAttribute("data-it-edit"));
      else if (open) { activeItemId = open.getAttribute("data-it-open"); switchView("calendar"); }
    });

    on($("saveMyInfoBtn"), "click", () => {
      state.meta.name = $("myName").value.trim();
      state.meta.phone = $("myPhone").value.trim();
      saveState(); showToast("Details saved!");
    });
    on($("moreBackupBtn"), "click", exportJsonBackup);
    on($("moreRestoreBtn"), "click", () => $("restoreFileInput").click());
    on($("restoreFileInput"), "change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) handleRestoreFile(f);
      e.target.value = "";
    });
    on($("moreCsvBtn"), "click", exportCsv);
    on($("moreShareBtn"), "click", shareApp);
    on($("moreDemoBtn"), "click", loadSampleDeliveries);
    on($("moreClearBtn"), "click", () => {
      if (!confirm("Clear ALL items, calendar logs & payment records from this device?")) return;
      state = { meta: { name: "", phone: "", defaultCustomerSign: "" }, items: [], logs: {}, payments: [], billSigns: {} };
      activeItemId = null; saveState(); switchView("calendar", true); showToast("All data cleared.");
    });

    on($("dayCloseBtn"), "click", () => closeModal("dayModal"));
    on($("dayPrevBtn"), "click", () => {
      const it = ensureActiveItem(); if (!it) return;
      activeDayDate = shiftDate(activeDayDate, -1); selectedMonth = activeDayDate.slice(0, 7);
      populateDayModal(it); renderCalendarView();
    });
    on($("dayNextBtn"), "click", () => {
      const it = ensureActiveItem(); if (!it) return;
      activeDayDate = shiftDate(activeDayDate, 1); selectedMonth = activeDayDate.slice(0, 7);
      populateDayModal(it); renderCalendarView();
    });
    on($("dayQtyPad"), "click", (e) => {
      const tile = e.target.closest("[data-qty-pick]"); if (!tile) return;
      const val = tile.getAttribute("data-qty-pick");
      if (val === "off") { dayDraftMode = "off"; dayDraftQty = 0; $("dayCustomQty").value = "0"; }
      else { dayDraftMode = "qty"; dayDraftQty = round2(Number(val)); $("dayCustomQty").value = String(dayDraftQty); }
      syncDayPadHighlight();
    });
    on($("dayCustomQty"), "input", (e) => {
      const raw = e.target.value.trim();
      if (raw === "") { dayDraftMode = ""; dayDraftQty = 0; }
      else {
        const n = parseFloat(raw);
        if (Number.isFinite(n) && n === 0) { dayDraftMode = "off"; dayDraftQty = 0; }
        else if (Number.isFinite(n) && n > 0) { dayDraftMode = "qty"; dayDraftQty = round2(n); }
      }
      syncDayPadHighlight();
    });
    on($("dayDeleteBtn"), "click", () => {
      const it = ensureActiveItem(); if (!it) return;
      setLog(activeDayDate, it.id, null); closeModal("dayModal"); renderCalendarView(); showToast("Entry cleared.");
    });
    on($("daySaveBtn"), "click", saveDayEntry);

    on($("itPresetStrip"), "click", (e) => {
      const pill = e.target.closest("[data-preset]"); if (!pill) return;
      const p = ITEM_PRESETS[pill.getAttribute("data-preset")]; if (!p) return;
      $("itName").value = p.name; $("itUnit").value = p.unit; $("itDefQty").value = String(p.defQty); $("itRate").value = String(p.rate);
      draftIcon = p.icon; draftColor = p.color; syncIconColorPickers();
    });
    on($("itIconPicker"), "click", (e) => { const opt = e.target.closest("[data-icon]"); if (opt) { draftIcon = safeIcon(opt.getAttribute("data-icon")); syncIconColorPickers(); } });
    on($("itColorPicker"), "click", (e) => { const opt = e.target.closest("[data-color]"); if (opt) { draftColor = safeColor(opt.getAttribute("data-color")); syncIconColorPickers(); } });
    on($("itemForm"), "submit", handleSaveItem);
    on($("itDeleteBtn"), "click", handleDeleteItem);
    on($("itCancelBtn"), "click", () => closeModal("itemModal"));
    on($("itemCloseBtn"), "click", () => closeModal("itemModal"));

    on($("payItemSelect"), "change", renderPayModalSummary);
    on($("payMonth"), "change", renderPayModalSummary);
    on($("payFillFullBtn"), "click", () => { const v = $("payFillFullBtn").getAttribute("data-fill"); if (v) $("payAmount").value = v; });
    on($("paySaveBtn"), "click", handleSavePayment);
    on($("payCloseBtn"), "click", () => closeModal("payModal"));
    on($("payDoneBtn"), "click", () => closeModal("payModal"));
    on($("payHistoryList"), "click", (e) => {
      const del = e.target.closest("[data-p-del]"); if (!del) return;
      state.payments = state.payments.filter((p) => p.id !== del.getAttribute("data-p-del"));
      saveState(); renderPayModalSummary(); renderActiveView(); refreshOpenSlip(); showToast("Payment removed.");
    });

    // Bill Slip + Tap-to-Sign wiring
    on($("slipMonthInput"), "change", (e) => { const it = getItem(activeSlipItemId); if (it && e.target.value) renderMilkBill(it, e.target.value); });
    on($("slipCloseBtn"), "click", () => closeModal("slipModal"));
    on($("slipPayBtn"), "click", () => { if (activeSlipItemId) openPayModal(activeSlipItemId, $("slipMonthInput").value || selectedMonth); });
    on($("milkBillSheet"), "click", (e) => {
      const signBtn = e.target.closest("[data-sign-role]");
      if (signBtn) openSignModal(signBtn.getAttribute("data-sign-role"));
    });
    on($("slipCopyBtn"), "click", () => {
      const it = getItem(activeSlipItemId); if (!it) return;
      copyTextSafe(buildBillText(it, $("slipMonthInput").value || selectedMonth)).then(() => showToast("Bill copied!"));
    });
    on($("slipWaBtn"), "click", () => {
      const it = getItem(activeSlipItemId); if (!it) return;
      const txt = buildBillText(it, $("slipMonthInput").value || selectedMonth);
      copyTextSafe(txt); window.open(waUrl(it.phone, txt), "_blank", "noopener");
    });
    on($("slipPrintBtn"), "click", () => { document.body.classList.add("printing-bill"); window.print(); });
    window.addEventListener("afterprint", () => document.body.classList.remove("printing-bill"));

    // Signature Pad pointer events (finger & mouse)
    const signCanvas = $("signCanvas");
    if (signCanvas) {
      on(signCanvas, "pointerdown", (e) => {
        e.preventDefault();
        signDrawing = true;
        signHasInk = true;
        try { signCanvas.setPointerCapture(e.pointerId); } catch (_) {}
        const pt = getCanvasPoint(signCanvas, e);
        const ctx = signCanvas.getContext("2d");
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
      });
      on(signCanvas, "pointermove", (e) => {
        if (!signDrawing) return;
        e.preventDefault();
        const pt = getCanvasPoint(signCanvas, e);
        const ctx = signCanvas.getContext("2d");
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      });
      const stopDraw = () => { signDrawing = false; };
      on(signCanvas, "pointerup", stopDraw);
      on(signCanvas, "pointercancel", stopDraw);
      on(signCanvas, "pointerleave", stopDraw);
    }

    on($("signClearPadBtn"), "click", clearSignPad);
    on($("signUseSavedBtn"), "click", () => {
      if (state.meta.defaultCustomerSign) drawImageOnSignCanvas(state.meta.defaultCustomerSign);
    });
    on($("signRemoveBtn"), "click", () => {
      if (!activeSlipItemId) return;
      const ym = $("slipMonthInput").value || selectedMonth;
      setBillSign(activeSlipItemId, ym, activeSignRole, "");
      closeModal("signModal");
      refreshOpenSlip();
      showToast("Signature removed.");
    });
    on($("signSaveBtn"), "click", handleSaveSign);
    on($("signCancelBtn"), "click", () => closeModal("signModal"));
    on($("signCloseBtn"), "click", () => closeModal("signModal"));

    document.querySelectorAll(".sheet-backdrop").forEach((bd) => {
      on(bd, "click", (e) => { if (e.target === bd) closeModal(bd.id); });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalStack.length > 0) closeModal(modalStack[modalStack.length - 1]);
    });

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if ($("installAppBtn")) $("installAppBtn").style.display = "inline-flex";
    });
    on($("installAppBtn"), "click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if ($("installAppBtn")) $("installAppBtn").style.display = "none";
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js")
        .then((reg) => { if (reg && reg.update) reg.update().catch(() => {}); })
        .catch(() => {});
    }

    renderCalendarView();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
