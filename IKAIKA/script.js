document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-nav]");
const navLinks = [...document.querySelectorAll("[data-nav] a")];
const heroMedia = document.querySelector(".hero-media");

const setHeaderState = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

const closeMenu = ({ returnFocus = false } = {}) => {
  if (!menuToggle || !navigation) return;
  navigation.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menú");
  document.body.classList.remove("menu-open");
  if (returnFocus) menuToggle.focus();
};

menuToggle?.addEventListener("click", () => {
  const isOpening = menuToggle.getAttribute("aria-expanded") !== "true";
  navigation?.classList.toggle("is-open", isOpening);
  menuToggle.setAttribute("aria-expanded", String(isOpening));
  menuToggle.setAttribute("aria-label", isOpening ? "Cerrar menú" : "Abrir menú");
  document.body.classList.toggle("menu-open", isOpening);

  if (isOpening) {
    navigation?.querySelector("a")?.focus();
  }
});

navLinks.forEach((link) => link.addEventListener("click", () => closeMenu()));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation?.classList.contains("is-open")) {
    closeMenu({ returnFocus: true });
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 940) closeMenu();
});

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

const revealItems = document.querySelectorAll(".reveal");

if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const sectionLinks = new Map(
  navLinks.map((link) => [link.getAttribute("href")?.slice(1), link])
);
const observedSections = [...sectionLinks.keys()]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      navLinks.forEach((link) => link.classList.remove("is-active"));
      sectionLinks.get(visible.target.id)?.classList.add("is-active");
    },
    { rootMargin: "-26% 0px -58%", threshold: [0, 0.15, 0.45] }
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

let parallaxFrame = null;
const updateHeroMotion = () => {
  parallaxFrame = null;
  if (!heroMedia || reducedMotion.matches || window.scrollY > window.innerHeight) return;
  const offset = Math.min(window.scrollY * 0.055, 34);
  heroMedia.style.transform = `scale(1.035) translateY(${offset}px)`;
};

window.addEventListener(
  "scroll",
  () => {
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateHeroMotion);
  },
  { passive: true }
);

reducedMotion.addEventListener?.("change", () => {
  if (reducedMotion.matches && heroMedia) heroMedia.style.transform = "none";
});

const carousel = document.querySelector("[data-carousel]");
const track = document.querySelector("[data-carousel-track]");
const previousButton = document.querySelector("[data-carousel-prev]");
const nextButton = document.querySelector("[data-carousel-next]");
const dotsContainer = document.querySelector("[data-carousel-dots]");
const opinionForm = document.querySelector("[data-opinion-form]");
const opinionName = document.querySelector("[data-opinion-name]");
const opinionText = document.querySelector("[data-opinion-text]");
const opinionStatus = document.querySelector("[data-opinion-status]");
const characterCount = document.querySelector("[data-character-count]");
const opinionWebsite = document.querySelector("[data-opinion-website]");
const opinionConsent = document.querySelector("[data-opinion-consent]");
const opinionSubmit = document.querySelector("[data-opinion-submit]");
const reviewsApiUrl = opinionForm?.dataset.reviewsApi?.trim() || "";

