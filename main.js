const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

// Inicialización defensiva: la página mantiene contenido visible si falla un CDN.
window.addEventListener("load", () => {
  if (!window.gsap || reduceMotion.matches) return;

  gsap.registerPlugin(ScrollTrigger);

  // El ticker GSAP y Lenis comparten reloj para evitar saltos durante el scroll.
  const lenis = window.Lenis
    ? new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
      })
    : null;
  window.pageLenis = lenis;

  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // La cabecera entra levemente al inicio, de forma similar al tema original.
  gsap.from(".site-header", {
    y: -30,
    opacity: 0,
    duration: 0.8,
    ease: "power3.out",
    delay: 0.15,
  });

  // El hero abre cuatro capas desde una ventana central con easing expo.
  const heroLayers = gsap.utils.toArray(".hero__ghost, .hero__photo");
  gsap.fromTo(
    heroLayers,
    {
      clipPath: "polygon(25% 25%, 75% 25%, 75% 75%, 25% 75%)",
      scale: 0.35,
      y: 50,
    },
    {
      clipPath: "polygon(.3% 0, 100% 1.2%, 99.7% 100%, 0 98.8%)",
      scale: (index) => 0.84 + index * 0.055,
      y: 0,
      stagger: 0.13,
      duration: 1.65,
      ease: "expo.out",
      onComplete: () => {
        gsap.set(heroLayers, { clearProps: "scale" });
      },
    },
  );
  gsap.from(".hero__back-title", {
    gap: 0,
    opacity: 0,
    duration: 2.2,
    delay: 0.3,
    ease: "power3.out",
  });
  gsap.from(".hero__marquees", {
    y: 120,
    duration: 1,
    delay: 1.55,
    ease: "power3.out",
  });

  // SplitText del tema se reproduce con spans; conserva texto accesible y evita dependencias extra.
  document.querySelectorAll('[data-reveal="title"]').forEach((element) => {
    const original = element.textContent;
    const words = original.trim().split(/(\s+)/);
    element.setAttribute("aria-label", original.trim());
    element.replaceChildren(
      ...words.flatMap((word) => {
        if (/^\s+$/.test(word)) return [document.createTextNode(" ")];
        const wordNode = document.createElement("span");
        wordNode.className = "split-word";
        for (const letter of word) {
          const letterNode = document.createElement("span");
          letterNode.className = "split-char";
          letterNode.setAttribute("aria-hidden", "true");
          letterNode.textContent = letter;
          wordNode.append(letterNode);
        }
        return [wordNode];
      }),
    );
    gsap.set(element.querySelectorAll(".split-char"), { scaleY: 0, transformOrigin: "50% 100%" });
    gsap.to(element.querySelectorAll(".split-char"), {
      scaleY: 1,
      stagger: 0.012,
      duration: 0.75,
      ease: "power3.out",
      scrollTrigger: {
        trigger: element,
        start: "top 88%",
        once: true,
      },
      clearProps: "transform,transformOrigin",
    });
  });

  document.querySelectorAll('[data-reveal="circle"]').forEach((circle) => {
    gsap.from(circle, {
      scale: 0.25,
      opacity: 0,
      duration: 1,
      ease: "back.out(1.2)",
      scrollTrigger: { trigger: circle, start: "top 85%", once: true },
    });
  });

  document.querySelectorAll('[data-reveal="card"]').forEach((card, index) => {
    gsap.from(card, {
      y: 380,
      scale: 1.28,
      autoAlpha: 0,
      duration: 1.15,
      delay: (index % 3) * 0.1,
      ease: "power3.out",
      scrollTrigger: { trigger: card, start: "top 92%", once: true },
      clearProps: "all",
    });
  });

  document.querySelectorAll('[data-reveal="photo"]').forEach((photo) => {
    gsap.from(photo, {
      clipPath: "polygon(25% 25%, 75% 25%, 75% 75%, 25% 75%)",
      scale: 0,
      duration: 1.4,
      ease: "expo.out",
      scrollTrigger: { trigger: photo, start: "top 88%", once: true },
      clearProps: "clipPath",
    });
  });

  // El parallax se limita al 8–16 % para no desalinear los recortes.
  const parallaxItems = gsap.utils.toArray("[data-parallax]").filter(
    (element) => !element.closest(".hero__photo"),
  );
  parallaxItems.forEach((element) => {
    const amount = Number(element.dataset.parallax) || 0.1;
    gsap.to(element, {
      y: (_, target) => (window.innerHeight * amount) / 2,
      ease: "none",
      scrollTrigger: {
        trigger: element.parentElement,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  ScrollTrigger.refresh();
});

// Efecto de aparición letra a letra para citas breves.
function typewriter(element) {
  if (reduceMotion.matches) return;
  if (!window.gsap || element.dataset.typed) return;
  element.dataset.typed = "true";
  const text = element.textContent.trim();
  element.textContent = "";
  const chars = [...text].map((character) => {
    const span = document.createElement("span");
    span.textContent = character;
    span.style.opacity = "0";
    element.append(span);
    return span;
  });
  gsap.to(chars, {
    opacity: 1,
    stagger: 0.025,
    duration: 0.05,
    ease: "sine.out",
    scrollTrigger: { trigger: element, start: "top 88%", once: true },
  });
}
window.addEventListener("load", () => {
  document.querySelectorAll("[data-typewriter]").forEach(typewriter);
});

// Alterna los dos mensajes sin añadir una librería de sliders.
const announcement = document.querySelector(".announcement");
const announcementTrack = document.querySelector(".announcement__track");
let announcementIndex = 0;
const announcementTimer = window.setInterval(() => {
  if (!announcement || reduceMotion.matches) return;
  announcementIndex = (announcementIndex + 1) % 2;
  announcementTrack.style.transform = `translateX(-${announcementIndex * 50}%)`;
  announcementTrack.style.transition = "transform .55s cubic-bezier(.23,1,.32,1)";
}, 5000);
document.querySelector(".announcement__close")?.addEventListener("click", () => {
  window.clearInterval(announcementTimer);
  announcement.remove();
  document.querySelector(".site-header").style.top = "0";
});

// Menú móvil con foco, Escape y bloqueo de scroll accesible.
const menu = document.querySelector(".mobile-menu");
const menuToggle = document.querySelector(".menu-toggle");
let menuTimeline = null;

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menu.setAttribute("aria-hidden", String(!open));
  menu.toggleAttribute("inert", !open);
  menuToggle.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
  window.pageLenis?.[open ? "stop" : "start"]();

  if (!window.gsap || reduceMotion.matches) {
    menu.style.clipPath = open ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)";
    return;
  }

  menuTimeline?.kill();
  menuTimeline = gsap.timeline();
  gsap.to(".menu-toggle__label", { opacity: open ? 0 : 1, duration: 0.18 });
  gsap.to(".menu-toggle__close", {
    opacity: open ? 1 : 0,
    rotation: open ? 0 : -25,
    scale: open ? 1 : 0.4,
    duration: 0.32,
    ease: "power3.out",
  });
  menuTimeline.to(menu, {
    clipPath: open ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
    duration: open ? 0.7 : 0.45,
    ease: "power3.out",
  });
  menuTimeline.fromTo(
    ".mobile-menu__links a",
    { scaleY: 0, transformOrigin: "50% 100%" },
    { scaleY: 1, stagger: 0.045, duration: 0.6, ease: "power3.out", clearProps: "transform" },
    open ? 0.08 : 2,
  );
  if (open) menu.querySelector("a")?.focus({ preventScroll: true });
  else menuToggle.focus({ preventScroll: true });
}
menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
menuToggle?.addEventListener("click", () => {
  if (cartDrawer?.getAttribute("aria-hidden") === "false") setCart(false);
});
menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") setMenu(false);
});

