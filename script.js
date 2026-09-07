/* ==========================================================================
   Verity — Sovereign Labs
   Interaction script (no dependencies, no build step)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initNavScrollState();
  initMobileMenu();
  initActiveNavLink();
  initScrollReveal();
  initCtaForm();

  /* ------------------------------------------------------------------
     Nav: background/blur once the page has scrolled past the hero top
     ------------------------------------------------------------------ */
  function initNavScrollState() {
    const nav = document.getElementById("nav");
    if (!nav) return;

    const setState = () => {
      nav.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    setState();
    window.addEventListener("scroll", setState, { passive: true });
  }

  /* ------------------------------------------------------------------
     Mobile menu: toggle, close on link click / outside click / Escape
     ------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("mobileMenu");
    if (!toggle || !menu) return;

    const closeMenu = () => {
      toggle.classList.remove("is-open");
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    const openMenu = () => {
      toggle.classList.add("is-open");
      menu.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    };

    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "mobileMenu");

    toggle.addEventListener("click", () => {
      const isOpen = menu.classList.contains("is-open");
      isOpen ? closeMenu() : openMenu();
    });

    menu.querySelectorAll(".mobile-link").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) closeMenu();
    });

    document.addEventListener("click", (e) => {
      if (!menu.classList.contains("is-open")) return;
      if (menu.contains(e.target) || toggle.contains(e.target)) return;
      closeMenu();
    });

    // Reset state if the viewport grows back to desktop width
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ------------------------------------------------------------------
     Highlight the nav link matching whichever section is in view
     ------------------------------------------------------------------ */
  function initActiveNavLink() {
    const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    if (!links.length) return;

    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = links.find((l) => l.getAttribute("href") === `#${entry.target.id}`);
          if (!link) return;
          if (entry.isIntersecting) {
            links.forEach((l) => l.classList.remove("is-active"));
            link.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------
     Scroll reveal — classes are added here, never present by default,
     so content stays fully visible if JS doesn't run.
     ------------------------------------------------------------------ */
  function initScrollReveal() {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

    const groups = [
      { selector: ".section-header", stagger: 0 },
      { selector: ".knowledge-grid .k-card", stagger: 70, useIndexVar: true },
      { selector: ".pillar", stagger: 110 },
      { selector: ".stat", stagger: 90 },
      { selector: ".pq", stagger: 70 },
    ];

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    groups.forEach(({ selector, stagger, useIndexVar }) => {
      document.querySelectorAll(selector).forEach((el, i) => {
        el.classList.add("reveal");
        if (stagger) {
          const index = useIndexVar
            ? parseInt(getComputedStyle(el).getPropertyValue("--i")) || i
            : i;
          el.style.transitionDelay = `${index * stagger}ms`;
        }
        observer.observe(el);
      });
    });
  }

  /* ------------------------------------------------------------------
     CTA form — client-side only (no backend endpoint on this page),
     validates, shows a submitting state, then a confirmation panel.
     ------------------------------------------------------------------ */
  function initCtaForm() {
    const form = document.getElementById("ctaForm");
    const submitBtn = document.getElementById("cta-submit");
    if (!form || !submitBtn) return;

    const nameInput = document.getElementById("f-name");
    const emailInput = document.getElementById("f-email");
    const firmInput = document.getElementById("f-firm");
    const ctaBlock = form.closest(".cta-block");
    const disclaimer = ctaBlock ? ctaBlock.querySelector(".cta-disclaimer") : null;
    const submitLabel = submitBtn.innerHTML;

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      if (typeof form.reportValidity === "function" && !form.reportValidity()) {
        return;
      }

      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.7";
      submitBtn.textContent = "Sending\u2026";

      // No backend is wired to this static page — this simulates the
      // round trip so the flow feels complete until one is connected.
      window.setTimeout(() => {
        showSuccess({
          name: nameInput ? nameInput.value.trim() : "",
          firm: firmInput ? firmInput.value.trim() : "",
        });
      }, 550);
    });

    function showSuccess({ firm }) {
      form.style.display = "none";
      if (disclaimer) disclaimer.style.display = "none";

      let success = ctaBlock.querySelector(".cta-success");
      if (!success) {
        success = document.createElement("div");
        success.className = "cta-success";
        success.innerHTML = `
          <div class="cta-success-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 9.5l3 3 7-7.5" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="cta-success-title">Request received</div>
          <p class="cta-success-body"></p>
        `;
        ctaBlock.appendChild(success);
      }

      const body = success.querySelector(".cta-success-body");
      body.textContent = firm
        ? `We'll be in touch about ${firm} within 48 hours.`
        : "We'll be in touch within 48 hours.";

      success.classList.add("is-visible");
      submitBtn.innerHTML = submitLabel;
      submitBtn.disabled = false;
      submitBtn.style.opacity = "";
    }
  }
});