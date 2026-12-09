/**
 * Rajwadi Digital Wedding Invitation (Kankotri) — Interactive Story Engine
 * Reads window.INVITE_CONFIG from config.js
 */
(function () {
  "use strict";

  const CFG = window.INVITE_CONFIG;
  if (!CFG) {
    console.error("INVITE_CONFIG not found. Ensure config.js is loaded first.");
    return;
  }

  // -------------------------------------------------------------------------
  // 1. Parse URL Path Shortcuts (/groom, /bride, /sangeet) & Query Params
  // -------------------------------------------------------------------------
  const params = new URLSearchParams(window.location.search);
  const pathSeg = window.location.pathname.replace(/\/+$/, "").split("/").pop().toLowerCase();

  let rawGroup = (params.get("g") || "").trim().toLowerCase();
  let rawSide = (params.get("side") || params.get("s") || "").trim().toLowerCase();

  if (!rawGroup) {
    if (pathSeg === "groom") {
      rawGroup = "all";
      if (!rawSide) rawSide = "groom";
    } else if (pathSeg === "bride") {
      rawGroup = "all";
      if (!rawSide) rawSide = "bride";
    } else if (CFG.groups[pathSeg]) {
      rawGroup = pathSeg;
    }
  }

  const groupKey = CFG.groups[rawGroup] ? rawGroup : CFG.defaultGroup;
  const groupInfo = CFG.groups[groupKey];
  const rawName = (params.get("name") || params.get("n") || "").trim();
  const guestName = rawName ? rawName.replace(/\s+/g, " ") : "";
  const sideParam = rawSide === "g" ? "groom" : rawSide === "b" ? "bride" : rawSide;

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // -------------------------------------------------------------------------
  // 2. DOM References
  // -------------------------------------------------------------------------
  const coverScreen = document.getElementById("cover-screen");
  const tapOpenBtn = document.getElementById("tap-open-btn");
  const audioToggle = document.getElementById("audio-toggle");
  const bgMusic = document.getElementById("bg-music");
  const scenesContainer = document.getElementById("scenes-container");
  const progressNav = document.getElementById("story-progress");
  const toastEl = document.getElementById("toast");

  // Populate Cover
  document.getElementById("cover-subtitle").textContent = CFG.cover.subtitle;
  document.getElementById("cover-groom").textContent = CFG.couple.groomFirst;
  document.getElementById("cover-bride").textContent = CFG.couple.brideFirst;
  const coverDateEl = document.getElementById("cover-date-city");
  const coverParts = [CFG.couple.weddingDates, CFG.couple.city].filter(Boolean);
  if (coverParts.length) {
    coverDateEl.textContent = coverParts.join(" \u00B7 ");
  } else {
    coverDateEl.classList.add("hidden");
  }
  document.getElementById("tap-open-label").textContent = CFG.cover.tapPrompt;

  const coverGuestPill = document.getElementById("cover-guest-pill");
  if (guestName) {
    coverGuestPill.textContent = `Cordially Invited: ${guestName}`;
    coverGuestPill.classList.remove("hidden");
  }

  // Configure Audio
  if (CFG.music && CFG.music.src) {
    bgMusic.src = CFG.music.src;
    bgMusic.loop = CFG.music.loop !== false;
    bgMusic.volume = typeof CFG.music.volume === "number" ? CFG.music.volume : 0.45;
  }

  // -------------------------------------------------------------------------
  // 3. Helper Utilities (Toast, ICS Calendar, Icons)
  // -------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toIcsDate(isoStr) {
    const d = new Date(isoStr);
    const pad = (n) => String(n).padStart(2, "0");
    return (
      d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) +
      "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) +
      "Z"
    );
  }

  function downloadEventIcs(ev) {
    const uid = `${ev.id}-${Date.now()}@kankotri`;
    const summary = `${CFG.couple.groomFirst} & ${CFG.couple.brideFirst} — ${ev.title}`;
    const desc = `${ev.tagline} ${ev.inviteText || ""}`.trim();
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Digital Kankotri//Wedding Invite//EN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
      `DTSTART:${toIcsDate(ev.calendarStart)}`,
      `DTEND:${toIcsDate(ev.calendarEnd)}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      `LOCATION:${ev.venueName}, ${ev.venueAddress}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.id}-wedding.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Added "${ev.title}" to calendar`);
  }

  const PIN_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
  const CAL_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;

  // -------------------------------------------------------------------------
  // 4. Build Scenes Dynamically
  // -------------------------------------------------------------------------
  const invitedEventIds = groupInfo.events || [];
  const invitedEvents = invitedEventIds
    .map((id) => CFG.events[id])
    .filter(Boolean);

  const sceneSpecs = [];

  // Scene 1: Intro (preloaded — Clean Royal Welcome + Couple Names)
  sceneSpecs.push({
    id: "intro",
    theme: CFG.introScene.theme,
    petalsColor: CFG.introScene.petalsColor,
    preload: true,
    image: CFG.introScene.image,
    extraClass: "intro-scene",
    html: `
      <div class="scene-content editorial-card intro-card">
        <div class="brand-logo brand-logo--scene reveal-item" style="--stagger:0" role="img" aria-label="HP Monogram"></div>
        ${guestName ? `<p class="intro-dear reveal-item" style="--stagger:0">Dear ${escapeHtml(guestName)}</p>` : ""}
        <p class="scene-eyebrow reveal-item" style="--stagger:1">${escapeHtml(CFG.intro.eyebrow || "Welcome")}</p>
        <p class="intro-blessing reveal-item" style="--stagger:2">${escapeHtml(CFG.intro.welcomeLine)}</p>

        <div class="intro-names-row reveal-item" style="--stagger:3">
          <span class="intro-name">${escapeHtml(CFG.couple.groomFirst)}</span>
          <span class="intro-weds-badge">
            <span class="weds-line" aria-hidden="true"></span>
            <span class="weds-text">weds</span>
            <span class="weds-line" aria-hidden="true"></span>
          </span>
          <span class="intro-name">${escapeHtml(CFG.couple.brideFirst)}</span>
        </div>

        <div class="scene-divider reveal-item" style="--stagger:4"></div>

        <div class="scene-meta reveal-item" style="--stagger:5">
          ${CFG.couple.weddingDates ? `<p class="scene-date">${escapeHtml(CFG.couple.weddingDates)}</p>` : ""}
          <p class="scene-venue">${escapeHtml(CFG.couple.city)}</p>
        </div>
      </div>
      <div class="swipe-hint" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
        <span>${escapeHtml(CFG.intro.swipeHint)}</span>
      </div>
    `,
  });

  // Event Scenes (filtered by guest group)
  invitedEvents.forEach((ev) => {
    const hasDualVenues = Array.isArray(ev.venues) && ev.venues.length > 0;
    const venueBlockHtml = hasDualVenues
      ? `
          <div class="dual-venues reveal-item" style="--stagger:7">
            ${ev.venues
              .map(
                (v) => `
              <div class="dual-venue-row">
                <div class="dual-venue-info">
                  <span class="dual-venue-label">${escapeHtml(v.label)}</span>
                  <span class="dual-venue-addr">${escapeHtml(v.venueName)}</span>
                </div>
                <a class="icon-pill-btn icon-pill-btn--sm" href="${escapeHtml(v.mapsUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(v.label)} location in Google Maps">
                  ${PIN_ICON}
                  <span>Maps</span>
                </a>
              </div>`
              )
              .join("")}
          </div>
          <div class="scene-actions reveal-item" style="--stagger:8">
            <button type="button" class="icon-pill-btn js-cal-btn" data-event-id="${escapeHtml(ev.id)}" aria-label="Add ${escapeHtml(ev.title)} to calendar">
              ${CAL_ICON}
              <span>Add to Calendar</span>
            </button>
          </div>`
      : `
          <p class="scene-venue reveal-item" style="--stagger:7">${escapeHtml(ev.venueName)}</p>
          <div class="scene-actions reveal-item" style="--stagger:8">
            <a class="icon-pill-btn" href="${escapeHtml(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(ev.title)} location in Google Maps">
              ${PIN_ICON}
              <span>Location</span>
            </a>
            <button type="button" class="icon-pill-btn js-cal-btn" data-event-id="${escapeHtml(ev.id)}" aria-label="Add ${escapeHtml(ev.title)} to calendar">
              ${CAL_ICON}
              <span>Calendar</span>
            </button>
          </div>`;

    sceneSpecs.push({
      id: ev.id,
      theme: ev.theme || "dark",
      petalsColor: ev.petalsColor || "gold",
      preload: false,
      image: ev.image,
      eventData: ev,
      html: `
        <div class="scene-content editorial-card">
          <div class="brand-logo brand-logo--scene reveal-item" style="--stagger:0" role="img" aria-label="HP Monogram"></div>
          <p class="scene-eyebrow reveal-item" style="--stagger:0">${escapeHtml(ev.eyebrow)}</p>
          <h2 class="scene-title reveal-item" style="--stagger:1">${escapeHtml(ev.title)}</h2>
          <p class="scene-tagline reveal-item" style="--stagger:2">${escapeHtml(ev.tagline)}</p>
          ${ev.inviteText ? `<p class="scene-invite-copy reveal-item" style="--stagger:3">${escapeHtml(ev.inviteText)}</p>` : ""}
          <div class="scene-divider reveal-item" style="--stagger:4"></div>
          <div class="scene-meta reveal-item" style="--stagger:5">
            <p class="scene-date">${escapeHtml(ev.dayDate)}</p>
            <p class="scene-time">${escapeHtml(ev.time)}</p>
          </div>
          ${ev.extraNote ? `<p class="scene-note reveal-item" style="--stagger:6">${escapeHtml(ev.extraNote)}</p>` : ""}
          ${venueBlockHtml}
        </div>
      `,
    });
  });

  // Closing Scene (always shown)
  const displayFamily = guestName || CFG.closing.defaultFamilyName;
  sceneSpecs.push({
    id: "closing",
    theme: CFG.closing.theme || "dark",
    petalsColor: CFG.closing.petalsColor || "gold",
    preload: false,
    image: CFG.closing.image,
    html: `
      <div class="scene-content editorial-card">
        <p class="closing-message reveal-item" style="--stagger:0">${escapeHtml(CFG.closing.message)}</p>
        <div class="scene-divider reveal-item" style="--stagger:1"></div>
        <h2 class="closing-family reveal-item" id="closing-family-name" data-full-name="${escapeHtml(displayFamily)}" style="--stagger:2"></h2>
        <div class="closing-monogram reveal-item" style="--stagger:4">
          <div class="brand-logo brand-logo--closing" role="img" aria-label="HP Gold Monogram"></div>
        </div>
      </div>
    `,
  });

  // Final Actions / Venues & Details Scene
  const venueRowsHtml = invitedEvents
    .flatMap((ev) => {
      if (Array.isArray(ev.venues) && ev.venues.length > 0) {
        return ev.venues.map(
          (v) => `
          <a class="venue-link-row" href="${escapeHtml(v.mapsUrl)}" target="_blank" rel="noopener noreferrer">
            <span>${escapeHtml(ev.title)} (${escapeHtml(v.label)}) &middot; ${escapeHtml(v.venueName)}</span>
            <span class="venue-link-badge">Maps &rarr;</span>
          </a>`
        );
      }
      return [
        `
      <a class="venue-link-row" href="${escapeHtml(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer">
        <span>${escapeHtml(ev.title)} &middot; ${escapeHtml(ev.venueName)}</span>
        <span class="venue-link-badge">Maps &rarr;</span>
      </a>`,
      ];
    })
    .join("");

  const filteredContacts = (CFG.rsvp.contacts || []).filter((c) => {
    if (sideParam === "groom" || sideParam === "bride") {
      return c.side === sideParam;
    }
    return true;
  });

  const contactsHtml = filteredContacts
    .map(
      (c) => `<span class="contact-chip">${escapeHtml(c.name)}</span>`
    )
    .join("");

  sceneSpecs.push({
    id: "actions",
    theme: "dark",
    petalsColor: "gold",
    preload: false,
    image: CFG.closing.image,
    extraClass: "final-scene",
    html: `
      <div class="scene-content editorial-card final-card">
        <div class="brand-logo brand-logo--scene reveal-item" style="--stagger:0; width:48px; height:48px;" role="img" aria-label="HP Monogram"></div>
        <p class="scene-eyebrow reveal-item" style="--stagger:0">Celebration Guide</p>
        <h2 class="scene-title reveal-item" style="--stagger:1; font-size:2.3rem;">Venues &amp; Details</h2>

        <p class="final-section-title reveal-item" style="--stagger:2">Venues &amp; Directions</p>
        <div class="venue-links-list reveal-item" style="--stagger:3">${venueRowsHtml}</div>

        <p class="final-section-title reveal-item" style="--stagger:4">With Warmth From</p>
        <div class="contacts-row reveal-item" style="--stagger:5">${contactsHtml}</div>

        <p class="hashtag-line reveal-item" style="--stagger:6">${escapeHtml(CFG.couple.hashtag)}</p>
      </div>
    `,
  });

  // Render all scenes & top progress segments into DOM
  const sceneEls = [];
  const segEls = [];

  sceneSpecs.forEach((spec, idx) => {
    const sec = document.createElement("section");
    sec.className = `scene scene--${spec.theme}${spec.extraClass ? " " + spec.extraClass : ""}`;
    sec.dataset.sceneId = spec.id;
    sec.dataset.index = String(idx);
    sec.dataset.petals = spec.petalsColor;

    const imgAttr = spec.preload
      ? `src="${escapeHtml(spec.image)}" fetchpriority="high"`
      : `data-src="${escapeHtml(spec.image)}" loading="lazy"`;

    sec.innerHTML = `
      <img class="scene-bg" ${imgAttr} alt="" aria-hidden="true" />
      <div class="scene-scrim" aria-hidden="true"></div>
      ${spec.html}
    `;

    scenesContainer.appendChild(sec);
    sceneEls.push(sec);

    // Top Story Progress Segment
    const seg = document.createElement("button");
    seg.type = "button";
    seg.className = "progress-seg";
    seg.ariaLabel = `Go to scene ${idx + 1}`;
    seg.addEventListener("click", () => {
      sec.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
    progressNav.appendChild(seg);
    segEls.push(seg);
  });

  // Bind Calendar buttons
  scenesContainer.addEventListener("click", (e) => {
    const calBtn = e.target.closest(".js-cal-btn");
    if (calBtn) {
      const evId = calBtn.dataset.eventId;
      const ev = CFG.events[evId];
      if (ev) downloadEventIcs(ev);
    }
  });

  // -------------------------------------------------------------------------
  // 5. Lazy Loading + IntersectionObserver + Closing Typewriter
  // -------------------------------------------------------------------------
  function loadSceneImage(idx) {
    if (idx < 0 || idx >= sceneEls.length) return;
    const img = sceneEls[idx].querySelector(".scene-bg");
    if (img && img.dataset.src && !img.src) {
      img.src = img.dataset.src;
    }
  }

  let typewriterStarted = false;
  function runClosingTypewriter() {
    if (typewriterStarted) return;
    const el = document.getElementById("closing-family-name");
    if (!el) return;
    const fullText = el.dataset.fullName || "";
    typewriterStarted = true;

    if (prefersReducedMotion) {
      el.textContent = fullText;
      return;
    }

    el.textContent = "";
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      el.textContent = fullText.slice(0, i);
      if (i >= fullText.length) {
        clearInterval(timer);
      }
    }, 52);
  }

  let currentPetalsTheme = CFG.introScene.petalsColor || "gold";

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
          const el = entry.target;
          const idx = Number(el.dataset.index);

          sceneEls.forEach((s, i) => s.classList.toggle("is-active", i === idx));
          segEls.forEach((seg, i) => {
            seg.classList.toggle("is-active", i === idx);
            seg.classList.toggle("is-passed", i < idx);
          });

          // Lazy-load current and next scene
          loadSceneImage(idx);
          loadSceneImage(idx + 1);

          currentPetalsTheme = el.dataset.petals || "gold";

          if (el.dataset.sceneId === "closing") {
            runClosingTypewriter();
          }
        }
      });
    },
    {
      root: scenesContainer,
      threshold: [0.55],
    }
  );

  sceneEls.forEach((sec) => observer.observe(sec));

  // -------------------------------------------------------------------------
  // 6. Cover Screen "Tap to Open" + Music Control
  // -------------------------------------------------------------------------
  let isMuted = false;

  function updateAudioUi() {
    audioToggle.classList.toggle("is-muted", isMuted);
  }

  tapOpenBtn.addEventListener("click", () => {
    coverScreen.classList.add("is-opening");
    audioToggle.classList.remove("hidden");
    progressNav.classList.remove("hidden");

    if (bgMusic.src) {
      bgMusic.play().catch(() => {
        isMuted = true;
        updateAudioUi();
      });
    }

    sceneEls[0].classList.add("is-active");
    segEls[0].classList.add("is-active");
    loadSceneImage(1);

    setTimeout(() => {
      coverScreen.classList.add("is-opened");
    }, 950);
  });

  audioToggle.addEventListener("click", () => {
    isMuted = !isMuted;
    bgMusic.muted = isMuted;
    if (!isMuted && bgMusic.paused && bgMusic.src) {
      bgMusic.play().catch(() => {});
    }
    updateAudioUi();
  });

  // -------------------------------------------------------------------------
  // 7. Lightweight 60fps Floating Petals & Golden Light Motes Canvas
  // -------------------------------------------------------------------------
  const canvas = document.getElementById("petals-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const PALETTES = {
      rose: ["rgba(244,162,175,0.52)", "rgba(255,214,220,0.45)", "rgba(235,193,109,0.5)"],
      marigold: ["rgba(255,188,66,0.56)", "rgba(255,134,72,0.46)", "rgba(255,228,145,0.52)"],
      gold: ["rgba(235,196,109,0.58)", "rgba(255,238,182,0.5)", "rgba(218,168,78,0.48)"],
    };

    let width = 0;
    let height = 0;
    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const PARTICLE_COUNT = 20;
    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 2.5 + Math.random() * 4,
      vy: 0.3 + Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.02,
      isMote: i % 2 === 0,
      colorIdx: i % 3,
    }));

    function tick() {
      ctx.clearRect(0, 0, width, height);
      const colors = PALETTES[currentPetalsTheme] || PALETTES.gold;

      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.014) * 0.24;
        p.rot += p.vRot;

        if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = colors[p.colorIdx];

        if (p.isMote) {
          ctx.shadowColor = colors[p.colorIdx];
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.54, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