// Drawer de carrito: slide lateral en escritorio y panel contenido en móvil.
const cartButton = document.querySelector(".cart-button");
const cartDrawer = document.querySelector(".cart-drawer");
const cartClose = document.querySelector(".cart-drawer__close");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartShop = document.querySelector(".cart-drawer__shop");
let cartTimeline = null;

function setCart(open) {
  cartDrawer.toggleAttribute("inert", !open);
  cartDrawer.setAttribute("aria-hidden", String(!open));
  cartButton.setAttribute("aria-expanded", String(open));
  window.pageLenis?.[open ? "stop" : "start"]();

  if (!window.gsap || reduceMotion.matches) {
    cartDrawer.style.transform = open ? "none" : "";
    cartBackdrop.style.opacity = open ? "1" : "0";
    cartBackdrop.style.visibility = open ? "visible" : "hidden";
    if (open) cartClose.focus();
    return;
  }

  cartTimeline?.kill();
  cartTimeline = gsap.timeline();
  const mobile = window.matchMedia("(orientation: portrait), (max-width: 960px)").matches;
  cartTimeline.to(cartDrawer, {
    x: mobile ? 0 : open ? 0 : "calc(100% + 30px)",
    y: mobile ? (open ? 0 : -20) : 0,
    scale: mobile && !open ? 0.98 : 1,
    autoAlpha: open ? 1 : 0,
    duration: open ? 0.75 : 0.4,
    ease: open ? "power3.out" : "power3.inOut",
  }, 0);
  cartTimeline.to(cartBackdrop, {
    autoAlpha: open ? 1 : 0,
    duration: 0.25,
  }, 0);
  if (open) cartClose.focus({ preventScroll: true });
  else cartButton.focus({ preventScroll: true });
}
cartButton?.addEventListener("click", () => setCart(cartButton.getAttribute("aria-expanded") !== "true"));
cartClose?.addEventListener("click", () => setCart(false));
cartBackdrop?.addEventListener("click", () => setCart(false));
cartShop?.addEventListener("click", () => setCart(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.getAttribute("aria-hidden") === "false") setCart(false);
});

