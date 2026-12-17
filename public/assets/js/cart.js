/* ==========================================================================
   IRONVOLT — BAG (cart) ENGINE
   One membership max, one of each PT package, unlimited product quantities.
   State lives in localStorage and every page shares the same drawer UI.
   ========================================================================== */

const Cart = (() => {
  const STORAGE_KEY = CONFIG.storageKeys.cart;

  const icon = (name, size = 16) =>
    `<i data-lucide="${name}" style="width:${size}px;height:${size}px"></i>`;

  const escape = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  function read() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function write(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      /* Storage can be blocked; the bag still works for this page view. */
      window.__fgCartMemory = items;
    }
    render();
    document.dispatchEvent(new CustomEvent("cart:change", { detail: { items } }));
  }

  function items() {
    if (Array.isArray(window.__fgCartMemory) && !read().length) {
      return window.__fgCartMemory;
    }
    return read();
  }

  function keyFor(item) {
    if (item.kind === "membership") return "membership";
    if (item.kind === "pt") return `pt:${item.id}:${item.trainerId}`;
    return `product:${item.id}:${item.flavour || "-"}:${item.size || "-"}`;
  }

  function count() {
    return items().reduce((total, item) => total + (item.kind === "product" ? item.qty : 1), 0);
  }

  function subtotal() {
    return items().reduce((total, item) => total + item.price * (item.kind === "product" ? item.qty : 1), 0);
  }

  function admissionFee() {
    const plan = items().find((item) => item.kind === "membership");
    return plan ? Number(plan.admissionFee) || 0 : 0;
  }

  function total() {
    return subtotal() + admissionFee();
  }

  function hasProducts() {
    return items().some((item) => item.kind === "product");
  }

  /**
   * Add an item. Returns { status: "added" | "swapped" | "exists" }.
   */
  function add(input) {
    const current = items().slice();
    let status = "added";

    if (input.kind === "membership") {
      const existing = current.findIndex((item) => item.kind === "membership");
      if (existing !== -1) {
        const previous = current[existing];
        if (previous.id === input.id && previous.period === input.period) {
          return { status: "exists" };
        }
        status = previous.id === input.id ? "updated" : "swapped";
        current.splice(existing, 1);
      }
      current.push({ ...input, key: "membership" });
    } else if (input.kind === "pt") {
      const key = keyFor(input);
      if (current.some((item) => item.key === key)) return { status: "exists" };
      current.push({ ...input, key });
    } else {
      const key = keyFor(input);
      const existing = current.find((item) => item.key === key);
      if (existing) {
        existing.qty += input.qty || 1;
      } else {
        current.push({ ...input, key, qty: input.qty || 1 });
      }
    }

    write(current);
    return { status };
  }

  function remove(key) {
    write(items().filter((item) => item.key !== key));
  }

  function updateQty(key, delta) {
    const current = items().slice();
    const item = current.find((entry) => entry.key === key);
    if (!item) return;
    item.qty = Math.max(1, Math.min(20, (item.qty || 1) + delta));
    write(current);
  }

  function clear() {
    write([]);
  }

  /* ------------------------------------------------------------------------
     Drawer UI
     ------------------------------------------------------------------------ */
  function mount() {
    if (document.getElementById("bagDrawer")) return;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div class="drawer-overlay" id="bagOverlay" aria-hidden="true"></div>
      <aside class="bag-drawer" id="bagDrawer" role="dialog" aria-modal="true"
             aria-labelledby="bagTitle" aria-hidden="true" tabindex="-1">
        <div class="bag-drawer__head">
          <h2 class="bag-drawer__title" id="bagTitle">Your bag <span data-bag-title-count></span></h2>
          <button class="icon-btn" type="button" data-bag-close aria-label="Close bag">
            <i data-lucide="x"></i>
          </button>
        </div>
        <div class="bag-drawer__body" id="bagBody"></div>
        <div class="bag-drawer__foot" id="bagFoot"></div>
      </aside>`;
    document.body.appendChild(wrapper);

    document.getElementById("bagOverlay").addEventListener("click", close);
    document.querySelector("[data-bag-close]").addEventListener("click", close);
    document.getElementById("bagDrawer").addEventListener("keydown", trapFocus);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) close();
    });

    document.querySelectorAll("[data-bag-open]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        open();
      });
    });

    document.getElementById("bagBody").addEventListener("click", handleActions);
    render();
  }

  let lastFocused = null;

  function isOpen() {
    return document.getElementById("bagDrawer")?.classList.contains("is-open");
  }

  function open() {
    const drawer = document.getElementById("bagDrawer");
    if (!drawer) return;
    lastFocused = document.activeElement;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.getElementById("bagOverlay").classList.add("is-open");
    document.body.classList.add("is-locked");
    render();
    window.setTimeout(() => drawer.querySelector("[data-bag-close]")?.focus(), 60);
  }

  function close() {
    const drawer = document.getElementById("bagDrawer");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.getElementById("bagOverlay").classList.remove("is-open");
    document.body.classList.remove("is-locked");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function trapFocus(event) {
    if (event.key !== "Tab") return;
    const drawer = document.getElementById("bagDrawer");
    const focusable = Array.from(
      drawer.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleActions(event) {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const key = button.getAttribute("data-key");
    const action = button.getAttribute("data-cart-action");
    if (action === "remove") remove(key);
    if (action === "plus") updateQty(key, 1);
    if (action === "minus") updateQty(key, -1);
  }

  function lineMeta(item) {
    if (item.kind === "membership") {
      return `${item.periodLabel} · ${item.name}`;
    }
    if (item.kind === "pt") {
      return `${item.sessions} sessions · ${item.trainerName}`;
    }
    const parts = [item.flavour, item.size].filter(Boolean);
    return parts.join(" · ") || "Standard";
  }

  function lineImage(item) {
    if (item.kind === "product") {
      const image = item.image || "/assets/img/fallback.svg";
      return `<img class="bag-item__img" src="${escape(image)}" alt="${escape(item.name)}"
        width="58" height="58" loading="lazy"
        onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">`;
    }
    return `<span class="bag-item__img bag-item__img--icon">${icon(
      item.kind === "pt" ? "user-round-check" : "badge-check",
      22
    )}</span>`;
  }

  function render() {
    const body = document.getElementById("bagBody");
    const foot = document.getElementById("bagFoot");
    if (!body || !foot) return;

    const current = items();
    const badgeCount = count();

    document.querySelectorAll("[data-bag-count]").forEach((badge) => {
      const previous = Number(badge.textContent) || 0;
      badge.textContent = String(badgeCount);
      badge.classList.toggle("is-empty", badgeCount === 0);
      if (badgeCount > previous) {
        badge.classList.remove("is-bump");
        void badge.offsetWidth;
        badge.classList.add("is-bump");
        window.setTimeout(() => badge.classList.remove("is-bump"), 480);
      }
    });

    const titleCount = document.querySelector("[data-bag-title-count]");
    if (titleCount) titleCount.textContent = badgeCount ? `(${badgeCount})` : "";

    if (!current.length) {
      body.innerHTML = `
        <div class="bag-empty">
          <span class="bag-empty__icon">${icon("shopping-bag", 28)}</span>
          <h3>Nothing in the bag</h3>
          <p>Add a membership, a PT package or some gear. We will confirm everything on WhatsApp.</p>
          <div class="bag-empty__actions">
            <a class="btn btn--volt btn--sm" href="/#plans">View plans</a>
            <a class="btn btn--outline btn--sm" href="/#shop">Shop gear</a>
          </div>
        </div>`;
      foot.innerHTML = `
        <p class="bag-note">${icon("shield-check", 12)} No payment online · Confirm manually on WhatsApp</p>`;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    body.innerHTML = current
      .map((item) => {
        const linePrice = item.price * (item.kind === "product" ? item.qty : 1);
        const qty =
          item.kind === "product"
            ? `<div class="qty" aria-label="Quantity">
                 <button type="button" data-cart-action="minus" data-key="${escape(item.key)}" aria-label="Decrease quantity">${icon("minus", 12)}</button>
                 <span>${item.qty}</span>
                 <button type="button" data-cart-action="plus" data-key="${escape(item.key)}" aria-label="Increase quantity">${icon("plus", 12)}</button>
               </div>`
            : "";
        return `
          <div class="bag-item">
            ${lineImage(item)}
            <div>
              <div class="bag-item__name">${escape(item.name)}</div>
              <div class="bag-item__meta">${escape(lineMeta(item))}</div>
              ${qty}
              <div class="bag-item__price">${formatMoneyHTML(linePrice)}</div>
            </div>
            <button class="bag-item__remove" type="button" data-cart-action="remove"
              data-key="${escape(item.key)}" aria-label="Remove ${escape(item.name)}">
              ${icon("trash-2", 14)}
            </button>
          </div>`;
      })
      .join("");

    const fee = admissionFee();
    foot.innerHTML = `
      <div class="bag-summary">
        <div class="bag-line"><span>Subtotal</span><strong>${formatMoneyHTML(subtotal())}</strong></div>
        ${fee ? `<div class="bag-line"><span>One-time admission</span><strong>${formatMoneyHTML(fee)}</strong></div>` : ""}
        <div class="bag-line bag-line--total"><span>Total</span><strong>${formatMoneyHTML(total())}</strong></div>
      </div>
      <a class="btn btn--volt btn--block" href="/checkout">
        Checkout ${icon("arrow-right", 16)}
      </a>
      <p class="bag-note">${icon("shield-check", 12)} Nothing is charged online. Send the request on WhatsApp and we confirm manually.</p>`;

    if (window.lucide) window.lucide.createIcons();
  }

  /* Fly-to-bag micro-interaction */
  function flyToBag(source, imageUrl) {
    if (!source) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bag = document.querySelector("[data-bag-open]");
    if (!bag) return;

    const from = source.getBoundingClientRect();
    const to = bag.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.style.cssText = `position:fixed;left:${from.left + from.width / 2}px;top:${from.top + from.height / 2}px;
      width:22px;height:22px;border-radius:50%;z-index:140;pointer-events:none;
      background:${imageUrl ? `url('${imageUrl}') center/cover` : "var(--volt)"};
      box-shadow:0 8px 20px rgba(0,0,0,.45);will-change:transform,opacity;`;
    document.body.appendChild(dot);

    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);

    dot
      .animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: `translate(${dx * 0.55}px,${dy * 0.25 - 60}px) scale(0.85)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px,${dy}px) scale(0.18)`, opacity: 0 },
        ],
        { duration: 720, easing: "cubic-bezier(.22,1,.36,1)" }
      )
      .addEventListener("finish", () => dot.remove());
  }

  function toast(message, type = "success") {
    let stack = document.querySelector(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.setAttribute("role", "status");
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    const node = document.createElement("div");
    node.className = `toast ${type === "error" ? "toast--error" : ""}`;
    node.innerHTML = `<span class="toast__icon">${icon(
      type === "error" ? "alert-triangle" : "check",
      14
    )}</span><span>${escape(message)}</span>`;
    stack.appendChild(node);
    if (window.lucide) window.lucide.createIcons();
    requestAnimationFrame(() => node.classList.add("is-visible"));
    window.setTimeout(() => {
      node.classList.remove("is-visible");
      window.setTimeout(() => node.remove(), 320);
    }, 3800);
  }

  /* Shared WhatsApp bubble */
  function mountWhatsApp() {
    if (document.querySelector(".wa-bubble")) return;
    const bubble = document.createElement("a");
    bubble.className = "wa-bubble";
    bubble.href = waLink("Hi, I want to join the gym");
    bubble.target = "_blank";
    bubble.rel = "noopener";
    bubble.setAttribute("aria-label", "Chat with us on WhatsApp — book a free trial");
    bubble.innerHTML = `
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.19 1.6 6.02L4 29l8.12-1.56a12 12 0 0 0 3.92.65h.01C22.68 28.09 28 22.7 28 16.04 28 8.4 22.68 3 16.04 3Zm0 22.9c-1.2 0-2.38-.32-3.4-.93l-.24-.14-4.82.93.92-4.7-.16-.25a9.86 9.86 0 0 1-1.5-5.27c0-5.46 4.44-9.9 9.9-9.9 5.45 0 9.9 4.44 9.9 9.9 0 5.46-4.45 9.9-9.9 9.9Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35Z"/>
      </svg>
      <span class="wa-tip">Book a free trial 👋</span>`;
    document.body.appendChild(bubble);

    try {
      if (!localStorage.getItem(CONFIG.storageKeys.uiTip)) {
        window.setTimeout(() => {
          bubble.classList.add("is-tipped");
          localStorage.setItem(CONFIG.storageKeys.uiTip, "1");
          window.setTimeout(() => bubble.classList.remove("is-tipped"), 5200);
        }, 4000);
      }
    } catch (error) {
      /* ignore blocked storage */
    }
  }

  function init() {
    mount();
    mountWhatsApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    add,
    remove,
    updateQty,
    clear,
    items,
    count,
    subtotal,
    admissionFee,
    total,
    hasProducts,
    open,
    close,
    toast,
    flyToBag,
    render,
  };
})();
