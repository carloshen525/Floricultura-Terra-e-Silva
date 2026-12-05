/* ==========================================================================
   Terra e Silva — interações
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header ao rolar ---------- */
  var header = document.querySelector(".site-header");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    if (header) header.classList.toggle("is-menu-open", open);
    document.body.classList.toggle("no-scroll", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 900) setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
      }
    });
  }

  /* ---------- Animações de entrada ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  revealItems.forEach(function (el) {
    var siblings = Array.prototype.filter.call(
      el.parentElement ? el.parentElement.children : [],
      function (child) {
        return child.classList && child.classList.contains("reveal");
      }
    );
    var index = siblings.indexOf(el);
    if (index > 0) {
      el.style.setProperty("--delay", Math.min(index, 3) * 80 + "ms");
    }
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Carrossel de ambientes ---------- */
  var track = document.querySelector(".env-track");
  var prevBtn = document.querySelector("[data-env-prev]");
  var nextBtn = document.querySelector("[data-env-next]");

  function scrollTrack(direction) {
    if (!track) return;
    var card = track.querySelector(".env-card");
    var step = card ? card.getBoundingClientRect().width + 18 : 300;
    track.scrollBy({ left: direction * step, behavior: reduceMotion ? "auto" : "smooth" });
  }

  if (prevBtn) prevBtn.addEventListener("click", function () { scrollTrack(-1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { scrollTrack(1); });

  /* ---------- Galeria / lightbox ---------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll("[data-full]"));
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = lightbox ? lightbox.querySelector("[data-lb-img]") : null;
  var lightboxCaption = lightbox ? lightbox.querySelector("[data-lb-caption]") : null;
  var closeBtn = lightbox ? lightbox.querySelector("[data-lb-close]") : null;
  var lbPrev = lightbox ? lightbox.querySelector("[data-lb-prev]") : null;
  var lbNext = lightbox ? lightbox.querySelector("[data-lb-next]") : null;
  var currentIndex = 0;
  var lastFocused = null;

  function renderSlide(index) {
    if (!galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    var img = item.querySelector("img");
    if (lightboxImg) {
      lightboxImg.src = item.getAttribute("data-full");
      lightboxImg.alt = img ? img.alt : "";
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = item.getAttribute("data-caption") || "";
    }
  }

  function openLightbox(index) {
    if (!lightbox || !lightboxImg) return;
    lastFocused = document.activeElement;
    renderSlide(index);
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
    document.body.classList.add("no-scroll");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (typeof lightbox.close === "function") {
      lightbox.close();
    } else {
      lightbox.removeAttribute("open");
      document.body.classList.remove("no-scroll");
    }
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener("click", function () {
      openLightbox(index);
    });
  });

  if (lightbox) {
    lightbox.addEventListener("close", function () {
      document.body.classList.remove("no-scroll");
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(currentIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(currentIndex - 1);
      }
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", function () { renderSlide(currentIndex - 1); });
  if (lbNext) lbNext.addEventListener("click", function () { renderSlide(currentIndex + 1); });

  /* ---------- Status aberto / fechado ---------- */
  function updateOpenStatus() {
    var status = document.querySelector("[data-open-status]");
    var label = status ? status.querySelector("[data-open-text]") : null;
    if (!status || !label) return;

    var schedule = {
      1: [480, 1140],
      2: [480, 1140],
      3: [480, 1140],
      4: [480, 1140],
      5: [480, 1140],
      6: [480, 1080]
    };
    var dayNames = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    var dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var now = new Date();
    var parts = [];

    try {
      parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(now);
    } catch (error) {
      parts = [];
    }

    function get(type) {
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === type) return parts[i].value;
      }
      return "";
    }

    var day = dayMap[get("weekday")];
    var hour = parseInt(get("hour"), 10);
    var minute = parseInt(get("minute"), 10);

    if (typeof day !== "number" || isNaN(hour) || isNaN(minute)) {
      day = now.getDay();
      hour = now.getHours();
      minute = now.getMinutes();
    }

    hour = hour % 24;
    var minutesNow = hour * 60 + minute;
    var today = schedule[day];

    if (today && minutesNow >= today[0] && minutesNow < today[1]) {
      status.classList.remove("is-closed");
      label.textContent = "Aberto agora · até " + String(Math.floor(today[1] / 60)).padStart(2, "0") + "h";
      return;
    }

    status.classList.add("is-closed");

    for (var i = 0; i < 8; i++) {
      var nextDay = (day + i) % 7;
      var range = schedule[nextDay];
      if (!range) continue;
      if (i === 0 && minutesNow >= range[0]) continue;
      var when = i === 0 ? "hoje" : i === 1 ? "amanhã" : dayNames[nextDay];
      label.textContent = "Fechado agora · abre " + when + " às 08h";
      return;
    }

    label.textContent = "Fechado no momento";
  }

  updateOpenStatus();

  /* ---------- Ano no rodapé ---------- */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
