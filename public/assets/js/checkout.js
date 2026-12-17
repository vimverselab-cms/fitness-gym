/* ==========================================================================
   IRONVOLT — CHECKOUT
   Form validation, saved member details, delivery logic and the exact
   WhatsApp handoff message. Nothing is sent until the customer presses send.
   ========================================================================== */

(() => {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  const grid = document.getElementById("checkoutGrid");
  const emptyState = document.getElementById("checkoutEmpty");
  const success = document.getElementById("checkoutSuccess");
  const successWa = document.getElementById("successWa");
  const savedNote = document.getElementById("savedNote");
  const deliveryBlock = document.getElementById("deliveryBlock");
  const summaryItems = document.getElementById("summaryItems");
  const summaryFoot = document.getElementById("summaryFoot");
  const summaryCount = document.getElementById("summaryCount");

  let completed = false;
  let saveTimer = null;

  const icons = () => {
    if (window.lucide) window.lucide.createIcons();
  };

  const escape = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const STORAGE_KEY = CONFIG.storageKeys.member;

  const val = (name) => {
    const field = form.elements[name];
    if (!field) return "";
    if (field.length !== undefined && field[0] && field[0].type === "radio") {
      return form.querySelector(`[name="${name}"]:checked`)?.value || "";
    }
    return String(field.value || "").trim();
  };

  function deliveryZone() {
    return val("deliveryZone") || "inside";
  }

  function deliveryFee() {
    if (!Cart.hasProducts()) return 0;
    return deliveryZone() === "outside" ? CONFIG.delivery.outsideDhaka : CONFIG.delivery.insideDhaka;
  }

  function zoneLabel() {
    return deliveryZone() === "outside" ? "Outside Dhaka" : "Inside Dhaka";
  }

  function orderTotal() {
    return Cart.subtotal() + Cart.admissionFee() + deliveryFee();
  }

  /* ------------------------------------------------------------------------
     SAVED MEMBER DETAILS
     ------------------------------------------------------------------------ */
  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function collectMember() {
    return {
      fullName: val("fullName"),
      phone: val("phone"),
      age: val("age"),
      gender: val("gender"),
      goal: val("goal"),
      startDate: val("startDate"),
      preferredTime: val("preferredTime"),
      healthNotes: val("healthNotes"),
      address: val("address"),
      area: val("area"),
      district: val("district"),
      deliveryZone: deliveryZone(),
    };
  }

  function saveMember() {
    const data = collectMember();
    const hasAnything = data.fullName || data.phone || data.age || data.address;
    try {
      if (hasAnything) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      else localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* storage can be blocked */
    }
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveMember, 420);
  }

  function setRadio(name, value) {
    const radio = form.querySelector(`[name="${name}"][value="${value}"]`);
    if (radio) radio.checked = true;
  }

  function restoreSaved() {
    const saved = loadSaved();
    const startInput = form.elements.startDate;
    if (startInput) {
      startInput.min = todayISO();
      if (!startInput.value) startInput.value = todayISO();
    }
    if (!saved) return;

    if (saved.fullName) form.elements.fullName.value = saved.fullName;
    if (saved.phone) form.elements.phone.value = saved.phone;
    if (saved.age) form.elements.age.value = saved.age;
    if (saved.gender) form.elements.gender.value = saved.gender;
    if (saved.goal) setRadio("goal", saved.goal);
    if (saved.preferredTime) setRadio("preferredTime", saved.preferredTime);
    if (saved.healthNotes) form.elements.healthNotes.value = saved.healthNotes;
    if (saved.address) form.elements.address.value = saved.address;
    if (saved.area) form.elements.area.value = saved.area;
    if (saved.district) form.elements.district.value = saved.district;
    if (saved.deliveryZone) setRadio("deliveryZone", saved.deliveryZone);
    if (saved.startDate && saved.startDate >= todayISO()) {
      form.elements.startDate.value = saved.startDate;
    }

    const hasDetails = Boolean(saved.fullName || saved.phone || saved.age);
    if (savedNote && hasDetails) savedNote.hidden = false;
  }

  function clearSaved() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* ignore */
    }
    form.reset();
    if (form.elements.startDate) {
      form.elements.startDate.min = todayISO();
      form.elements.startDate.value = todayISO();
    }
    setRadio("goal", "Build muscle");
    setRadio("preferredTime", "Evening");
    setRadio("deliveryZone", "inside");
    savedNote.hidden = true;
    clearAllErrors();
    notify("Saved details cleared from this device.");
    form.elements.fullName?.focus();
  }

  function notify(message, type = "success") {
    if (window.Cart && Cart.toast) Cart.toast(message, type);
  }

  /* ------------------------------------------------------------------------
     VALIDATION
     ------------------------------------------------------------------------ */
  const phonePattern = /^01[3-9]\d{8}$/;

  function setError(name, message) {
    const input = form.elements[name];
    const field = input?.closest?.(".field");
    if (!field) return;
    field.classList.add("has-error");
    const error = field.querySelector(".field-error");
    if (error && message) error.textContent = message;
    input.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(field) {
    if (!field) return;
    field.classList.remove("has-error");
    const input = field.querySelector("input, select, textarea");
    if (input) input.removeAttribute("aria-invalid");
  }

  function clearAllErrors() {
    $$(".field.has-error", form).forEach(clearFieldError);
  }

  function validate() {
    clearAllErrors();
    let firstInvalid = null;
    const mark = (name, message) => {
      setError(name, message);
      if (!firstInvalid) firstInvalid = form.elements[name];
    };

    if (val("fullName").length < 2) mark("fullName", "Please enter your full name.");
    if (!phonePattern.test(val("phone"))) mark("phone", "Use a valid Bangladeshi number, e.g. 01712345678.");
    const age = Number(val("age"));
    if (!age || age < 12 || age > 90) mark("age", "Enter an age between 12 and 90.");
    if (!val("gender")) mark("gender", "Please choose an option.");

    const start = form.elements.startDate;
    if (!val("startDate")) mark("startDate", "Choose a start date.");
    else if (start && start.min && val("startDate") < start.min) mark("startDate", "Choose today or a future date.");

    if (!val("goal")) mark("goal", "Choose a fitness goal.");
    if (!val("preferredTime")) mark("preferredTime", "Choose morning or evening.");

    if (Cart.hasProducts()) {
      if (val("address").length < 5) mark("address", "Please enter your delivery address.");
      if (val("area").length < 2) mark("area", "Please enter your area.");
      if (!val("district")) mark("district", "Please select a district.");
    }

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
      form.closest(".checkout-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return !firstInvalid;
  }

  /* ------------------------------------------------------------------------
     SUMMARY
     ------------------------------------------------------------------------ */
  function summaryItem(item) {
    const qty = item.kind === "product" ? item.qty : 1;
    const linePrice = item.price * qty;
    let meta = "";
    if (item.kind === "membership") meta = `${item.periodLabel} membership`;
    if (item.kind === "pt") meta = `${item.sessions} sessions · ${item.trainerName}`;
    if (item.kind === "product") {
      meta = [item.flavour, item.size, `Qty ${item.qty}`].filter(Boolean).join(" · ");
    }
    const thumb =
      item.kind === "product"
        ? `<img src="${escape(item.image || "/assets/img/fallback.svg")}" alt="${escape(item.name)}" width="44" height="44" loading="lazy"
             onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">`
        : `<span class="sum-item__thumb">${item.kind === "pt" ? "PT" : "M"}</span>`;

    return `
      <div class="sum-item">
        ${thumb}
        <div>
          <div class="sum-item__name">${escape(item.name)}</div>
          <div class="sum-item__meta">${escape(meta)}</div>
        </div>
        <div class="sum-item__price">${formatMoneyHTML(linePrice)}</div>
      </div>`;
  }

  function renderSummary() {
    if (completed) return;

    const current = Cart.items();
    if (!current.length) {
      grid.hidden = true;
      emptyState.hidden = false;
      success.hidden = true;
      if (savedNote) savedNote.hidden = true;
      return;
    }

    grid.hidden = false;
    emptyState.hidden = true;
    success.hidden = true;
    const withProducts = Cart.hasProducts();
    deliveryBlock.hidden = !withProducts;

    summaryCount.textContent = `${Cart.count()} ${Cart.count() === 1 ? "item" : "items"}`;
    summaryItems.innerHTML = current.map(summaryItem).join("");

    const fee = deliveryFee();
    summaryFoot.innerHTML = `
      <div class="summary-line"><span>Subtotal</span><strong>${formatMoneyHTML(Cart.subtotal())}</strong></div>
      ${Cart.admissionFee() ? `<div class="summary-line"><span>One-time admission</span><strong>${formatMoneyHTML(Cart.admissionFee())}</strong></div>` : ""}
      ${withProducts ? `<div class="summary-line"><span>Delivery · ${zoneLabel()}</span><strong>${formatMoneyHTML(fee)}</strong></div>` : ""}
      <div class="summary-line summary-line--total"><span>Total</span><strong>${formatMoneyHTML(orderTotal())}</strong></div>
      <button class="btn btn--volt btn--block" type="submit" form="checkoutForm">
        <i data-lucide="message-circle"></i> Confirm on WhatsApp
      </button>
      <p class="summary-note">
        No online payment. We confirm your slot and payment method manually on WhatsApp.
      </p>`;

    icons();
  }

  /* ------------------------------------------------------------------------
     WHATSAPP MESSAGE
     ------------------------------------------------------------------------ */
  function buildMessage() {
    const member = collectMember();
    const current = Cart.items();
    const membership = current.find((item) => item.kind === "membership");
    const ptItems = current.filter((item) => item.kind === "pt");
    const products = current.filter((item) => item.kind === "product");
    const fee = deliveryFee();

    const lines = [];
    lines.push("🏋️ NEW GYM SIGN-UP / ORDER", "");
    lines.push(`👤 Name: ${member.fullName}`);
    lines.push(`📞 Phone: ${member.phone}`);
    lines.push(`🎂 Age / Gender: ${member.age} / ${member.gender}`);
    lines.push(`🎯 Goal: ${member.goal}`);
    lines.push(`📅 Start: ${formatDateLong(member.startDate)} (${member.preferredTime})`);
    if (member.healthNotes) lines.push(`🩺 Health notes: ${member.healthNotes}`);

    lines.push("");
    if (membership) {
      lines.push(
        `💪 Membership: ${membership.name} — ${membership.periodLabel} [ID: ${membership.id}] = ${formatMoney(membership.price)}`
      );
    }
    ptItems.forEach((item) => {
      lines.push(
        `🧑‍🏫 PT: ${item.sessions} sessions with ${item.trainerName} [ID: ${item.id}] = ${formatMoney(item.price)}`
      );
    });
    if (products.length) {
      lines.push("🛒 Products:");
      products.forEach((item, index) => {
        const options = [item.flavour, item.size].filter(Boolean).join(", ");
        lines.push(
          `${index + 1}. ${item.name}${options ? ` (${options})` : ""} [ID: ${item.id}] × ${item.qty} = ${formatMoney(item.price * item.qty)}`
        );
      });
    }
    if (products.length) {
      lines.push(
        `📍 Address: ${member.address}, ${member.area}, ${member.district} · 🚚 ${zoneLabel()} (${formatMoney(fee)})`
      );
    }

    lines.push("");
    if (Cart.admissionFee()) lines.push(`Admission fee: ${formatMoney(Cart.admissionFee())}`);
    lines.push(`Total: ${formatMoney(orderTotal())}`);
    lines.push(`Request time: ${formatRequestTime()}`);

    return lines.join("\n");
  }

  /* ------------------------------------------------------------------------
     SUBMIT
     ------------------------------------------------------------------------ */
  function handleSubmit(event) {
    event.preventDefault();
    if (completed) return;

    if (!Cart.items().length) {
      notify("Your bag is empty — add a plan or some gear first.", "error");
      return;
    }
    if (!validate()) {
      Cart.toast("Please check the highlighted fields.", "error");
      return;
    }

    saveMember();
    const message = buildMessage();
    const win = window.open(waLink(message), "_blank", "noopener");

    completed = true;
    grid.hidden = true;
    emptyState.hidden = true;
    success.hidden = false;
    successWa.href = waLink(message);
    success.setAttribute("tabindex", "-1");
    success.focus({ preventScroll: true });
    Cart.clear();
    icons();

    if (!win) {
      Cart.toast("Pop-up blocked. Tap “Open WhatsApp again” to send your request.", "error");
    } else {
      Cart.toast("Request ready — press send in WhatsApp to confirm.");
    }

    window.scrollTo({ top: Math.max(0, success.offsetTop - 120), behavior: "smooth" });
  }

  /* ------------------------------------------------------------------------
     BINDINGS
     ------------------------------------------------------------------------ */
  function boot() {
    restoreSaved();
    renderSummary();

    form.addEventListener("submit", handleSubmit);
    form.addEventListener("input", (event) => {
      const field = event.target.closest(".field");
      if (field?.classList.contains("has-error")) clearFieldError(field);
      scheduleSave();
    });
    form.addEventListener("change", (event) => {
      const field = event.target.closest(".field");
      if (field?.classList.contains("has-error")) clearFieldError(field);
      if (event.target.name === "deliveryZone") renderSummary();
      if (event.target.name === "startDate") {
        form.elements.startDate.min = todayISO();
      }
      scheduleSave();
    });

    document.getElementById("clearSaved")?.addEventListener("click", clearSaved);
    document.addEventListener("cart:change", () => {
      if (completed) return;
      renderSummary();
    });

    /* Make sure every fee label reads from CONFIG */
    $$("[data-delivery-fee]").forEach((el) => {
      el.textContent = formatMoney(
        el.dataset.deliveryFee === "outside" ? CONFIG.delivery.outsideDhaka : CONFIG.delivery.insideDhaka
      );
    });

    icons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
