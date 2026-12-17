/* ==========================================================================
   IRONVOLT — TRAINER PROFILE
   Reads ?id=... from the URL, renders the coach, their timetable and PT
   packages, and handles the designed "not found" state.
   ========================================================================== */

(() => {
  const dayOrder = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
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

  function prettyTime(time) {
    const [h, m] = time.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
  }

  function setMeta(selector, value) {
    let tag = document.head.querySelector(selector);
    if (!tag) {
      tag = document.createElement("meta");
      const [key, val] = selector.replace(/^meta\[|\]$/g, "").split("=");
      tag.setAttribute(key, val.replace(/["']/g, ""));
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", value);
  }

  function renderNotFound() {
    const pageEl = document.getElementById("trainerPage");
    const missing = document.getElementById("trainerMissing");
    if (pageEl) pageEl.hidden = true;
    if (missing) missing.hidden = false;
    document.title = `Coach not found | ${CONFIG.brandName}`;
    setMeta('meta[name="description"]', "That coach profile could not be found. Meet the current IRONVOLT coaching team in Banani, Dhaka.");
    icons();
  }

  function injectSchema(trainer) {
    const data = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          name: document.title,
          url: location.href,
          isPartOf: { "@type": "WebSite", name: CONFIG.brandName },
        },
        {
          "@type": "Person",
          name: trainer.name,
          jobTitle: trainer.role,
          description: trainer.bio,
          image: trainer.photo,
          knowsAbout: trainer.specialities,
          worksFor: {
            "@type": "HealthClub",
            name: CONFIG.brandName,
            address: {
              "@type": "PostalAddress",
              streetAddress: CONFIG.address,
              addressLocality: "Dhaka",
              addressCountry: "BD",
            },
          },
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${trainer.name} personal training`,
            itemListElement: trainer.ptPackages.map((pkg) => ({
              "@type": "Offer",
              name: `${pkg.name} — ${pkg.sessions} sessions`,
              price: pkg.price,
              priceCurrency: "BDT",
            })),
          },
        },
      ],
    };

    let script = document.getElementById("page-jsonld");
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "page-jsonld";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }

  function packageCard(trainer, pkg) {
    const best = pkg.sessions === 12;
    return `
      <article class="package-card reveal ${best ? "package-card--best" : ""}">
        ${best ? '<span class="package-card__tag">Most booked</span>' : ""}
        <span class="package-card__name">${pkg.name}</span>
        <div class="package-card__sessions">${pkg.sessions} <span>sessions</span></div>
        <div class="package-card__price">${formatMoneyHTML(pkg.price)}</div>
        <p class="package-card__per">${formatMoneyHTML(pkg.price / pkg.sessions)} per session · expires in 12 weeks</p>
        <div class="package-card__actions">
          <button class="btn ${best ? "btn--volt" : "btn--outline"}" type="button"
            data-add-package="${pkg.id}">
            <i data-lucide="shopping-bag"></i> Add to bag
          </button>
          <a class="btn btn--dark" target="_blank" rel="noopener"
            href="${waLink(`Hi ${CONFIG.brandName}, I'd like to book ${pkg.name} (${pkg.sessions} sessions) with ${trainer.name}.`)}">
            <i data-lucide="message-circle"></i> Book on WhatsApp
          </a>
        </div>
      </article>`;
  }

  function render(trainer) {
    const pageEl = document.getElementById("trainerPage");
    if (!pageEl) return;

    const firstName = trainer.name.split(" ")[0];
    const classes = SCHEDULE.filter((slot) => slot.trainerId === trainer.id).sort(
      (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day) || a.time.localeCompare(b.time)
    );

    document.title = `${trainer.name} — ${trainer.role} | ${CONFIG.brandName}`;
    setMeta('meta[name="description"]', `Book personal training with ${trainer.name}, ${trainer.role} at ${CONFIG.brandName} in Banani, Dhaka. ${trainer.specialities.join(", ")}.`);
    setMeta('meta[property="og:title"]', `${trainer.name} — ${trainer.role}`);
    setMeta('meta[property="og:description"]', trainer.bio);
    setMeta('meta[property="og:image"]', trainer.photo);
    setMeta('meta[property="og:url"]', location.href.split("#")[0]);
    setMeta('meta[name="twitter:title"]', `${trainer.name} — ${trainer.role}`);
    setMeta('meta[name="twitter:image"]', trainer.photo);
    injectSchema(trainer);

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText("trainerCrumb", trainer.name);
    setText("trainerRole", trainer.role);
    setText("trainerName", trainer.name);
    setText("trainerBio", trainer.bio);
    setText("trainerExperience", trainer.experience.replace(/[^\d]/g, "") || trainer.experience);
    setText("trainerTag", `${classes.length} classes / week`);
    setText(
      "trainerApproach",
      `${firstName} starts with a movement assessment, then builds a plan around ${trainer.specialities
        .slice(0, 2)
        .join(" and ")
        .toLowerCase()}. Expect clear cues, honest feedback and homework you can actually fit into a Dhaka week.`
    );

    const portrait = document.getElementById("trainerPortrait");
    if (portrait) {
      portrait.src = trainer.photo;
      portrait.alt = `${trainer.name}, ${trainer.role} at ${CONFIG.brandName}`;
      portrait.onerror = () => {
        portrait.onerror = null;
        portrait.src = "/assets/img/fallback.svg";
      };
      portrait.classList.add("img-fade");
      const show = () => portrait.classList.add("is-loaded");
      if (portrait.complete) show();
      else portrait.addEventListener("load", show, { once: true });
    }

    const meta = document.getElementById("trainerMeta");
    if (meta) {
      meta.innerHTML = trainer.specialities
        .map((item) => `<span class="chip chip--lime">${escape(item)}</span>`)
        .join("");
    }

    const stats = document.getElementById("trainerStats");
    if (stats) {
      stats.innerHTML = `
        <div><strong>${escape(trainer.experience)}</strong><span>Experience</span></div>
        <div><strong>${classes.length}</strong><span>Weekly classes</span></div>
        <div><strong>${trainer.ptPackages.length}</strong><span>PT packages</span></div>`;
    }

    const actions = document.getElementById("trainerActions");
    if (actions) {
      actions.innerHTML = `
        <a class="btn btn--volt" target="_blank" rel="noopener"
          href="${waLink(`Hi ${CONFIG.brandName}, I'd like to book a PT session with ${trainer.name}.`)}">
          <i data-lucide="message-circle"></i> Book a session
        </a>
        <a class="btn btn--outline" href="#pt-packages"><i data-lucide="dumbbell"></i> See PT packages</a>`;
    }

    const certs = document.getElementById("certList");
    if (certs) {
      certs.innerHTML = trainer.certifications
        .map((cert) => `<li><i data-lucide="badge-check"></i>${escape(cert)}</li>`)
        .join("");
    }

    const classList = document.getElementById("trainerClasses");
    if (classList) {
      classList.innerHTML = classes.length
        ? classes
            .map((slot) => {
              const cls = CLASSES.find((item) => item.id === slot.classId);
              if (!cls) return "";
              const message = `Hi ${CONFIG.brandName}, I'd like to reserve ${cls.name} on ${slot.day} at ${prettyTime(slot.time)} with ${trainer.name}.`;
              return `
                <a class="trainer-class" href="${waLink(message)}" target="_blank" rel="noopener"
                  aria-label="Reserve ${cls.name} on ${slot.day} at ${prettyTime(slot.time)} on WhatsApp">
                  <span class="trainer-class__day">${slot.day}<small>${prettyTime(slot.time)}</small></span>
                  <span>
                    <span class="trainer-class__name">${cls.name}</span>
                    <span class="trainer-class__meta">${cls.level} · ${cls.duration}</span>
                  </span>
                  <span class="trainer-class__link">Reserve <i data-lucide="arrow-up-right"></i></span>
                </a>`;
            })
            .join("")
        : `<p class="section-copy" style="border-left:0;padding-left:0">No classes on the timetable this week — message the desk for availability.</p>`;
    }

    const packageGrid = document.getElementById("packageGrid");
    if (packageGrid) {
      packageGrid.innerHTML = trainer.ptPackages
        .map((pkg) => packageCard(trainer, pkg))
        .join("");
      packageGrid.addEventListener("click", (event) => {
        const button = event.target.closest("[data-add-package]");
        if (!button) return;
        const pkg = trainer.ptPackages.find((item) => item.id === button.dataset.addPackage);
        if (!pkg) return;
        const result = Cart.add({
          kind: "pt",
          id: pkg.id,
          name: `${pkg.name} — ${pkg.sessions} sessions`,
          trainerId: trainer.id,
          trainerName: trainer.name,
          sessions: pkg.sessions,
          price: pkg.price,
        });
        Cart.flyToBag(button);
        Cart.toast(
          result.status === "exists"
            ? `${pkg.name} with ${trainer.name} is already in your bag.`
            : `${pkg.sessions}-session ${pkg.name} package added.`
        );
      });
    }

    const others = document.getElementById("otherTrainers");
    if (others) {
      others.innerHTML = TRAINERS.filter((item) => item.id !== trainer.id)
        .slice(0, 3)
        .map(
          (item) => `
            <a class="other-trainer" href="/trainer?id=${item.id}">
              <img src="${item.photo}" alt="${item.name}, ${item.role}" width="54" height="54" loading="lazy"
                onerror="this.onerror=null;this.src='/assets/img/fallback.svg'">
              <span>
                <strong>${item.name}</strong>
                <span>${item.role}</span>
              </span>
              <i data-lucide="arrow-up-right"></i>
            </a>`
        )
        .join("");
    }

    /* Sticky mobile bar */
    const bar = document.getElementById("trainerMobileBar");
    const featured = trainer.ptPackages[1] || trainer.ptPackages[0];
    if (bar && featured) {
      bar.hidden = false;
      document.body.classList.add("has-mobile-bar");
      const priceEl = document.getElementById("mobileBarPrice");
      if (priceEl) priceEl.innerHTML = formatMoneyHTML(featured.price);
      const wa = document.getElementById("mobileBarWa");
      if (wa) {
        wa.href = waLink(
          `Hi ${CONFIG.brandName}, I'd like to book the ${featured.sessions}-session ${featured.name} package with ${trainer.name}.`
        );
      }
      const add = document.getElementById("mobileBarAdd");
      if (add) {
        add.addEventListener("click", () => {
          const result = Cart.add({
            kind: "pt",
            id: featured.id,
            name: `${featured.name} — ${featured.sessions} sessions`,
            trainerId: trainer.id,
            trainerName: trainer.name,
            sessions: featured.sessions,
            price: featured.price,
          });
          Cart.flyToBag(add);
          Cart.toast(
            result.status === "exists"
              ? "That PT package is already in your bag."
              : `${featured.sessions}-session package added.`
          );
        });
      }
    }

    icons();
    initPortraitParallax();
    initRevealFallback();
  }

  function initPortraitParallax() {
    if (!finePointer || reduceMotion) return;
    const frame = document.getElementById("trainerPortraitFrame");
    const hero = document.querySelector(".trainer-hero");
    if (!frame || !hero) return;
    let raf = null;
    let rx = 0;
    let ry = 0;
    const apply = () => {
      raf = null;
      frame.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      frame.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    };
    hero.addEventListener("pointermove", (event) => {
      const rect = frame.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      ry = Math.max(-6, Math.min(6, x * 10));
      rx = Math.max(-6, Math.min(6, -y * 10));
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener("pointerleave", () => {
      rx = 0;
      ry = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }

  function initRevealFallback() {
    const items = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((item) => observer.observe(item));
  }

  function boot() {
    const id = new URLSearchParams(window.location.search).get("id");
    const trainer = TRAINERS.find((item) => item.id === id);
    if (!trainer) {
      renderNotFound();
      return;
    }
    render(trainer);
    icons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
