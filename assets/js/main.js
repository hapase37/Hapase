(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* Header scroll state */
  const header = $(".site-header");
  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const burger = $("#menu-toggle");
  const menu = $("#mobile-menu");
  if (burger && menu) {
    const setMenu = (open) => {
      burger.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
      menu.inert = !open;
      document.body.classList.toggle("no-scroll", open);
      if (open) {
        const first = $("a, button", menu);
        if (first) window.setTimeout(() => first.focus(), 60);
      } else {
        burger.focus({ preventScroll: true });
      }
    };
    burger.addEventListener("click", () => {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });
    $$("a", menu).forEach((link) => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false);
    });
  }

  /* Reveal on scroll */
  const revealEls = $$(".reveal");
  if (revealEls.length) {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealEls.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* Copy email */
  $$("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.copyEmail || "pavel.khazov.94@mail.ru";
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = "Email скопирован";
      } catch {
        btn.textContent = email;
      }
      window.setTimeout(() => { btn.textContent = original; }, 2500);
    });
  });
  /* Cookie banner */
  const cookieBanner = $("#cookieBanner");
  if (cookieBanner) {
    let choice = null;
    try { choice = localStorage.getItem("cookieChoice"); } catch {}
    if (!choice) {
      window.setTimeout(() => cookieBanner.classList.add("show"), 900);
    }
    const closeCookie = (value) => {
      cookieBanner.classList.remove("show");
      try { localStorage.setItem("cookieChoice", value); } catch {}
    };
    $$("[data-cookie-accept]", cookieBanner).forEach((b) => b.addEventListener("click", () => closeCookie("accept")));
    $$("[data-cookie-decline]", cookieBanner).forEach((b) => b.addEventListener("click", () => closeCookie("decline")));
  }
})();
