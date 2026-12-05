import { animate, hover, press } from "https://cdn.jsdelivr.net/npm/motion@latest/+esm";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================================
   1. Sticky Header State
   ========================================================================== */
const header = document.getElementById("site-header");
const updateHeaderScroll = () => {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 16);
};
window.addEventListener("scroll", updateHeaderScroll, { passive: true });
updateHeaderScroll();

/* ==========================================================================
   2. Mobile Navigation Drawer (Motion)
   ========================================================================== */
const menuToggle = document.getElementById("mobile-menu-toggle");
const mobileNav = document.getElementById("mobile-nav");

async function setMobileMenu(open) {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");

  if (open) {
    mobileNav.hidden = false;
    if (!prefersReducedMotion) {
      await animate(
        mobileNav,
        { opacity: [0, 1], height: ["0px", `${mobileNav.scrollHeight}px`] },
        { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
      );
      mobileNav.style.height = "auto";
    }
  } else {
    if (!prefersReducedMotion) {
      await animate(
        mobileNav,
        { opacity: [1, 0], height: [`${mobileNav.scrollHeight}px`, "0px"] },
        { duration: 0.22, ease: [0.4, 0, 0.2, 1] }
      );
    }
    mobileNav.hidden = true;
    mobileNav.style.height = "";
    mobileNav.style.opacity = "";
  }
}

if (menuToggle && mobileNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMobileMenu(!isOpen);
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMobileMenu(false));
  });
}

/* ==========================================================================
   3. Motion Micro-Interactions (Hover & Press Springs)
   ========================================================================== */
if (!prefersReducedMotion) {
  hover(".motion-btn", (element) => {
    animate(element, { scale: 1.03, y: -1 }, { type: "spring", stiffness: 380, damping: 22 });
    return () => {
      animate(element, { scale: 1, y: 0 }, { type: "spring", stiffness: 340, damping: 24 });
    };
  });

  press(".motion-btn", (element) => {
    animate(element, { scale: 0.97 }, { type: "spring", stiffness: 500, damping: 28 });
    return () => {
      animate(element, { scale: 1 }, { type: "spring", stiffness: 380, damping: 22 });
    };
  });

  hover(".motion-card", (element) => {
    animate(element, { y: -6 }, { type: "spring", stiffness: 320, damping: 24 });
    return () => {
      animate(element, { y: 0 }, { type: "spring", stiffness: 300, damping: 26 });
    };
  });
}

/* ==========================================================================
   4. GSAP Scroll Animations (MengTo GSAP Patterns)
   ========================================================================== */