// Las marquesinas sólo consumen frames mientras están cerca del viewport.
if ("IntersectionObserver" in window) {
  const marqueeObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.target.classList.toggle("is-paused", !entry.isIntersecting)),
    { rootMargin: "100px 0px" },
  );
  document.querySelectorAll(".marquee").forEach((marquee) => marqueeObserver.observe(marquee));
}

// La pastilla negra sigue las dimensiones de cada enlace del menú real.
const navPill = document.querySelector(".nav-pill");
document.querySelectorAll(".desktop-nav a").forEach((link) => {
  const positionPill = () => {
    const rect = link.getBoundingClientRect();
    navPill.style.left = `${rect.left + rect.width / 2}px`;
    navPill.style.top = `${rect.top + rect.height / 2}px`;
    navPill.style.width = `${rect.width}px`;
    navPill.style.opacity = "1";
  };
  link.addEventListener("pointerenter", positionPill);
  link.addEventListener("focus", positionPill);
  link.addEventListener("pointerleave", () => (navPill.style.opacity = "0"));
  link.addEventListener("blur", () => (navPill.style.opacity = "0"));
});

// Collage de colecciones: salida escalonada, similar a los Web Components originales.
document.querySelectorAll(".collection-item").forEach((item) => {
  const pictures = item.querySelectorAll(".collection-collage img");
  if (!pictures.length || !window.matchMedia("(min-width: 961px)").matches) return;
  item.addEventListener("pointerenter", () => {
    if (!window.gsap || reduceMotion.matches) return;
    gsap.to(pictures, {
      opacity: 1,
      scale: 1,
      stagger: 0.08,
      duration: 1.1,
      ease: "expo.out",
      overwrite: true,
    });
  });
  item.addEventListener("pointerleave", () => {
    if (!window.gsap || reduceMotion.matches) return;
    gsap.to(pictures, {
      opacity: 0,
      scale: 0,
      stagger: 0.04,
      duration: 0.35,
      ease: "power2.in",
      overwrite: true,
    });
  });
});

// Cursor rojo + esquinas; se desactiva por completo en táctil y movimiento reducido.
if (finePointer.matches && !reduceMotion.matches && window.gsap) {
  const cursor = document.querySelector(".custom-cursor");
  const dot = document.querySelector(".cursor-dot");
  const corners = gsap.utils.toArray(".cursor-corner");
  let activeCard = null;

  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    cursor.style.opacity = "1";
    gsap.to(dot, {
      x: event.clientX,
      y: event.clientY,
      duration: 0.22,
      ease: "power3.out",
      overwrite: true,
    });
    corners.forEach((corner, index) => {
      const x = event.clientX + (index % 2 ? 34 : -34);
      const y = event.clientY + (index > 1 ? 24 : -24);
      gsap.to(corner, { x, y, duration: 0.3, ease: "power3.out", overwrite: true });
    });
  });

  document.querySelectorAll("[data-cursor-card], .round-cta, .footer__circles a").forEach((card) => {
    card.addEventListener("pointerenter", () => {
      activeCard = card;
      gsap.to(dot, { scale: 0.9, duration: 0.45, ease: "back.out(1.5)" });
      gsap.to(corners, { scale: 1.4, stagger: 0.03, duration: 0.35, ease: "power3.out" });
    });
    card.addEventListener("pointerleave", () => {
      if (activeCard !== card) return;
      activeCard = null;
      gsap.to(dot, { scale: 0.1, duration: 0.3, ease: "power3.out" });
      gsap.to(corners, { scale: 1, duration: 0.3 });
    });
  });
}

// El mark del footer se desplaza ligeramente siguiendo el puntero cercano.
const footerMark = document.querySelector(".footer__mark");
document.querySelector(".footer")?.addEventListener("pointermove", (event) => {
  if (!finePointer.matches || reduceMotion.matches || !window.gsap) return;
  const rect = footerMark.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  if (Math.hypot(dx, dy) < 430) {
    gsap.to(footerMark, {
      xPercent: -50,
      x: gsap.utils.clamp(-38, 38, dx * 0.25),
      y: gsap.utils.clamp(-38, 38, dy * 0.25),
      duration: 0.5,
      ease: "power3.out",
    });
  }
});
