/* ==========================================================================
   IRONVOLT — SHARED SHELL + LANDING PAGE
   Header, mobile menu, footer hydration, SEO, reveal motion and every
   interactive block on index.html.
   ========================================================================== */

(() => {
  const body = document.body;
  const page = body.dataset.page || "home";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const escape = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const icons = () => {
    if (window.lucide) window.lucide.createIcons();
  };

  /* ------------------------------------------------------------------------
     CONFIG HYDRATION — no phone number, address or brand hardcoded in HTML
     ------------------------------------------------------------------------ */
  function hydrateConfig() {
    const values = {
      brand: CONFIG.brandName,
      tagline: CONFIG.brandTagline,
      phone: displayPhone(),
      call: displayPhone(CONFIG.phone),
      email: CONFIG.email,
      address: CONFIG.address,
      hours: CONFIG.openingHours,
      year: String(new Date().getFullYear()),
    };

    $$("[data-config]").forEach((el) => {
      const key = el.dataset.config;
      if (!(key in values)) return;
      el.textContent = values[key];
      if (el.tagName === "A") {
        if (key === "phone") {
          el.href = `tel:+${CONFIG.whatsappNumber}`;
          el.setAttribute("aria-label", `Chat on WhatsApp: ${values.phone}`);
        }
        if (key === "call") {
          el.href = `tel:+${CONFIG.phone}`;
          el.setAttribute("aria-label", `Call the gym: ${values.call}`);
        }
        if (key === "email") el.href = `mailto:${CONFIG.email}`;
        if (key === "address") el.href = CONFIG.mapsUrl;
      }
    });

    $$("[data-social]").forEach((link) => {
      const url = CONFIG.socials[link.dataset.social];
      if (!url) {
        link.hidden = true;
        return;
      }
      link.href = url;
    });

    $$("[data-wa-link]").forEach((link) => {
      const message = link.dataset.waMessage || "Hi, I want to join the gym";
      link.href = waLink(message);
      link.target = "_blank";
      link.rel = "noopener";
    });

    $$("[data-config-img]").forEach((img) => {
      img.alt = `${CONFIG.brandName} ${CONFIG.brandTagline}`;
    });

    $$("[data-delivery-fee]").forEach((el) => {
      const fee =
        el.dataset.deliveryFee === "outside"
          ? CONFIG.delivery.outsideDhaka
          : CONFIG.delivery.insideDhaka;
      el.innerHTML = formatMoneyHTML(fee);
    });
  }

  /* ------------------------------------------------------------------------
     SEO — title, description, Open Graph and JSON-LD all read CONFIG
     ------------------------------------------------------------------------ */
  function setMeta(selector, attr, value) {
    let tag = document.head.querySelector(selector);
    if (!tag) {
      tag = document.createElement("meta");
      const [key, val] = selector.replace(/^meta\[|\]$/g, "").split("=");
      tag.setAttribute(key, val.replace(/["']/g, ""));
      document.head.appendChild(tag);
    }
    tag.setAttribute(attr, value);
  }

  function hydrateSeo() {
    if (body.dataset.seoTitle) {
      document.title = `${body.dataset.seoTitle} | ${CONFIG.brandName}`;
    }
    const description = body.dataset.seoDesc;
    if (description) {
      setMeta('meta[name="description"]', "content", description);
      setMeta('meta[property="og:description"]', "content", description);
      setMeta('meta[name="twitter:description"]', "content", description);
    }

    setMeta('meta[property="og:site_name"]', "content", CONFIG.brandName);
    setMeta('meta[property="og:title"]', "content", document.title);
    setMeta('meta[name="twitter:title"]', "content", document.title);
    setMeta('meta[property="og:type"]', "content", page === "trainer" ? "profile" : "website");
    setMeta('meta[property="og:url"]', "content", location.href.split("#")[0]);
    setMeta('meta[name="twitter:card"]', "content", "summary_large_image");

    const image = body.dataset.ogImage;
    if (image) {
      setMeta('meta[property="og:image"]', "content", image);
      setMeta('meta[name="twitter:image"]', "content", image);
    }

    if (body.dataset.schema === "none") return;

    const base = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: document.title,
      description: description || "",
      url: location.href.split("#")[0],
      isPartOf: { "@type": "WebSite", name: CONFIG.brandName },
    };

    if (page === "home") {
      base["@type"] = ["HealthClub", "ExerciseGym"];
      Object.assign(base, {
        name: CONFIG.brandName,
        alternateName: `${CONFIG.brandName} ${CONFIG.brandTagline}`,
        telephone: `+${CONFIG.whatsappNumber}`,
        email: CONFIG.email,
        image: HERO_POSTER,
        priceRange: "৳৳",
        openingHours: CONFIG.openingHours,
        address: {
          "@type": "PostalAddress",
          streetAddress: CONFIG.address,
          addressLocality: "Dhaka",
          addressCountry: "BD",
        },
        sameAs: Object.values(CONFIG.socials).filter(Boolean),
        amenityFeature: [
          { "@type": "LocationFeatureSpecification", name: "Sauna", value: true },
          { "@type": "LocationFeatureSpecification", name: "Showers", value: true },
          { "@type": "LocationFeatureSpecification", name: "Group classes", value: true },
          { "@type": "LocationFeatureSpecification", name: "Personal training", value: true },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Memberships",
          itemListElement: PLANS.map((plan) => ({
            "@type": "Offer",
            name: `${plan.name} membership`,
            price: plan.prices.monthly,
            priceCurrency: "BDT",
            description: plan.tagline,
          })),
        },
      });
    }

    let script = document.getElementById("page-jsonld");
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "page-jsonld";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(base);
  }

  /* ------------------------------------------------------------------------
     SHARED SHELL
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initMobileMenu() {
    const menu = document.getElementById("mobileMenu");
    const openBtn = document.querySelector("[data-menu-open]");
    const closeBtn = document.querySelector("[data-menu-close]");
    if (!menu || !openBtn) return;
    let lastFocus = null;

    const focusables = () =>
      $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', menu).filter(
        (el) => el.offsetParent !== null
      );

    const setOpen = (open) => {
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      openBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("is-locked", open);
      if (open) {
        lastFocus = document.activeElement;
        window.setTimeout(() => closeBtn?.focus(), 80);
      } else if (lastFocus) {
        lastFocus.focus();
      }
    };

    openBtn.addEventListener("click", () => setOpen(true));
    closeBtn?.addEventListener("click", () => setOpen(false));
    $$("a", menu).forEach((link) => link.addEventListener("click", () => setOpen(false)));
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
      if (event.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function initBackToTop() {
    $$("[data-to-top]").forEach((button) => {
      button.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
  }

  function initPolicyTabs() {
    const tabs = $$("[data-policy-tab]");
    if (!tabs.length) return;
    const panels = $$(".policy-panel");
    const ids = tabs.map((tab) => tab.dataset.policyTab);

    const activate = (id, moveFocus = false, updateHash = true) => {
      const safeId = ids.includes(id) ? id : "privacy";
      tabs.forEach((tab) => {
        const selected = tab.dataset.policyTab === safeId;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected && moveFocus) tab.focus();
      });
      panels.forEach((panel) => {
        const active = panel.id === `policy-${safeId}`;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
      const activeTab = tabs.find((tab) => tab.dataset.policyTab === safeId);
      if (activeTab && activeTab.parentElement) {
        const nav = activeTab.parentElement;
        const target = activeTab.offsetLeft - (nav.clientWidth - activeTab.offsetWidth) / 2;
        nav.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
      }
      if (updateHash) history.replaceState(null, "", `#${safeId}`);
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab.dataset.policyTab));
      tab.addEventListener("keydown", (event) => {
        let direction = 0;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") direction = 1;
        if (event.key === "ArrowUp" || event.key === "ArrowLeft") direction = -1;
        if (!direction) return;
        event.preventDefault();
        const next = tabs[(index + direction + tabs.length) % tabs.length];
        activate(next.dataset.policyTab, true);
      });
    });

    const fromHash = location.hash.replace("#", "");
    activate(fromHash || "privacy", false, false);

    window.addEventListener("hashchange", () => {
      const id = location.hash.replace("#", "");
      if (!ids.includes(id)) return;
      activate(id, false, false);
      document.getElementById(`policy-${id}`)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  }

  function initScrollSpy() {
    const links = $$('.nav-link[href^="#"]');
    if (!links.length) return;
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) =>
            link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`)
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
  }

  /* Images: fade in when loaded, fall back to the local SVG. */
  function enhanceImages(scope = document) {
    $$("img", scope).forEach((img) => {
      if (img.complete) {
        img.classList.add("is-loaded");
        return;
      }
      img.classList.add("img-fade");
      const done = () => img.classList.add("is-loaded");
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    });
  }

  /* Reveal on scroll */
  let revealObserver = null;
  function initReveal() {
    if (reduceMotion) {
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    $$(".reveal").forEach((el) => revealObserver.observe(el));
  }

  function observeNewReveals(scope) {
    if (reduceMotion) {
      $$(".reveal", scope).forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) return;
    $$(".reveal", scope).forEach((el) => {
      if (!el.classList.contains("is-visible")) revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     HOME — HERO
     ------------------------------------------------------------------------ */
  function initHero() {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const video = document.getElementById("heroVideo");
    if (video) {
      if (reduceMotion) {
        video.pause();
        video.removeAttribute("autoplay");
      } else {
        video.play().catch(() => {});
      }
    }

    if (reduceMotion) return;

    let raf = null;
    const update = () => {
      raf = null;
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (-rect.top - 32) / (rect.height * 0.45)));
      hero.style.setProperty("--fill", `${progress * 100}%`);
      hero.classList.toggle("is-filled", progress > 0.012);
      const media = $(".hero__media", hero);
      if (media) media.style.transform = `translate3d(0, ${Math.min(70, Math.max(0, -rect.top * 0.12))}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* Mouse parallax on the floating stat cards */
    const cards = $$(".stat-card", hero);
    if (!cards.length || !finePointer) return;
    let pRaf = null;
    let px = 0;
    let py = 0;
    const apply = () => {
      pRaf = null;
      cards.forEach((card) => {
        card.style.setProperty("--px", px.toFixed(3));
        card.style.setProperty("--py", py.toFixed(3));
      });
    };
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      px = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      py = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      if (!pRaf) pRaf = requestAnimationFrame(apply);
    });
    hero.addEventListener("pointerleave", () => {
      px = 0;
      py = 0;
      if (!pRaf) pRaf = requestAnimationFrame(apply);
    });
  }

  function initCounters() {
    const counters = $$("[data-count]");
    if (!counters.length) return;
    const reduce = reduceMotion;
    const animate = (el) => {
      const target = Number(el.dataset.count);
      if (reduce) {
        el.textContent = String(target);
        return;
      }
      const duration = 1400;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animate(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((counter) => observer.observe(counter));
  }

  /* ------------------------------------------------------------------------
     HOME — PLANS
     ------------------------------------------------------------------------ */
  const PERIODS = {
    monthly: { label: "Monthly", short: "mo" },
    quarterly: { label: "Quarterly", short: "quarter" },
    yearly: { label: "Yearly", short: "year" },
  };
  let billingPeriod = "monthly";

  function planCard(plan, index) {
    return `
      <article class="plan-card tilt reveal ${plan.popular ? "is-popular" : ""}" data-plan-id="${plan.id}" data-tilt>
        ${plan.popular ? '<span class="plan-card__badge">Most popular</span>' : ""}
        <div class="plan-card__index">
          <span>${String(index + 1).padStart(2, "0")} / ${plan.name}</span>
          <i data-lucide="${plan.popular ? "flame" : "dumbbell"}"></i>
        </div>
        <h3 class="plan-card__name">${plan.name}</h3>
        <p class="plan-card__tagline">${plan.tagline}</p>
        <div class="plan-card__price-row">
          <span class="plan-card__price" data-plan-price>${formatMoneyHTML(plan.prices[billingPeriod])}</span>
          <span class="plan-card__period" data-plan-period>per ${PERIODS[billingPeriod].short}</span>
        </div>
        <p class="plan-card__equiv" data-plan-equiv>${planEquiv(plan, billingPeriod)}</p>
        <ul class="plan-card__features">
          ${plan.features.map((feature) => `<li><i data-lucide="check"></i><span>${feature}</span></li>`).join("")}
        </ul>
        <p class="plan-card__admission">One-time admission ${formatMoneyHTML(plan.admissionFee)}</p>
        <div class="plan-card__cta">
          <button class="btn ${plan.popular ? "btn--volt" : "btn--outline"}" type="button" data-add-plan="${plan.id}">
            <i data-lucide="shopping-bag"></i> Add to bag
          </button>
        </div>
      </article>`;
  }

  function planEquiv(plan, period) {
    if (period === "monthly") return "Billed every month · cancel anytime";
    const months = period === "quarterly" ? 3 : 12;
    return `<strong>${formatMoneyHTML(plan.prices[period] / months)}</strong> / month, billed ${period === "quarterly" ? "quarterly" : "yearly"}`;
  }

  function initPlans() {
    const grid = document.getElementById("planGrid");
    if (!grid) return;
    grid.innerHTML = PLANS.map(planCard).join("");
    icons();
    enhanceImages(grid);
    observeNewReveals(grid);
    initTilt(grid);

    const toggle = $(".bill-toggle");
    $$("button", toggle).forEach((button) => {
      button.addEventListener("click", () => {
        billingPeriod = button.dataset.period;
        toggle.dataset.period = billingPeriod;
        $$("button", toggle).forEach((btn) =>
          btn.setAttribute("aria-pressed", String(btn.dataset.period === billingPeriod))
        );
        $$(".plan-card", grid).forEach((card) => {
          const plan = PLANS.find((item) => item.id === card.dataset.planId);
          if (!plan) return;
          const priceEl = $("[data-plan-price]", card);
          priceEl.classList.add("is-swapping");
          window.setTimeout(() => {
            priceEl.innerHTML = formatMoneyHTML(plan.prices[billingPeriod]);
            priceEl.classList.remove("is-swapping");
          }, 160);
          $("[data-plan-period]", card).textContent = `per ${PERIODS[billingPeriod].short}`;
          $("[data-plan-equiv]", card).innerHTML = planEquiv(plan, billingPeriod);
        });
      });
    });

    grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-add-plan]");
      if (!button) return;
      const plan = PLANS.find((item) => item.id === button.dataset.addPlan);
      if (!plan) return;
      const result = Cart.add({
        kind: "membership",
        id: plan.id,
        name: plan.name,
        price: plan.prices[billingPeriod],
        period: billingPeriod,
        periodLabel: PERIODS[billingPeriod].label,
        admissionFee: plan.admissionFee,
      });
      Cart.flyToBag(button);
      if (result.status === "added") Cart.toast(`${plan.name} (${PERIODS[billingPeriod].label}) added to your bag.`);
      else if (result.status === "updated") Cart.toast(`${plan.name} updated to ${PERIODS[billingPeriod].label}.`);
      else if (result.status === "swapped") Cart.toast(`Swapped to ${plan.name} (${PERIODS[billingPeriod].label}).`);
      else Cart.toast(`${plan.name} (${PERIODS[billingPeriod].label}) is already in your bag.`);
    });
  }

  /* 3D tilt, desktop pointers only */
  function initTilt(scope) {
    if (!finePointer || reduceMotion || window.innerWidth < 1024) return;
    $$("[data-tilt]", scope).forEach((card) => {
      let raf = null;
      let rx = 0;
      let ry = 0;
      const apply = () => {
        raf = null;
        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      };
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        ry = x * 9;
        rx = -y * 8;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      card.addEventListener("pointerleave", () => {
        rx = 0;
        ry = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });
    });
  }

  /* ------------------------------------------------------------------------
     HOME — CLASSES
     ------------------------------------------------------------------------ */
  function initClasses() {
    const grid = document.getElementById("classGrid");
    if (!grid) return;
    grid.innerHTML = CLASSES.map((item, index) => {
      const bars = Array.from({ length: 5 }, (_, i) =>
        `<span class="${i < item.intensity ? "on" : ""}"></span>`
      ).join("");
      return `
        <article class="class-card reveal ${index === 0 || index === 1 ? "reveal--d1" : ""}">
          <img class="class-card__img" src="${item.image}" alt="${item.name} group class at IRONVOLT"
            width="900" height="700" loading="lazy"
            onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">
          <div class="class-card__content">
            <div class="class-card__top">
              <span class="class-card__num">${String(index + 1).padStart(2, "0")}</span>
              <span class="class-card__duration"><i data-lucide="timer"></i>${item.duration}</span>
            </div>
            <h3 class="class-card__name">${item.name}</h3>
            <p class="class-card__desc">${item.description}</p>
            <div class="class-card__meta">
              <span class="chip">${item.level}</span>
              <span class="class-card__intensity" aria-label="Intensity ${item.intensity} of 5">${bars}</span>
              <a class="class-card__link" href="#schedule" data-class-jump="${item.id}">
                See times <i data-lucide="arrow-up-right"></i>
              </a>
            </div>
          </div>
        </article>`;
    }).join("");
    icons();
    enhanceImages(grid);
    observeNewReveals(grid);

    grid.addEventListener("click", (event) => {
      const link = event.target.closest("[data-class-jump]");
      if (!link) return;
      currentClassFilter = link.dataset.classJump;
      renderScheduleFilters();
      renderSchedule();
    });
  }

  /* ------------------------------------------------------------------------
     HOME — WEEKLY SCHEDULE
     ------------------------------------------------------------------------ */
  const DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
  const DAY_NAMES = { Sat: "Saturday", Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };
  let currentDay = "Sat";
  let currentClassFilter = "all";

  function formatTime(time) {
    const [h, m] = time.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    const hour = h % 12 || 12;
    return { main: `${hour}:${String(m).padStart(2, "0")}`, suffix };
  }

  function todayKey() {
    const jsDay = new Date().getDay();
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][jsDay];
  }

  function classById(id) {
    return CLASSES.find((item) => item.id === id);
  }
  function trainerById(id) {
    return TRAINERS.find((item) => item.id === id);
  }

  function initSchedule() {
    const tabsWrap = document.getElementById("dayTabs");
    if (!tabsWrap) return;
    currentDay = DAYS.includes(todayKey()) ? todayKey() : "Sat";

    tabsWrap.innerHTML = DAYS.map((day) => {
      const count = SCHEDULE.filter((slot) => slot.day === day).length;
      return `<button class="day-tab" type="button" role="tab" data-day="${day}"
        aria-selected="${String(day === currentDay)}">${day}<span>${count} classes</span></button>`;
    }).join("");

    tabsWrap.addEventListener("click", (event) => {
      const button = event.target.closest("[data-day]");
      if (!button) return;
      currentDay = button.dataset.day;
      $$("[data-day]", tabsWrap).forEach((tab) =>
        tab.setAttribute("aria-selected", String(tab.dataset.day === currentDay))
      );
      renderSchedule();
    });

    renderScheduleFilters();
    renderSchedule();
  }

  function renderScheduleFilters() {
    const wrap = document.getElementById("scheduleFilters");
    if (!wrap) return;
    const chips = [
      `<button class="filter-chip" type="button" data-filter="all" aria-pressed="${currentClassFilter === "all"}">All</button>`,
      ...CLASSES.map(
        (item) =>
          `<button class="filter-chip" type="button" data-filter="${item.id}" aria-pressed="${currentClassFilter === item.id}">${item.name}</button>`
      ),
    ];
    wrap.innerHTML = chips.join("");
    $$("[data-filter]", wrap).forEach((chip) => {
      chip.addEventListener("click", () => {
        currentClassFilter = chip.dataset.filter;
        renderScheduleFilters();
        renderSchedule();
      });
    });
  }

  function renderSchedule() {
    const list = document.getElementById("scheduleList");
    if (!list) return;
    const slots = SCHEDULE.filter(
      (slot) =>
        slot.day === currentDay &&
        (currentClassFilter === "all" || slot.classId === currentClassFilter)
    ).sort((a, b) => a.time.localeCompare(b.time));

    if (!slots.length) {
      list.innerHTML = `
        <div class="schedule-empty">
          <i data-lucide="calendar-x"></i>
          <p>No classes match this filter on ${DAY_NAMES[currentDay]}. Try another day or reset the filter.</p>
          <button type="button" data-reset-schedule>Reset filter</button>
        </div>`;
      $("[data-reset-schedule]", list).addEventListener("click", () => {
        currentClassFilter = "all";
        renderScheduleFilters();
        renderSchedule();
      });
      icons();
      return;
    }

    list.innerHTML = slots
      .map((slot) => {
        const cls = classById(slot.classId);
        const trainer = trainerById(slot.trainerId);
        if (!cls || !trainer) return "";
        const time = formatTime(slot.time);
        return `
          <div class="slot">
            <div class="slot__time">${time.main}<small>${time.suffix}</small></div>
            <div class="slot__class">
              <span class="slot__dot"></span>
              <div>
                <strong>${cls.name}</strong>
                <span>${cls.level} · ${cls.duration}</span>
              </div>
            </div>
            <div class="slot__trainer">
              <img src="${trainer.photo}" alt="${trainer.name}" width="32" height="32" loading="lazy"
                onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">
              <span>${trainer.name}</span>
            </div>
            <div class="slot__level"><span class="chip">${cls.level}</span></div>
            <div class="slot__reserve">
              <button class="btn btn--outline btn--sm" type="button" data-reserve="${slot.classId}"
                data-day-label="${DAY_NAMES[slot.day]}" data-time="${time.main} ${time.suffix}"
                data-trainer="${trainer.name}">Reserve</button>
            </div>
          </div>`;
      })
      .join("");

    icons();
    enhanceImages(list);
    $$("[data-reserve]", list).forEach((button) => {
      button.addEventListener("click", () => {
        const message = `Hi ${CONFIG.brandName}, I'd like to reserve a spot in ${classById(button.dataset.reserve).name} on ${button.dataset.dayLabel} at ${button.dataset.time} with ${button.dataset.trainer}.`;
        if (!openWhatsApp(message)) {
          Cart.toast("Your browser blocked the WhatsApp tab. Please allow pop-ups.", "error");
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     HOME — TRAINERS
     ------------------------------------------------------------------------ */
  function trainerCard(trainer) {
    const classesCount = SCHEDULE.filter((slot) => slot.trainerId === trainer.id).length;
    return `
      <article class="flip-card reveal" data-trainer-card="${trainer.id}">
        <div class="flip-card__inner">
          <div class="flip-face flip-front">
            <img src="${trainer.photo}" alt="${trainer.name}, ${trainer.role} at IRONVOLT"
              width="900" height="1100" loading="lazy"
              onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">
            <span class="flip-front__index">0${TRAINERS.indexOf(trainer) + 1}</span>
            <div class="flip-front__content">
              <h3 class="flip-front__name">${trainer.name}</h3>
              <p class="flip-front__role">${trainer.role}</p>
              <p class="flip-front__hint"><i data-lucide="refresh-cw"></i> Tap for specialities</p>
            </div>
            <button class="flip-card__toggle" type="button" data-flip aria-expanded="false"
              aria-label="Show ${trainer.name}'s specialities"><i data-lucide="rotate-cw"></i></button>
          </div>
          <div class="flip-face flip-back">
            <span class="flip-back__role">${trainer.role}</span>
            <h3 class="flip-back__name">${trainer.name}</h3>
            <div class="flip-back__stats">
              <div><strong>${trainer.experience}</strong><span>Experience</span></div>
              <div><strong>${classesCount}</strong><span>Weekly classes</span></div>
            </div>
            <p class="flip-back__label">Specialities</p>
            <div class="flip-back__chips">
              ${trainer.specialities.map((item) => `<span class="chip chip--lime">${item}</span>`).join("")}
            </div>
            <p class="flip-back__bio">${trainer.bio}</p>
            <div class="flip-back__cta">
              <a class="btn btn--lime" href="/trainer?id=${trainer.id}">View profile</a>
              <a class="btn btn--outline" href="${waLink(`Hi, I'd like to book a PT session with ${trainer.name}.`)}"
                target="_blank" rel="noopener">Book PT</a>
            </div>
            <button class="flip-card__toggle" type="button" data-flip aria-expanded="true"
              aria-label="Hide ${trainer.name}'s specialities"><i data-lucide="rotate-ccw"></i></button>
          </div>
        </div>
      </article>`;
  }

  function initTrainers() {
    const grid = document.getElementById("trainerGrid");
    if (!grid) return;
    grid.innerHTML = TRAINERS.map(trainerCard).join("");
    icons();
    enhanceImages(grid);
    observeNewReveals(grid);

    $$("[data-trainer-card]", grid).forEach((card) => {
      $$("[data-flip]", card).forEach((button) => {
        button.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const flipped = card.classList.toggle("is-flipped");
          $$("[data-flip]", card).forEach((btn) => btn.setAttribute("aria-expanded", String(flipped)));
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     HOME — BMI
     ------------------------------------------------------------------------ */
  function initBmi() {
    const heightInput = document.getElementById("bmiHeight");
    if (!heightInput) return;
    const weightInput = document.getElementById("bmiWeight");
    const heightRange = document.getElementById("bmiHeightRange");
    const weightRange = document.getElementById("bmiWeightRange");
    const valueEl = document.getElementById("bmiValue");
    const badgeEl = document.getElementById("bmiBadge");
    const needle = document.getElementById("bmiNeedle");
    const targetEl = document.getElementById("bmiTarget");
    const suggestEl = document.getElementById("bmiSuggestText");
    const addBtn = document.getElementById("bmiAdd");

    const CATEGORIES = [
      { max: 18.5, label: "Underweight", color: "#7db4ff", plan: "Pro", why: "Pro membership + 12 PT sessions" },
      { max: 25, label: "Healthy", color: "#c6ff3d", plan: "Pro", why: "Pro membership + strength classes" },
      { max: 30, label: "Overweight", color: "#ffb020", plan: "Starter", why: "Starter membership + HIIT classes" },
      { max: Infinity, label: "Obese", color: "#ff3b30", plan: "Starter", why: "Starter membership + 12 PT sessions" },
    ];

    const calc = () => {
      let h = Number(heightInput.value);
      let w = Number(weightInput.value);
      if (!h || h < 100) h = 100;
      if (!w || w < 25) w = 25;
      const bmi = w / Math.pow(h / 100, 2);
      const category = CATEGORIES.find((item) => bmi < item.max);
      const display = Math.min(45, Math.max(10, bmi));
      valueEl.textContent = bmi.toFixed(1);
      valueEl.style.color = category.color;
      badgeEl.innerHTML = `<i data-lucide="activity"></i> ${category.label}`;
      badgeEl.style.color = category.color;
      badgeEl.style.borderColor = `${category.color}66`;
      badgeEl.style.background = `${category.color}14`;
      const angle = ((Math.min(40, Math.max(10, bmi)) - 10) / 30) * 180 - 90;
      needle.style.transform = `rotate(${angle}deg)`;

      const low = (18.5 * Math.pow(h / 100, 2)).toFixed(0);
      const high = (24.9 * Math.pow(h / 100, 2)).toFixed(0);
      targetEl.innerHTML =
        category.label === "Healthy"
          ? `You are inside the healthy range for ${h} cm. A maintenance plan works — <strong>train 3–4 times a week</strong> and keep protein high.`
          : `A healthy weight range for ${h} cm is roughly <strong>${low}–${high} kg</strong>. Aim for steady changes, not crash diets.`;

      suggestEl.innerHTML = `${category.why}<br><span style="color:#7a7a7a">Based on a BMI of ${display.toFixed(1)}</span>`;
      addBtn.dataset.plan = category.plan;
      addBtn.textContent = `Add ${category.plan}`;
      icons();
    };

    heightInput.addEventListener("input", () => {
      heightRange.value = heightInput.value;
      calc();
    });
    weightInput.addEventListener("input", () => {
      weightRange.value = weightInput.value;
      calc();
    });
    heightRange.addEventListener("input", () => {
      heightInput.value = heightRange.value;
      calc();
    });
    weightRange.addEventListener("input", () => {
      weightInput.value = weightRange.value;
      calc();
    });

    addBtn.addEventListener("click", () => {
      const plan = PLANS.find((item) => item.name === addBtn.dataset.plan);
      if (!plan) return;
      const result = Cart.add({
        kind: "membership",
        id: plan.id,
        name: plan.name,
        price: plan.prices.monthly,
        period: "monthly",
        periodLabel: "Monthly",
        admissionFee: plan.admissionFee,
      });
      Cart.flyToBag(addBtn);
      Cart.toast(
        result.status === "exists"
          ? `${plan.name} (Monthly) is already in your bag.`
          : result.status === "updated"
            ? `${plan.name} updated to Monthly from your BMI result.`
            : `${plan.name} (Monthly) added from your BMI result.`
      );
    });

    calc();
  }

  /* ------------------------------------------------------------------------
     HOME — STORIES
     ------------------------------------------------------------------------ */
  let storyIndex = 0;
  function initStories() {
    const track = document.getElementById("storyTrack");
    if (!track) return;
    track.innerHTML = STORIES.map(
      (story) => `
        <article class="story-slide" aria-roledescription="slide" aria-hidden="${STORIES.indexOf(story) !== 0}">
          <div class="story-media">
            <img src="${story.image}" alt="Illustrative training photo for ${story.name}'s story"
              width="1000" height="800" loading="lazy"
              onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">
            <span class="story-media__tag">${story.result}</span>
          </div>
          <div class="story-body">
            <blockquote class="story-quote">${story.quote}</blockquote>
            <p class="story-name">${story.name}</p>
            <p class="story-detail">${story.detail}</p>
          </div>
        </article>`
    ).join("");
    icons();
    enhanceImages(track);

    const dotsWrap = document.getElementById("storyDots");
    if (dotsWrap) {
      dotsWrap.innerHTML = STORIES.map(
        (_, index) =>
          `<button class="story-dot" type="button" data-story-index="${index}"
            aria-label="Go to story ${index + 1}" aria-current="${String(index === 0)}"></button>`
      ).join("");
      dotsWrap.addEventListener("click", (event) => {
        const dot = event.target.closest("[data-story-index]");
        if (dot) setStory(Number(dot.dataset.storyIndex));
      });
    }

    const setStory = (index) => {
      storyIndex = (index + STORIES.length) % STORIES.length;
      track.style.transform = `translateX(-${storyIndex * 100}%)`;
      $$("[data-story-index]", dotsWrap || document).forEach((dot) =>
        dot.setAttribute("aria-current", String(Number(dot.dataset.storyIndex) === storyIndex))
      );
      $$(".story-slide", track).forEach((slide, index) =>
        slide.setAttribute("aria-hidden", String(index !== storyIndex))
      );
    };

    $("[data-story-prev]")?.addEventListener("click", () => setStory(storyIndex - 1));
    $("[data-story-next]")?.addEventListener("click", () => setStory(storyIndex + 1));
  }

  /* ------------------------------------------------------------------------
     HOME — GALLERY + LIGHTBOX
     ------------------------------------------------------------------------ */
  let galleryIndex = 0;
  let lightbox = null;
  let lightboxLastFocus = null;

  function initGallery() {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;
    grid.innerHTML = GALLERY.map(
      (item, index) => `
        <button class="gallery-item" type="button" data-gallery="${index}"
          aria-label="Open photo: ${item.caption}">
          <img src="${item.image}" alt="${item.alt}" width="1200" height="800" loading="lazy"
            onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">
          <span class="gallery-item__cap">${item.caption}</span>
          <span class="gallery-item__zoom"><i data-lucide="maximize-2"></i></span>
        </button>`
    ).join("");
    icons();
    enhanceImages(grid);
    $$("[data-gallery]", grid).forEach((button) => {
      button.addEventListener("click", () => openLightbox(Number(button.dataset.gallery)));
    });

    buildLightbox();
  }

  function buildLightbox() {
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.id = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Facility photo viewer");
    lightbox.innerHTML = `
      <button class="lightbox__close" type="button" data-lightbox-close aria-label="Close gallery">
        <i data-lucide="x"></i>
      </button>
      <button class="lightbox__nav lightbox__nav--prev" type="button" data-lightbox-prev aria-label="Previous photo">
        <i data-lucide="arrow-left"></i>
      </button>
      <figure class="lightbox__figure">
        <img id="lightboxImg" src="/assets/img/fallback.svg" alt="Facility photo">
        <figcaption class="lightbox__cap" id="lightboxCap"></figcaption>
      </figure>
      <button class="lightbox__nav lightbox__nav--next" type="button" data-lightbox-next aria-label="Next photo">
        <i data-lucide="arrow-right"></i>
      </button>
      <p class="lightbox__counter" id="lightboxCounter"></p>`;
    document.body.appendChild(lightbox);
    icons();

    $("[data-lightbox-close]", lightbox).addEventListener("click", closeLightbox);
    $("[data-lightbox-prev]", lightbox).addEventListener("click", () => moveLightbox(-1));
    $("[data-lightbox-next]", lightbox).addEventListener("click", () => moveLightbox(1));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const items = $$("button", lightbox).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveLightbox(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        moveLightbox(1);
      }
    });
  }

  function paintLightbox() {
    const item = GALLERY[galleryIndex];
    const img = document.getElementById("lightboxImg");
    img.src = item.image;
    img.alt = item.alt;
    img.onerror = () => {
      img.onerror = null;
      img.src = "/assets/img/fallback.svg";
    };
    document.getElementById("lightboxCap").textContent = item.caption;
    document.getElementById("lightboxCounter").textContent = `${galleryIndex + 1} / ${GALLERY.length}`;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    galleryIndex = index;
    lightboxLastFocus = document.activeElement;
    paintLightbox();
    lightbox.classList.add("is-open");
    document.body.classList.add("is-locked");
    $("[data-lightbox-close]", lightbox).focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    if (lightboxLastFocus) lightboxLastFocus.focus();
  }

  function moveLightbox(direction) {
    galleryIndex = (galleryIndex + direction + GALLERY.length) % GALLERY.length;
    paintLightbox();
  }

  /* ------------------------------------------------------------------------
     HOME — SHOP
     ------------------------------------------------------------------------ */
  let shopCategory = "All";

  function productCard(product) {
    const flavours = product.options?.flavours || [];
    const sizes = product.options?.sizes || [];
    const selects = [
      flavours.length > 1
        ? `<select class="select" data-option="flavour" aria-label="Choose flavour for ${product.name}">
             ${flavours.map((value) => `<option value="${value}">${value}</option>`).join("")}
           </select>`
        : flavours.length === 1
          ? `<select class="select" data-option="flavour" aria-label="Flavour for ${product.name}">
               <option value="${flavours[0]}">${flavours[0]}</option>
             </select>`
          : "",
      sizes.length > 1
        ? `<select class="select" data-option="size" aria-label="Choose size for ${product.name}">
             ${sizes.map((value) => `<option value="${value}">${value}</option>`).join("")}
           </select>`
        : sizes.length === 1
          ? `<select class="select" data-option="size" aria-label="Size for ${product.name}">
               <option value="${sizes[0]}">${sizes[0]}</option>
             </select>`
          : "",
    ]
      .filter(Boolean)
      .join("");
    const badge = product.badge
      ? `<span class="product-card__badge">${product.badge}</span>`
      : product.oldPrice
        ? '<span class="product-card__badge product-card__badge--sale">Sale</span>'
        : "";

    return `
      <article class="product-card reveal" data-product-card="${product.id}">
        <div class="product-card__media">
          ${badge}
          <img src="${product.images[0]}" alt="${product.name} — ${product.description}"
            width="700" height="525" loading="lazy"
            onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">
        </div>
        <div class="product-card__body">
          <span class="product-card__cat">${product.category}</span>
          <h3 class="product-card__name">${product.name}</h3>
          <p class="product-card__desc">${product.description}</p>
          <div class="product-card__price">
            <strong>${formatMoneyHTML(product.price)}</strong>
            ${product.oldPrice ? `<del>${formatMoneyHTML(product.oldPrice)}</del>` : ""}
          </div>
          ${selects ? `<div class="product-card__options">${selects}</div>` : ""}
          <div class="product-card__add">
            <button class="btn btn--outline" type="button" data-add-product="${product.id}">
              <i data-lucide="plus"></i> Add to bag
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderShop() {
    const grid = document.getElementById("shopGrid");
    if (!grid) return;
    const list = PRODUCTS.filter((item) => shopCategory === "All" || item.category === shopCategory);
    grid.innerHTML = list.map(productCard).join("");
    icons();
    enhanceImages(grid);
    observeNewReveals(grid);
  }

  function initShop() {
    const grid = document.getElementById("shopGrid");
    if (!grid) return;
    renderShop();

    const filters = document.getElementById("shopFilters");
    if (filters) {
      filters.addEventListener("click", (event) => {
        const button = event.target.closest("[data-shop-filter]");
        if (!button) return;
        shopCategory = button.dataset.shopFilter;
        $$("[data-shop-filter]", filters).forEach((chip) =>
          chip.setAttribute("aria-pressed", String(chip.dataset.shopFilter === shopCategory))
        );
        renderShop();
      });
    }

    grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-add-product]");
      if (!button) return;
      const product = PRODUCTS.find((item) => item.id === button.dataset.addProduct);
      const card = button.closest("[data-product-card]");
      if (!product || !card) return;
      const flavour = $('[data-option="flavour"]', card)?.value || "";
      const size = $('[data-option="size"]', card)?.value || "";
      Cart.add({
        kind: "product",
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        flavour,
        size,
        qty: 1,
      });
      Cart.flyToBag(button, product.images[0]);
      Cart.toast(`${product.name}${flavour ? ` (${flavour})` : ""} added to your bag.`);
    });
  }

  /* ------------------------------------------------------------------------
     HOME — FAQ
     ------------------------------------------------------------------------ */
  function initFaq() {
    const list = document.getElementById("faqList");
    if (!list) return;
    list.innerHTML = FAQS.map(
      (item, index) => `
        <div class="faq-item">
          <button class="faq-q" type="button" aria-expanded="false" aria-controls="faq-panel-${index}">
            <span class="faq-q__num">${String(index + 1).padStart(2, "0")}</span>
            <span>${item.q}</span>
            <span class="faq-q__icon" aria-hidden="true"></span>
          </button>
          <div class="faq-panel" id="faq-panel-${index}" role="region">
            <div>${item.a}</div>
          </div>
        </div>`
    ).join("");

    const items = $$(".faq-item", list);
    const setOpen = (item, open) => {
      const button = $(".faq-q", item);
      const panel = $(".faq-panel", item);
      button.setAttribute("aria-expanded", String(open));
      panel.style.maxHeight = open ? `${panel.scrollHeight}px` : "0px";
      panel.setAttribute("aria-hidden", String(!open));
      panel.inert = !open;
    };

    items.forEach((item) => {
      $(".faq-q", item).addEventListener("click", () => {
        const willOpen = $(".faq-q", item).getAttribute("aria-expanded") !== "true";
        items.forEach((other) => setOpen(other, false));
        setOpen(item, willOpen);
      });
    });

    items.forEach((item, index) => setOpen(item, index === 0));
    window.addEventListener("resize", () => {
      items.forEach((item) => {
        if ($(".faq-q", item).getAttribute("aria-expanded") === "true") {
          const panel = $(".faq-panel", item);
          panel.style.maxHeight = `${panel.scrollHeight}px`;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  function boot() {
    hydrateConfig();
    hydrateSeo();
    initHeader();
    initMobileMenu();
    initBackToTop();
    initPolicyTabs();
    initScrollSpy();
    initReveal();
    enhanceImages();
    icons();

    if (page === "home") {
      initHero();
      initCounters();
      initPlans();
      initClasses();
      initSchedule();
      initTrainers();
      initBmi();
      initStories();
      initGallery();
      initShop();
      initFaq();
      enhanceImages();
      icons();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
