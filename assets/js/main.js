/* =========================================================
   VELCOMX — Interactions & scroll animations
   ========================================================= */
(function () {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof gsap !== "undefined";
  const hasST = hasGSAP && typeof ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------------- Preloader ---------------- */
  function runPreloader(done) {
    const pre = $("#preloader");
    const fill = $("#preloaderFill");
    const pct = $("#preloaderPct");
    if (!pre) return done();
    let p = 0;
    // Keep the brand flash brief so it never delays first paint.
    const tick = setInterval(() => {
      p += Math.random() * 28 + 16;
      if (p >= 100) {
        p = 100;
        clearInterval(tick);
        setTimeout(() => {
          pre.classList.add("done");
          done();
        }, 200);
      }
      if (fill) fill.style.width = p + "%";
      if (pct) pct.textContent = Math.floor(p) + "%";
    }, 80);
  }

  /* ---------------- Hero intro ---------------- */
  function heroIntro() {
    const lines = $$(".hero__title .line > span");
    if (hasGSAP && !reduced) {
      gsap.to(lines, {
        y: 0,
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.12,
        delay: 0.1,
      });
      gsap.to(".hero__badge, .hero__sub, .hero__actions, .hero__meta", {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        delay: 0.5,
      });
    } else {
      lines.forEach((l) => (l.style.transform = "none"));
      $$(".hero__badge,.hero__sub,.hero__actions,.hero__meta").forEach((el) => {
        el.style.opacity = 1;
        el.style.transform = "none";
      });
    }
  }
  // Hero elements start hidden (set inline so they animate in)
  $$(".hero__badge,.hero__sub,.hero__actions,.hero__meta").forEach((el) => {
    if (!reduced) {
      el.style.opacity = 0;
      el.style.transform = "translateY(24px)";
    }
  });

  /* ---------------- Reveal on scroll ---------------- */
  function initReveals() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduced) {
      items.forEach((i) => i.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    items.forEach((i) => io.observe(i));

    // Stagger cards inside grids
    $$(".services__grid, .why__cards, .work__grid, .testi__grid, .stats__grid").forEach((grid) => {
      $$(".reveal", grid).forEach((card, i) => {
        card.style.transitionDelay = (reduced ? 0 : i * 0.07) + "s";
      });
    });
  }

  /* ---------------- Counters ---------------- */
  function initCounters() {
    const nums = $$(".stat__num");
    const run = (el) => {
      const target = parseFloat(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || "";
      const dur = 1800;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.floor(eased * target) + suffix;
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) {
      nums.forEach(run);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            run(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    nums.forEach((n) => io.observe(n));
  }

  /* ---------------- Navbar scroll state ---------------- */
  function initNav() {
    const navbar = $("#navbar");
    const onScroll = () => {
      navbar.classList.toggle("scrolled", window.scrollY > 40);
      const sp = $("#scrollProgress");
      if (sp) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        sp.style.width = (window.scrollY / h) * 100 + "%";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile menu
    const toggle = $("#navToggle");
    const nav = $("#nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        nav.classList.toggle("open");
        toggle.classList.toggle("active");
      });
      $$(".nav__link", nav).forEach((l) =>
        l.addEventListener("click", () => {
          nav.classList.remove("open");
          toggle.classList.remove("active");
        })
      );
    }
  }

  /* ---------------- Custom cursor ---------------- */
  function initCursor() {
    if (window.matchMedia("(hover:none)").matches || window.innerWidth < 860) return;
    const cursor = $("#cursor");
    const dot = $("#cursorDot");
    if (!cursor || !dot) return;
    let mx = 0, my = 0, cx = 0, cy = 0;
    window.addEventListener(
      "mousemove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
      },
      { passive: true }
    );
    const loop = () => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest("[data-cursor='hover']")) cursor.classList.add("is-hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest("[data-cursor='hover']")) cursor.classList.remove("is-hover");
    });
  }

  /* ---------------- Magnetic buttons ---------------- */
  function initMagnetic() {
    if (reduced || window.innerWidth < 860) return;
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate(0,0)";
      });
    });
  }

  /* ---------------- 3D tilt cards ---------------- */
  function initTilt() {
    if (reduced || window.matchMedia("(hover:none)").matches || window.innerWidth < 860) return;
    $$(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(900px) rotateY(0) rotateX(0) translateY(0)";
      });
    });
  }

  /* ---------------- GSAP scroll niceties ---------------- */
  function initScrollFX() {
    if (!hasST || reduced) return;
    // Note: section titles and cards are revealed by the IntersectionObserver
    // (`.reveal`) system — we deliberately do NOT add gsap.from() on those same
    // elements, since their CSS start state (opacity:0) would make from() a no-op.

    // Process line fill
    const pline = $("#processProgress");
    if (pline) {
      gsap.to(pline, {
        width: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: ".process__timeline",
          start: "top 70%",
          end: "bottom 60%",
          scrub: true,
        },
      });
    }

    // Marquee speed reacts to scroll velocity
    const track = $(".marquee__track");
    if (track) {
      ScrollTrigger.create({
        trigger: ".marquee-wrap",
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = 1 + Math.min(Math.abs(self.getVelocity()) / 1200, 4);
          track.style.animationDuration = 28 / v + "s";
        },
      });
    }
  }

  /* ---------------- Smooth anchor scroll ---------------- */
  function initAnchors() {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        const target = $(id);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      });
    });
  }

  /* ---------------- Contact form (demo) ---------------- */
  function initForm() {
    const form = $("#contactForm");
    if (!form) return;
    const note = $("#formNote");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#name").value.trim();
      const email = $("#email").value.trim();
      const msg = $("#message").value.trim();
      const valid = name && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && msg;
      if (!valid) {
        note.textContent = "Please fill in your name, a valid email and a message.";
        note.className = "contact__note err";
        return;
      }
      const btn = $("button[type='submit']", form);
      const original = btn.innerHTML;
      btn.innerHTML = "Sending…";
      btn.disabled = true;
      setTimeout(() => {
        note.textContent = "Thanks, " + name.split(" ")[0] + "! We'll be in touch within one business day.";
        note.className = "contact__note ok";
        form.reset();
        btn.innerHTML = original;
        btn.disabled = false;
      }, 1200);
    });
  }

  /* ---------------- Year ---------------- */
  function initYear() {
    const y = $("#year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    initReveals();
    initCounters();
    initNav();
    initCursor();
    initMagnetic();
    initTilt();
    initScrollFX();
    initAnchors();
    initForm();
    initYear();
  }

  window.addEventListener("DOMContentLoaded", () => {
    runPreloader(() => {
      heroIntro();
    });
    boot();
  });
})();