if (carousel && track && dotsContainer) {
  let slides = [...track.querySelectorAll("[data-slide]")];
  let dots = [];
  let currentSlide = 0;
  let rotationTimer = null;
  let userInteracted = false;
  const loadedReviewIds = new Set();

  const showSlide = (index) => {
    currentSlide = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;

    slides.forEach((slide, slideIndex) => {
      slide.setAttribute("aria-hidden", String(slideIndex !== currentSlide));
      slide.setAttribute("aria-label", `${slideIndex + 1} de ${slides.length}`);
    });

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === currentSlide;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  };

  const buildDots = () => {
    dotsContainer.replaceChildren();
    dots = slides.map((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Mostrar testimonio ${index + 1}`);
      dot.addEventListener("click", () => {
        stopRotation();
        showSlide(index);
      });
      dotsContainer.append(dot);
      return dot;
    });
  };

  const stopRotation = () => {
    userInteracted = true;
    window.clearInterval(rotationTimer);
    rotationTimer = null;
  };

  const startRotation = () => {
    if (reducedMotion.matches || userInteracted || rotationTimer) return;
    rotationTimer = window.setInterval(() => showSlide(currentSlide + 1), 9000);
  };

  const setFormStatus = (message, isError = false) => {
    if (!opinionStatus) return;
    opinionStatus.textContent = message;
    opinionStatus.classList.toggle("is-error", isError);
  };

  const addOpinionSlide = (
    personName,
    text,
    { id = "", noteText = "Opinión aprobada por IKAIKA", show = false } = {}
  ) => {
    if (id && loadedReviewIds.has(id)) return;

    const slide = document.createElement("article");
    slide.className = "testimonial-card user-submission";
    slide.dataset.slide = "";
    if (id) slide.dataset.reviewId = id;
    slide.setAttribute("aria-roledescription", "diapositiva");

    const quote = document.createElement("div");
    quote.className = "quote-mark";
    quote.setAttribute("aria-hidden", "true");
    quote.textContent = "“";
    slide.append(quote);

    const message = document.createElement("blockquote");
    message.textContent = text;
    slide.append(message);

    const footer = document.createElement("footer");
    const initials = document.createElement("span");
    initials.className = "testimonial-initials";
    initials.textContent = personName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
    const identity = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = personName;
    const note = document.createElement("small");
    note.textContent = noteText;
    identity.append(name, note);
    footer.append(initials, identity);
    slide.append(footer);

    track.append(slide);
    if (id) loadedReviewIds.add(id);
    slides = [...track.querySelectorAll("[data-slide]")];
    buildDots();
    showSlide(show ? slides.length - 1 : currentSlide);
  };

  const getApprovedReviews = () =>
    new Promise((resolve, reject) => {
      if (!reviewsApiUrl) {
        resolve([]);
        return;
      }

      const callbackName = `ikaikaReviews${Date.now()}${Math.floor(Math.random() * 10000)}`;
      const request = document.createElement("script");
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error("Tiempo de espera agotado"));
      }, 12000);

      const cleanup = () => {
        window.clearTimeout(timeout);
        request.remove();
        delete window[callbackName];
      };

      window[callbackName] = (payload) => {
        cleanup();
        resolve(Array.isArray(payload?.reviews) ? payload.reviews : []);
      };

      request.onerror = () => {
        cleanup();
        reject(new Error("No se pudieron cargar las opiniones"));
      };

      const separator = reviewsApiUrl.includes("?") ? "&" : "?";
      request.src = `${reviewsApiUrl}${separator}callback=${encodeURIComponent(callbackName)}&_=${Date.now()}`;
      document.head.append(request);
    });

  const loadApprovedReviews = async () => {
    try {
      const reviews = await getApprovedReviews();
      reviews.forEach((review) => {
        const personName = String(review?.name || "").trim().slice(0, 80);
        const text = String(review?.opinion || "").trim().slice(0, 400);
        const id = String(review?.id || "").trim();
        if (personName && text) addOpinionSlide(personName, text, { id });
      });
    } catch (error) {
      console.warn(error);
    }
  };

  previousButton?.addEventListener("click", () => {
    stopRotation();
    showSlide(currentSlide - 1);
  });

  nextButton?.addEventListener("click", () => {
    stopRotation();
    showSlide(currentSlide + 1);
  });

  carousel.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    stopRotation();
    showSlide(currentSlide + (event.key === "ArrowRight" ? 1 : -1));
  });

  carousel.addEventListener("pointerdown", stopRotation, { once: true });
  carousel.addEventListener("focusin", stopRotation, { once: true });
  reducedMotion.addEventListener?.("change", () => {
    if (reducedMotion.matches) stopRotation();
  });

  opinionText?.addEventListener("input", () => {
    if (characterCount) characterCount.textContent = opinionText.value.length;
    setFormStatus("");
  });

  opinionName?.addEventListener("input", () => setFormStatus(""));
  opinionConsent?.addEventListener("change", () => setFormStatus(""));

  opinionForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const personName = opinionName?.value.trim() || "";
    const text = opinionText?.value.trim() || "";

    if (!personName) {
      setFormStatus("Escribe el nombre de la persona para continuar.", true);
      opinionName?.focus();
      return;
    }

    if (!text) {
      setFormStatus("Escribe una opinión para continuar.", true);
      opinionText?.focus();
      return;
    }

    if (text.length < 10) {
      setFormStatus("Escribe al menos 10 caracteres sobre tu experiencia.", true);
      opinionText?.focus();
      return;
    }

    if (!opinionConsent?.checked) {
      setFormStatus("Necesitamos tu autorización para publicar el nombre y la opinión.", true);
      opinionConsent?.focus();
      return;
    }

    if (!reviewsApiUrl) {
      setFormStatus("El envío de opiniones está temporalmente en configuración.", true);
      return;
    }

    opinionSubmit?.setAttribute("disabled", "");
    opinionForm.setAttribute("aria-busy", "true");
    setFormStatus("Enviando tu opinión…");

    try {
      await fetch(reviewsApiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: personName,
          opinion: text,
          website: opinionWebsite?.value || "",
          consent: true,
        }),
      });

      opinionForm.reset();
      if (characterCount) characterCount.textContent = "0";
      setFormStatus("¡Gracias! Tu opinión fue enviada y aparecerá cuando IKAIKA la apruebe.");
    } catch (error) {
      console.warn(error);
      setFormStatus("No pudimos enviar tu opinión. Inténtalo nuevamente en unos minutos.", true);
    } finally {
      opinionSubmit?.removeAttribute("disabled");
      opinionForm.removeAttribute("aria-busy");
    }
  });

  buildDots();
  showSlide(0);
  startRotation();
  loadApprovedReviews();
}

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();