function initGsapAnimations() {
  if (prefersReducedMotion || typeof window.gsap === "undefined") return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // Hero entrance timeline (sequenced stagger with autoAlpha)
  const heroTl = gsap.timeline({ defaults: { ease: "power2.out", duration: 0.7 } });
  heroTl
    .from(".hero-animate", {
      y: 24,
      autoAlpha: 0,
      stagger: 0.08,
      clearProps: "transform"
    });

  // Section header & block reveals
  gsap.utils.toArray(".gsap-reveal").forEach((el) => {
    gsap.from(el, {
      y: 28,
      autoAlpha: 0,
      duration: 0.75,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: el,
        start: "top 85%",
        once: true
      }
    });
  });

  // Staggered cards per grid container
  [".treatments-grid", ".doctors-grid", ".reviews-grid"].forEach((gridSelector) => {
    const grid = document.querySelector(gridSelector);
    if (!grid) return;
    const cards = grid.querySelectorAll(".gsap-card");
    if (!cards.length) return;

    gsap.from(cards, {
      y: 28,
      autoAlpha: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: grid,
        start: "top 84%",
        once: true
      }
    });
  });

  // Signature Pinned Scroll-Scrub Section (#first-visit)
  const mm = gsap.matchMedia();

  mm.add("(min-width: 1025px)", () => {
    const track = document.getElementById("steps-track");
    const viewport = document.querySelector(".steps-viewport");
    const progressFill = document.getElementById("visit-progress-fill");
    if (!track || !viewport) return;

    const getScrollDistance = () => Math.max(240, track.scrollWidth - viewport.clientWidth);

    const visitTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#first-visit",
        start: "top 78px",
        end: () => `+=${getScrollDistance() + 360}`,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    visitTl.to(track, {
      x: () => -(track.scrollWidth - viewport.clientWidth),
      ease: "none"
    }, 0);

    if (progressFill) {
      visitTl.to(progressFill, {
        scaleX: 1,
        ease: "none"
      }, 0);
    }
  });

  mm.add("(max-width: 1024px)", () => {
    const stepsGrid = document.querySelector(".steps-grid");
    if (!stepsGrid) return;
    gsap.from(".gsap-step", {
      y: 24,
      autoAlpha: 0,
      duration: 0.65,
      stagger: 0.1,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: stepsGrid,
        start: "top 85%",
        once: true
      }
    });
  });

  // Scroll-scrubbed image parallax
  gsap.utils.toArray(".hero-image-frame img, .about-image-frame img, .tech-image-frame img").forEach((img) => {
    gsap.fromTo(
      img,
      { scale: 1.07, y: -14 },
      {
        scale: 1,
        y: 14,
        ease: "none",
        scrollTrigger: {
          trigger: img.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  });

  // Refresh ScrollTrigger measurements once all images and fonts finish loading
  window.addEventListener("load", () => {
    ScrollTrigger.refresh();
  });
}

initGsapAnimations();

/* ==========================================================================
   5. FAQ Accordion (Motion)
   ========================================================================== */
const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {
  const btn = item.querySelector(".faq-question");
  const answer = item.querySelector(".faq-answer");
  if (!btn || !answer) return;

  btn.addEventListener("click", async () => {
    const isExpanded = btn.getAttribute("aria-expanded") === "true";

    // Close other open items
    faqItems.forEach(async (other) => {
      if (other === item) return;
      const otherBtn = other.querySelector(".faq-question");
      const otherAnswer = other.querySelector(".faq-answer");
      if (otherBtn?.getAttribute("aria-expanded") === "true" && otherAnswer) {
        otherBtn.setAttribute("aria-expanded", "false");
        if (!prefersReducedMotion) {
          await animate(
            otherAnswer,
            { opacity: [1, 0], height: [`${otherAnswer.scrollHeight}px`, "0px"] },
            { duration: 0.22, ease: "easeInOut" }
          );
        }
        otherAnswer.hidden = true;
        otherAnswer.style.height = "";
        otherAnswer.style.opacity = "";
      }
    });

    if (!isExpanded) {
      btn.setAttribute("aria-expanded", "true");
      answer.hidden = false;
      if (!prefersReducedMotion) {
        await animate(
          answer,
          { opacity: [0, 1], height: ["0px", `${answer.scrollHeight}px`] },
          { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        );
        answer.style.height = "auto";
      }
    } else {
      btn.setAttribute("aria-expanded", "false");
      if (!prefersReducedMotion) {
        await animate(
          answer,
          { opacity: [1, 0], height: [`${answer.scrollHeight}px`, "0px"] },
          { duration: 0.22, ease: "easeInOut" }
        );
      }
      answer.hidden = true;
      answer.style.height = "";
      answer.style.opacity = "";
    }
  });
});

/* ==========================================================================
   6. Custom Treatment Dropdown, Custom Date Picker & Appointment Form
   ========================================================================== */
const treatmentDropdown = document.getElementById("treatment-dropdown");
const treatmentSelect = document.getElementById("treatment-select");
const treatmentTrigger = document.getElementById("treatment-trigger");
const treatmentValueText = document.getElementById("treatment-value-text");
const treatmentMenu = document.getElementById("treatment-menu");
const treatmentOptions = treatmentMenu ? Array.from(treatmentMenu.querySelectorAll(".custom-select-option")) : [];

function setTreatmentValue(value) {
  if (!treatmentSelect || !treatmentValueText) return;
  treatmentSelect.value = value;
  const matched = treatmentOptions.find((opt) => opt.dataset.value === value);
  treatmentOptions.forEach((opt) => {
    const selected = opt === matched;
    opt.classList.toggle("is-selected", selected);
    opt.setAttribute("aria-selected", String(selected));
  });
  treatmentValueText.textContent = matched ? matched.querySelector("span").textContent : value;
}

async function toggleTreatmentMenu(open) {
  if (!treatmentTrigger || !treatmentMenu) return;
  const isOpen = treatmentTrigger.getAttribute("aria-expanded") === "true";
  if (open === isOpen) return;

  treatmentTrigger.setAttribute("aria-expanded", String(open));
  if (open) {
    // Close date popover if open
    toggleDatePopover(false);
    treatmentMenu.hidden = false;
    if (!prefersReducedMotion) {
      await animate(
        treatmentMenu,
        { opacity: [0, 1], y: [-6, 0], scale: [0.98, 1] },
        { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
      );
    }
  } else {
    if (!prefersReducedMotion) {
      await animate(
        treatmentMenu,
        { opacity: [1, 0], y: [0, -4], scale: [1, 0.98] },
        { duration: 0.14, ease: "easeIn" }
      );
    }
    treatmentMenu.hidden = true;
  }
}

if (treatmentTrigger && treatmentMenu) {
  treatmentTrigger.addEventListener("click", () => {
    const isOpen = treatmentTrigger.getAttribute("aria-expanded") === "true";
    toggleTreatmentMenu(!isOpen);
  });

  treatmentOptions.forEach((option) => {
    option.addEventListener("click", () => {
      setTreatmentValue(option.dataset.value);
      toggleTreatmentMenu(false);
      treatmentTrigger.focus();
    });
  });

  treatmentTrigger.addEventListener("keydown", (e) => {
    const isOpen = treatmentTrigger.getAttribute("aria-expanded") === "true";
    const currentIndex = treatmentOptions.findIndex((opt) => opt.classList.contains("is-selected"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) toggleTreatmentMenu(true);
      const delta = e.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (currentIndex + delta + treatmentOptions.length) % treatmentOptions.length;
      setTreatmentValue(treatmentOptions[nextIndex].dataset.value);
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      toggleTreatmentMenu(false);
    }
  });
}

document.querySelectorAll("[data-treatment]").forEach((link) => {
  link.addEventListener("click", () => {
    const chosen = link.getAttribute("data-treatment");
    if (chosen) setTreatmentValue(chosen);
  });
});

/* Custom Date Picker */
const datePicker = document.getElementById("date-picker");
const dateInput = document.getElementById("preferred-date");
const dateTrigger = document.getElementById("date-trigger");
const dateValueText = document.getElementById("date-value-text");
const datePopover = document.getElementById("date-popover");
const calMonthTitle = document.getElementById("cal-month-title");
const calDaysGrid = document.getElementById("cal-days");
const calPrevBtn = document.getElementById("cal-prev-month");
const calNextBtn = document.getElementById("cal-next-month");
const calTodayBtn = document.getElementById("cal-today-btn");
const calTomorrowBtn = document.getElementById("cal-tomorrow-btn");

const todayDate = new Date();
todayDate.setHours(0, 0, 0, 0);
let selectedDate = new Date(todayDate);
let viewYear = todayDate.getFullYear();
let viewMonth = todayDate.getMonth();

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatReadableDate(d) {
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function setSelectedDate(d) {
  selectedDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (dateInput) dateInput.value = toIsoDate(selectedDate);
  if (dateValueText) dateValueText.textContent = formatReadableDate(selectedDate);
  viewYear = selectedDate.getFullYear();
  viewMonth = selectedDate.getMonth();
  renderCalendar();
}

function renderCalendar() {
  if (!calDaysGrid || !calMonthTitle) return;
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  calMonthTitle.textContent = `${monthNames[viewMonth]} ${viewYear}`;

  if (calPrevBtn) {
    const isCurrentMonth = viewYear === todayDate.getFullYear() && viewMonth === todayDate.getMonth();
    calPrevBtn.disabled = isCurrentMonth;
  }

  calDaysGrid.innerHTML = "";
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  for (let i = 0; i < firstDayOfMonth; i++) {
    const empty = document.createElement("span");
    empty.className = "calendar-day is-empty";
    empty.setAttribute("aria-hidden", "true");
    calDaysGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cellDate = new Date(viewYear, viewMonth, day);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "calendar-day";
    btn.textContent = String(day);
    btn.setAttribute("aria-label", formatReadableDate(cellDate));

    const isPast = cellDate < todayDate;
    const isToday = cellDate.getTime() === todayDate.getTime();
    const isSelected = cellDate.getTime() === selectedDate.getTime();

    if (isPast) btn.disabled = true;
    if (isToday) btn.classList.add("is-today");
    if (isSelected) {
      btn.classList.add("is-selected");
      btn.setAttribute("aria-pressed", "true");
    }

    btn.addEventListener("click", () => {
      setSelectedDate(cellDate);
      toggleDatePopover(false);
      dateTrigger?.focus();
    });

    calDaysGrid.appendChild(btn);
  }
}

async function toggleDatePopover(open) {
  if (!dateTrigger || !datePopover) return;
  const isOpen = dateTrigger.getAttribute("aria-expanded") === "true";
  if (open === isOpen) return;

  dateTrigger.setAttribute("aria-expanded", String(open));
  if (open) {
    toggleTreatmentMenu(false);
    renderCalendar();
    datePopover.hidden = false;
    if (!prefersReducedMotion) {
      await animate(
        datePopover,
        { opacity: [0, 1], y: [-6, 0], scale: [0.98, 1] },
        { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
      );
    }
  } else {
    if (!prefersReducedMotion) {
      await animate(
        datePopover,
        { opacity: [1, 0], y: [0, -4], scale: [1, 0.98] },
        { duration: 0.14, ease: "easeIn" }
      );
    }
    datePopover.hidden = true;
  }
}

if (dateTrigger && datePopover) {
  setSelectedDate(todayDate);

  dateTrigger.addEventListener("click", () => {
    const isOpen = dateTrigger.getAttribute("aria-expanded") === "true";
    toggleDatePopover(!isOpen);
  });

  calPrevBtn?.addEventListener("click", () => {
    if (viewMonth === 0) {
      viewMonth = 11;
      viewYear -= 1;
    } else {
      viewMonth -= 1;
    }
    renderCalendar();
  });

  calNextBtn?.addEventListener("click", () => {
    if (viewMonth === 11) {
      viewMonth = 0;
      viewYear += 1;
    } else {
      viewMonth += 1;
    }
    renderCalendar();
  });

  calTodayBtn?.addEventListener("click", () => {
    setSelectedDate(todayDate);
    toggleDatePopover(false);
  });

  calTomorrowBtn?.addEventListener("click", () => {
    const tomorrow = new Date(todayDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow);
    toggleDatePopover(false);
  });
}

// Close dropdown/calendar on outside click or Escape
document.addEventListener("click", (e) => {
  if (treatmentDropdown && !treatmentDropdown.contains(e.target)) {
    toggleTreatmentMenu(false);
  }
  if (datePicker && !datePicker.contains(e.target)) {
    toggleDatePopover(false);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    toggleTreatmentMenu(false);
    toggleDatePopover(false);
  }
});

const form = document.getElementById("appointment-form");
const formStatus = document.getElementById("form-status");

if (form && formStatus) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const email = form.elements.email.value.trim();
    const treatment = form.elements.treatment.value;
    const date = form.elements.date.value;

    if (!name || !phone || !email || !date) {
      formStatus.className = "form-status error";
      formStatus.textContent = "Please fill in your name, phone number, email address, and preferred date.";
      formStatus.hidden = false;
      return;
    }

    const readableDate = dateValueText ? dateValueText.textContent : date;
    formStatus.className = "form-status success";
    formStatus.textContent = `Thank you, ${name}. Your request for ${treatment} on ${readableDate} has been received. Our coordinator will call you at ${phone} shortly to confirm your time.`;
    formStatus.hidden = false;

    if (!prefersReducedMotion) {
      animate(formStatus, { opacity: [0, 1], y: [8, 0] }, { duration: 0.3, ease: "easeOut" });
    }

    form.reset();
    setTreatmentValue("Routine Checkup & Cleaning");
    setSelectedDate(todayDate);
  });
}

/* ==========================================================================
   7. Current Footer Year
   ========================================================================== */
const yearEl = document.getElementById("current-year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
