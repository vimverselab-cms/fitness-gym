/* ==========================================================================
   IRONVOLT — OWNER CONFIG
   Edit this file only to rebrand the theme, change the WhatsApp number,
   delivery charges or storage keys. Everything else reads from here.
   ========================================================================== */

const CONFIG = {
  /* Brand ------------------------------------------------------------------ */
  brandName: "IRONVOLT",
  brandTagline: "Strength Lab",

  /* WhatsApp (international format, no +, no spaces) ----------------------- */
  whatsappNumber: "8801817807594",
  phone: "8801817807594",

  /* Contact details -------------------------------------------------------- */
  email: "hello@ironvolt.fit",
  address: "House 42, Road 11, Banani, Dhaka 1213",
  mapsUrl: "https://maps.google.com/?q=Banani,+Dhaka",
  openingHours: "Sat-Thu 6am-11pm, Fri 3pm-10pm",

  /* Social links (leave a value empty to hide that icon) ------------------- */
  socials: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
    tiktok: "https://tiktok.com/",
  },

  /* Commerce --------------------------------------------------------------- */
  currency: "৳",
  delivery: {
    insideDhaka: 70,
    outsideDhaka: 150,
  },

  /* Browser storage -------------------------------------------------------- */
  storageKeys: {
    cart: "fg_cart",
    member: "fg_member",
    uiTip: "fg_ui_tip",
  },
};

/* ==========================================================================
   Helpers — shared by every page. No need to edit below this line.
   ========================================================================== */

const MONEY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

/** Format a number with Bangladeshi grouping, e.g. ৳1,25,000 */
function formatMoney(value) {
  return `${CONFIG.currency}${MONEY_FORMATTER.format(Math.round(Number(value) || 0))}`;
}

/** Same amount, marked up so the ৳ glyph uses the body font. */
function formatMoneyHTML(value) {
  const amount = MONEY_FORMATTER.format(Math.round(Number(value) || 0));
  return `<span class="money"><span class="money__cur">${CONFIG.currency}</span><span>${amount}</span></span>`;
}

/** Build a wa.me link with a pre-filled message. */
function waLink(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Open WhatsApp in a new tab. Returns false when the popup is blocked. */
function openWhatsApp(message) {
  const win = window.open(waLink(message), "_blank", "noopener");
  return Boolean(win);
}

/** Pretty phone for display, e.g. +880 1817 807594 */
function displayPhone(number = CONFIG.whatsappNumber) {
  const n = String(number);
  if (n.length !== 13) return `+${n}`;
  return `+${n.slice(0, 3)} ${n.slice(3, 7)} ${n.slice(7)}`;
}

/** e.g. 1 Dec 2026 */
function formatDateLong(isoDate) {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** e.g. 14 Nov 2026, 6:40 pm */
function formatRequestTime(date = new Date()) {
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** Today's date in yyyy-mm-dd for date inputs (local timezone). */
function todayISO() {
  const d = new Date();
  const pad = (v) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Small DOM helpers */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
