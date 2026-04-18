const sections = document.querySelectorAll("section");
const links = document.querySelectorAll("nav a");
const span = document.querySelector("nav span");
const header = document.querySelector(".top-header");
const scrollRail = document.querySelector(".scroll-rail");
const scrollThumb = document.querySelector(".scroll-rail__thumb");
let isDraggingThumb = false;
let thumbGrabOffset = 0;

function syncHeaderElevation() {
  if (!header) {
    return;
  }

  header.classList.toggle("header-elevated", window.scrollY > 20);
}

function initSectionReveal() {
  const revealTargets = Array.from(sections).filter((section) => section.id !== "home");
  if (!revealTargets.length) {
    return;
  }

  revealTargets.forEach((section) => section.classList.add("section-reveal"));

  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach((section) => section.classList.add("section-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("section-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      threshold: 0.12,
      rootMargin: "0px 0px -8% 0px"
    }
  );

  revealTargets.forEach((section) => observer.observe(section));
}

/* ── 3D Tilt + Magnetic Icon on Project Cards ─────── */
function initProjectTilt() {
  const tiles = document.querySelectorAll(".project-tile");

  tiles.forEach((tile) => {
    const icon = tile.querySelector(".tile-icon");

    tile.addEventListener("mousemove", (e) => {
      const rect = tile.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);  // -1 to 1
      const dy   = (e.clientY - cy) / (rect.height / 2);  // -1 to 1

      const rotX =  dy * -10;   // tilt up/down  (max 10°)
      const rotY =  dx *  12;   // tilt left/right (max 12°)

      tile.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-10px) scale(1.012)`;

      // Magnetic icon follow (subtle, no tilt)
      if (icon) {
        icon.style.transform = `translate(${dx * 4}px, ${dy * 3}px) scale(1.1)`;
      }
    });

    tile.addEventListener("mouseleave", () => {
      tile.style.transform  = "";
      if (icon) icon.style.transform = "";
    });
  });
}


function moveIndicator(element) {
  span.style.width = element.offsetWidth + "px";
  span.style.left  = element.offsetLeft  + "px";
}



function syncScrollRailBounds() {
  if (!scrollRail) {
    return;
  }

  const headerHeight = header ? header.offsetHeight : 0;
  const offset = Math.max(headerHeight + 16, 120);
  document.documentElement.style.setProperty("--scroll-rail-top", `${offset}px`);
}

function updateScrollRail() {
  if (!scrollThumb) {
    return;
  }

  const track = scrollThumb.parentElement;
  if (!track) {
    return;
  }

  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? Math.min(Math.max(scrollTop / scrollableHeight, 0), 1) : 0;

  const trackHeight = track.clientHeight;
  const thumbHeight = scrollThumb.offsetHeight;
  const travel = Math.max(trackHeight - thumbHeight, 0);

  scrollThumb.style.transform = `translateY(${travel * progress}px)`;
}

function scrollPageFromThumb(clientY) {
  if (!scrollThumb) {
    return;
  }

  const track = scrollThumb.parentElement;
  if (!track) {
    return;
  }

  const trackRect = track.getBoundingClientRect();
  const thumbHeight = scrollThumb.offsetHeight;
  const travel = Math.max(trackRect.height - thumbHeight, 0);
  const localY = clientY - trackRect.top - thumbGrabOffset;
  const clampedY = Math.min(Math.max(localY, 0), travel);
  const progress = travel > 0 ? clampedY / travel : 0;

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({ top: progress * scrollableHeight, behavior: "auto" });
}

if (scrollThumb) {
  scrollThumb.addEventListener("pointerdown", (event) => {
    isDraggingThumb = true;
    const thumbRect = scrollThumb.getBoundingClientRect();
    thumbGrabOffset = Math.min(Math.max(event.clientY - thumbRect.top, 0), thumbRect.height);

    scrollThumb.classList.add("is-dragging");
    document.body.style.userSelect = "none";
    scrollThumb.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  scrollThumb.addEventListener("pointermove", (event) => {
    if (!isDraggingThumb) {
      return;
    }

    scrollPageFromThumb(event.clientY);
  });

  scrollThumb.addEventListener("pointerup", () => {
    isDraggingThumb = false;
    scrollThumb.classList.remove("is-dragging");
    document.body.style.userSelect = "";
  });

  scrollThumb.addEventListener("pointercancel", () => {
    isDraggingThumb = false;
    scrollThumb.classList.remove("is-dragging");
    document.body.style.userSelect = "";
  });
}

// default
syncScrollRailBounds();
syncHeaderElevation();
initSectionReveal();
initProjectTilt();
moveIndicator(links[0]);
links[0].classList.add("active");
updateScrollRail();

// scroll
let _currentSection = "";

window.addEventListener("scroll", () => {
  syncHeaderElevation();
  updateScrollRail();

  let detected = "";
  sections.forEach(section => {
    const top = section.getBoundingClientRect().top;
    if (top <= 150 && top >= -300) {
      detected = section.getAttribute("id");
    }
  });

  // Only slide the indicator when crossing into a new section — no flicker, no delay
  if (detected && detected !== _currentSection) {
    _currentSection = detected;
    links.forEach(link => {
      if (link.getAttribute("href") === "#" + detected) {
        links.forEach(l => l.classList.remove("active"));
        link.classList.add("active");
        moveIndicator(link);
      }
    });
  }
});

window.addEventListener("resize", () => {
  syncScrollRailBounds();
  updateScrollRail();
});
const nameText = "SIVARANJANI T";
let index = 0;

function typeName() {
  if (index < nameText.length) {
    document.getElementById("nameTyping").textContent += nameText.charAt(index);
    index++;
    setTimeout(typeName, 150); // typing speed - slower effect
  }
}

typeName();

const contactCards = document.querySelectorAll(".contact-card");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

contactCards.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty("--x", `${x}px`);
    card.style.setProperty("--y", `${y}px`);

    const rotateX = ((y / rect.height) - 0.5) * -8;
    const rotateY = ((x / rect.width) - 0.5) * 8;
    card.style.transform = `translateY(-8px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = document.getElementById("sendQueryBtn");

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.innerHTML = "Sending... <i class=\"fas fa-spinner fa-spin\"></i>";
  }

  if (formStatus) {
    formStatus.className = "form-status";
    formStatus.textContent = "";
  }

  try {
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData.entries());

    const response = await fetch(contactForm.action, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok && result.success === "true") {
      if (formStatus) {
        formStatus.className = "form-status success";
        formStatus.textContent = "✓ Message sent!";
        setTimeout(() => {
          formStatus.className = "form-status";
          formStatus.textContent = "";
        }, 5000);
      }
      contactForm.reset();
    } else {
      throw new Error(result.message || "Delivery failed.");
    }
  } catch (error) {
    if (formStatus) {
      formStatus.className = "form-status error";
      formStatus.textContent = "✕ Failed to send. Please try again.";
      setTimeout(() => {
        formStatus.className = "form-status";
        formStatus.textContent = "";
      }, 5000);
    }
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = "Send To Inbox <i class=\"fas fa-paper-plane\"></i>";
    }
  }
});