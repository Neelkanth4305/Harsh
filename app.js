/**
 * Digital Wedding Invitation (Kankotri) — Interactive Story Engine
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
  // 1. Parse URL Parameters (?g=all&name=Aswani%20Family)
  // -------------------------------------------------------------------------
  const params = new URLSearchParams(window.location.search);
  const rawGroup = (params.get("g") || "").trim().toLowerCase();
  const groupKey = CFG.groups[rawGroup] ? rawGroup : CFG.defaultGroup;
  const groupInfo = CFG.groups[groupKey];
  const rawName = (params.get("name") || "").trim();
  const guestName = rawName ? rawName.replace(/\s+/g, " ") : "";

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
  const topOrnament = document.getElementById("top-ornament");
  const toastEl = document.getElementById("toast");

  // Populate Cover
  document.getElementById("cover-subtitle").textContent = CFG.cover.subtitle;
  document.getElementById("cover-monogram-text").textContent =
    CFG.couple.monogramText;
  document.getElementById("cover-monogram-img").src = CFG.couple.monogramImage;
  document.getElementById("cover-names").textContent = `${CFG.couple.groomFirst} & ${CFG.couple.brideFirst}`;
  document.getElementById("cover-date-city").textContent = `${CFG.couple.weddingDates} \u00B7 ${CFG.couple.city}`;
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
  // 3. Helper Utilities (Toast, ICS Calendar, SVG Icons, Vines)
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
    const summary = `${CFG.couple.groomFirst} & ${CFG.couple.brideFirst} — ${ev.eyebrow} (${ev.title})`;
    const desc = `${ev.tagline}${ev.extraNote ? " | " + ev.extraNote : ""}`;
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
    showToast(`Added "${ev.eyebrow}" to calendar`);
  }

  function vinesMarkup(theme) {
    const stroke = theme === "dark" ? "#e6c16d" : "#8b4a42";
    const svg = `
      <svg class="vine-svg" viewBox="0 0 90 110" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 0C10 26 24 44 18 76C15 90 22 100 28 106" stroke="${stroke}" stroke-width="1.2" stroke-opacity="0.55"/>
        <path d="M14 26C26 22 34 26 36 34C27 36 18 33 14 26Z" fill="${stroke}" fill-opacity="0.24"/>
        <path d="M19 52C32 48 40 53 42 61C32 63 23 59 19 52Z" fill="${stroke}" fill-opacity="0.22"/>
        <path d="M17 78C6 74 2 80 4 88C12 89 16 84 17 78Z" fill="${stroke}" fill-opacity="0.22"/>
        <circle cx="28" cy="106" r="2.2" fill="${stroke}" fill-opacity="0.5"/>
      </svg>`;
    const svgRight = svg.replace('class="vine-svg"', 'class="vine-svg vine-svg--right"');
    return `<div class="scene-vines" aria-hidden="true">${svg}${svgRight}</div>`;
  }

  function motifsMarkup(sceneId, theme) {
    const fill = theme === "dark" ? "#e6c16d" : "#6b202a";
    const accent = theme === "dark" ? "#fdf8f0" : "#b88933";
    const strokeOpacity = theme === "dark" ? "0.42" : "0.36";

    const jharokhaSvg = `
      <div class="jharokha-frame" aria-hidden="true">
        <svg class="jharokha-svg" viewBox="0 0 430 780" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M18 762 V215 Q18 182 48 166 Q38 124 76 104 Q78 64 124 54 Q146 20 215 18 Q284 20 306 54 Q352 64 354 104 Q392 124 382 166 Q412 182 412 215 V762 Z" stroke="${fill}" stroke-opacity="${strokeOpacity}" stroke-width="1.5"/>
          <path d="M26 754 V219 Q26 189 54 174 Q46 135 82 115 Q84 78 128 68 Q150 34 215 32 Q280 34 302 68 Q346 78 348 115 Q384 135 376 174 Q404 189 404 219 V754 Z" stroke="${fill}" stroke-opacity="0.2" stroke-width="1"/>
        </svg>
      </div>`;

    if (sceneId === "actions") return jharokhaSvg;

    const birdsSvg = `
      <svg class="motif-birds" viewBox="0 0 300 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 24 Q34 12 44 22 Q54 12 64 24" stroke="${fill}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.7"/>
        <path d="M72 14 Q79 6 86 13 Q93 6 100 14" stroke="${fill}" stroke-width="1.3" stroke-linecap="round" stroke-opacity="0.55"/>
        <path d="M214 18 Q222 8 230 17 Q238 8 246 18" stroke="${fill}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.65"/>
        <path d="M254 28 Q260 20 266 27 Q272 20 278 28" stroke="${fill}" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.5"/>
      </svg>`;

    const elephantSvg = `
      <svg class="motif-animal" viewBox="0 0 96 68" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="38" rx="22" ry="15" fill="${fill}" fill-opacity="0.32"/>
        <circle cx="64" cy="30" r="11" fill="${fill}" fill-opacity="0.34"/>
        <path d="M73 32 C82 32 86 42 82 50 C79 54 74 52 75 47" stroke="${fill}" stroke-width="5" stroke-linecap="round" stroke-opacity="0.4"/>
        <path d="M69 37 L80 41" stroke="${accent}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.7"/>
        <rect x="24" y="48" width="6" height="16" rx="2" fill="${fill}" fill-opacity="0.32"/>
        <rect x="34" y="49" width="6" height="15" rx="2" fill="${fill}" fill-opacity="0.32"/>
        <rect x="46" y="49" width="6" height="15" rx="2" fill="${fill}" fill-opacity="0.32"/>
        <rect x="55" y="48" width="6" height="16" rx="2" fill="${fill}" fill-opacity="0.32"/>
        <path d="M27 25 L55 25 L52 41 L29 41 Z" fill="${accent}" fill-opacity="0.36"/>
        <circle cx="58" cy="28" r="5" fill="${accent}" fill-opacity="0.42"/>
      </svg>`;

    const peacockSvg = `
      <svg class="motif-animal" viewBox="0 0 88 68" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M40 46 L12 24 M40 46 L18 14 M40 46 L29 10 M40 46 L40 12" stroke="${fill}" stroke-width="1.6" stroke-opacity="0.45"/>
        <circle cx="12" cy="24" r="3.2" fill="${accent}" fill-opacity="0.65"/>
        <circle cx="18" cy="14" r="3.2" fill="${accent}" fill-opacity="0.65"/>
        <circle cx="29" cy="10" r="3.2" fill="${accent}" fill-opacity="0.65"/>
        <circle cx="40" cy="12" r="3.2" fill="${accent}" fill-opacity="0.65"/>
        <ellipse cx="47" cy="48" rx="14" ry="9" fill="${fill}" fill-opacity="0.38"/>
        <path d="M58 44 Q64 32 62 24" stroke="${fill}" stroke-width="4.5" stroke-linecap="round" stroke-opacity="0.44"/>
        <circle cx="62" cy="22" r="4" fill="${fill}" fill-opacity="0.46"/>
        <path d="M65 22 L71 23" stroke="${accent}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M61 18 L58 12 M63 18 L63 11" stroke="${accent}" stroke-width="1.3"/>
      </svg>`;

    const horseSvg = `
      <svg class="motif-animal" viewBox="0 0 92 68" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="40" cy="39" rx="20" ry="11" fill="${fill}" fill-opacity="0.32"/>
        <path d="M56 34 Q64 20 68 16 L76 20 L70 28 Q64 36 58 40 Z" fill="${fill}" fill-opacity="0.38"/>
        <path d="M24 46 L21 63 M33 47 L32 63 M49 47 L52 63 M56 45 L62 62" stroke="${fill}" stroke-width="3.5" stroke-linecap="round" stroke-opacity="0.36"/>
        <path d="M20 36 Q10 42 12 54" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-opacity="0.5"/>
        <path d="M32 29 L48 29 L46 39 L34 39 Z" fill="${accent}" fill-opacity="0.4"/>
      </svg>`;

    let leftAnimal = elephantSvg;
    let rightAnimal = elephantSvg;
    if (sceneId === "haldi" || sceneId === "sangeet") {
      leftAnimal = peacockSvg;
      rightAnimal = peacockSvg;
    } else if (sceneId === "baraat") {
      leftAnimal = elephantSvg;
      rightAnimal = horseSvg;
    } else if (sceneId === "pheras" || sceneId === "closing") {
      leftAnimal = peacockSvg;
      rightAnimal = elephantSvg;
    }

    const rightMirrored = rightAnimal.replace('class="motif-animal"', 'class="motif-animal motif-animal--right"');

    let upperAccent = "";
    if (sceneId === "haldi" || sceneId === "pheras") {
      const garlandCol = sceneId === "haldi" ? "#f59e0b" : "#be123c";
      upperAccent = `
        <svg class="motif-upper" viewBox="0 0 340 54" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 4 Q95 36 170 12 Q245 36 320 4" stroke="${fill}" stroke-width="1.3" stroke-opacity="0.55"/>
          <circle cx="60" cy="18" r="4" fill="${garlandCol}" fill-opacity="0.75"/>
          <circle cx="98" cy="24" r="4.5" fill="${garlandCol}" fill-opacity="0.8"/>
          <circle cx="136" cy="20" r="4" fill="${garlandCol}" fill-opacity="0.75"/>
          <circle cx="170" cy="14" r="5" fill="${accent}" fill-opacity="0.8"/>
          <circle cx="204" cy="20" r="4" fill="${garlandCol}" fill-opacity="0.75"/>
          <circle cx="242" cy="24" r="4.5" fill="${garlandCol}" fill-opacity="0.8"/>
          <circle cx="280" cy="18" r="4" fill="${garlandCol}" fill-opacity="0.75"/>
        </svg>`;
    } else if (sceneId === "sangeet" || sceneId === "reception") {
      upperAccent = `
        <svg class="motif-upper" viewBox="0 0 340 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="170" y1="0" x2="170" y2="16" stroke="${fill}" stroke-width="1.4" stroke-opacity="0.65"/>
          <path d="M142 20 Q170 32 198 20" stroke="${fill}" stroke-width="1.4" stroke-opacity="0.7"/>
          <path d="M150 30 Q170 40 190 30" stroke="${fill}" stroke-width="1.2" stroke-opacity="0.6"/>
          <circle cx="146" cy="26" r="2.2" fill="${accent}" fill-opacity="0.85"/>
          <circle cx="170" cy="34" r="2.6" fill="${accent}" fill-opacity="0.9"/>
          <circle cx="194" cy="26" r="2.2" fill="${accent}" fill-opacity="0.85"/>
        </svg>`;
    }

    return `
      ${jharokhaSvg}
      <div class="scene-motifs" aria-hidden="true">
        ${upperAccent}
        ${birdsSvg}
        <div class="motif-bottom">
          ${leftAnimal}
          ${rightMirrored}
        </div>
      </div>
    `;
  }

  function eventCrestMarkup(evId, theme) {
    const stroke = theme === "dark" ? "#f5da91" : "#7d2935";
    const accent = theme === "dark" ? "#e6c16d" : "#c05621";
    const icons = {
      haldi: `<svg viewBox="0 0 48 40" width="42" height="34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 20 H38 C36 30 30 34 24 34 C18 34 12 30 10 20 Z" fill="${accent}" fill-opacity="0.22" stroke="${stroke}" stroke-width="1.5"/>
        <ellipse cx="24" cy="20" rx="14" ry="3.2" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="19" cy="16" r="3" fill="${accent}" fill-opacity="0.75"/>
        <circle cx="24" cy="14" r="3.4" fill="${stroke}" fill-opacity="0.75"/>
        <circle cx="29" cy="16" r="3" fill="${accent}" fill-opacity="0.75"/>
      </svg>`,
      sangeet: `<svg viewBox="0 0 48 40" width="42" height="34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="24" cy="22" rx="14" ry="9" fill="${accent}" fill-opacity="0.2" stroke="${stroke}" stroke-width="1.5"/>
        <ellipse cx="10" cy="22" rx="3" ry="8" stroke="${stroke}" stroke-width="1.4"/>
        <ellipse cx="38" cy="22" rx="3" ry="8" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M14 15 L20 29 M20 14 L26 30 M26 14 L32 29" stroke="${stroke}" stroke-width="1.1" stroke-opacity="0.7"/>
        <path d="M22 6 L26 4 V10" stroke="${accent}" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
      baraat: `<svg viewBox="0 0 48 40" width="42" height="34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 22 Q24 6 40 22 Z" fill="${accent}" fill-opacity="0.24" stroke="${stroke}" stroke-width="1.5"/>
        <line x1="24" y1="7" x2="24" y2="35" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M12 22 L12 26 M24 22 L24 26 M36 22 L36 26" stroke="${stroke}" stroke-width="1.3"/>
      </svg>`,
      pheras: `<svg viewBox="0 0 48 40" width="42" height="34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 6 C19 13 20 18 24 21 C28 18 29 13 24 6 Z" fill="${accent}" fill-opacity="0.75" stroke="${stroke}" stroke-width="1.2"/>
        <path d="M13 24 H35 L31 34 H17 Z" fill="${accent}" fill-opacity="0.2" stroke="${stroke}" stroke-width="1.5"/>
        <line x1="10" y1="24" x2="38" y2="24" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
      reception: `<svg viewBox="0 0 48 40" width="42" height="34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 5 L26 11 L32 13 L26 15 L24 21 L22 15 L16 13 L22 11 Z" fill="${stroke}" fill-opacity="0.8"/>
        <path d="M12 26 Q24 36 36 26 Z" fill="${accent}" fill-opacity="0.25" stroke="${stroke}" stroke-width="1.5"/>
        <circle cx="14" cy="14" r="1.5" fill="${stroke}"/>
        <circle cx="34" cy="14" r="1.5" fill="${stroke}"/>
      </svg>`,
    };
    return `<div class="event-crest reveal-item" style="--stagger:0" aria-hidden="true">${icons[evId] || ""}</div>`;
  }

  const PIN_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
  const CAL_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;

  // -------------------------------------------------------------------------
  // 4. Build Scenes Dynamically
  // -------------------------------------------------------------------------
  const invitedEventIds = groupInfo.events || [];
  const invitedEvents = invitedEventIds
    .map((id) => CFG.events[id])
    .filter(Boolean);

  const sceneSpecs = [];

  // Scene 1: Intro (preloaded — Full English Translation of Gujarati Kankotri)
  sceneSpecs.push({
    id: "intro",
    theme: CFG.introScene.theme,
    petalsColor: CFG.introScene.petalsColor,
    preload: true,
    image: CFG.introScene.image,
    extraClass: "intro-scene",
    html: `
      <div class="scene-content intro-card">
        ${guestName ? `<p class="intro-dear reveal-item" style="--stagger:0">Dear ${escapeHtml(guestName)}</p>` : ""}
        <p class="intro-blessing reveal-item" style="--stagger:1">${escapeHtml(CFG.intro.blessingLine)}</p>

        <div class="intro-family-block reveal-item" style="--stagger:2">
          ${CFG.couple.groomOrigin ? `<p class="intro-origin">${escapeHtml(CFG.couple.groomOrigin)}</p>` : ""}
          <p class="intro-parents">${escapeHtml(CFG.couple.groomParents)}</p>
          <span class="intro-name">${escapeHtml(CFG.couple.groomFull)}</span>
        </div>

        <p class="intro-union-line reveal-item" style="--stagger:3">auspiciously unites in sacred matrimony with</p>

        <div class="intro-family-block reveal-item" style="--stagger:4">
          <span class="intro-name">${escapeHtml(CFG.couple.brideFull)}</span>
          <p class="intro-parents">${escapeHtml(CFG.couple.brideParents)}</p>
          ${CFG.couple.brideOrigin ? `<p class="intro-origin">${escapeHtml(CFG.couple.brideOrigin)}</p>` : ""}
        </div>

        <div class="scene-divider reveal-item" style="--stagger:5"></div>

        <div class="scene-meta reveal-item" style="--stagger:6">
          <p class="scene-date">${escapeHtml(CFG.couple.weddingDates)}</p>
          ${CFG.couple.samvatDate ? `<p class="intro-samvat">${escapeHtml(CFG.couple.samvatDate)}</p>` : ""}
        </div>

        ${CFG.intro.invitationLine ? `<p class="intro-invite-note reveal-item" style="--stagger:7">${escapeHtml(CFG.intro.invitationLine)}</p>` : ""}
      </div>
      <div class="swipe-hint" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
        <span>${escapeHtml(CFG.intro.swipeHint)}</span>
      </div>
    `,
  });

  // Event Scenes (filtered by guest group)
  invitedEvents.forEach((ev) => {
    sceneSpecs.push({
      id: ev.id,
      theme: ev.theme || "dark",
      petalsColor: ev.petalsColor || "gold",
      preload: false,
      image: ev.image,
      eventData: ev,
      html: `
        <div class="scene-content">
          ${eventCrestMarkup(ev.id, ev.theme || "dark")}
          <p class="scene-eyebrow reveal-item" style="--stagger:0">${escapeHtml(ev.eyebrow)}</p>
          <h2 class="scene-title reveal-item" style="--stagger:1">${escapeHtml(ev.title)}</h2>
          <p class="scene-tagline reveal-item" style="--stagger:2">${escapeHtml(ev.tagline)}</p>
          <div class="scene-divider reveal-item" style="--stagger:3"></div>
          <div class="scene-meta reveal-item" style="--stagger:4">
            <p class="scene-date">${escapeHtml(ev.dayDate)}</p>
            <p class="scene-time">${escapeHtml(ev.time)}</p>
          </div>
          ${ev.extraNote ? `<p class="scene-note reveal-item" style="--stagger:5">${escapeHtml(ev.extraNote)}</p>` : ""}
          <p class="scene-venue reveal-item" style="--stagger:6">${escapeHtml(ev.venueName)}</p>
          <div class="scene-actions reveal-item" style="--stagger:7">
            <a class="icon-pill-btn" href="${escapeHtml(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(ev.eyebrow)} location in Google Maps">
              ${PIN_ICON}
              <span>Location</span>
            </a>
            <button type="button" class="icon-pill-btn js-cal-btn" data-event-id="${escapeHtml(ev.id)}" aria-label="Add ${escapeHtml(ev.eyebrow)} to calendar">
              ${CAL_ICON}
              <span>Calendar</span>
            </button>
          </div>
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
      <div class="scene-content">
        <p class="closing-message reveal-item" style="--stagger:0">${escapeHtml(CFG.closing.message)}</p>
        <div class="scene-divider reveal-item" style="--stagger:1"></div>
        <h2 class="closing-family reveal-item" id="closing-family-name" data-full-name="${escapeHtml(displayFamily)}" style="--stagger:2"></h2>
        <div class="closing-monogram reveal-item" style="--stagger:4">
          <img src="${escapeHtml(CFG.couple.monogramImage)}" alt="Gold Monogram" loading="lazy" />
          <span>${escapeHtml(CFG.couple.monogramText)}</span>
        </div>
      </div>
    `,
  });

  // Final Actions / RSVP Scene
  const venueRowsHtml = invitedEvents
    .map(
      (ev) => `
      <a class="venue-link-row" href="${escapeHtml(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer">
        <span>${escapeHtml(ev.eyebrow)} &middot; ${escapeHtml(ev.venueName)}</span>
        <span class="venue-link-badge">Maps &rarr;</span>
      </a>`
    )
    .join("");

  const contactsHtml = (CFG.rsvp.contacts || [])
    .map(
      (c) => `
      <a class="contact-chip" href="tel:${escapeHtml(c.phone.replace(/\s+/g, ""))}">
        <span>${escapeHtml(c.name)}</span>
        <span style="opacity:0.7">(${escapeHtml(c.phone)})</span>
      </a>`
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
      <div class="scene-content final-card">
        <p class="scene-eyebrow reveal-item" style="--stagger:0">Celebration Guide</p>
        <h2 class="scene-title reveal-item" style="--stagger:1; font-size:2.35rem;">Venues &amp; Details</h2>

        <p class="final-section-title reveal-item" style="--stagger:2">Venues &amp; Directions</p>
        <div class="venue-links-list reveal-item" style="--stagger:3">${venueRowsHtml}</div>

        <p class="final-section-title reveal-item" style="--stagger:4">With Warmth From</p>
        <div class="contacts-row reveal-item" style="--stagger:5">${contactsHtml}</div>

        <p class="hashtag-line reveal-item" style="--stagger:6">${escapeHtml(CFG.couple.hashtag)}</p>
      </div>
    `,
  });

  // Render all scenes into DOM
  const sceneEls = [];
  const dotEls = [];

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
      ${vinesMarkup(spec.theme)}
      ${motifsMarkup(spec.id, spec.theme)}
      ${spec.html}
    `;

    scenesContainer.appendChild(sec);
    sceneEls.push(sec);

    // Progress Dot
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "progress-dot";
    dot.ariaLabel = `Go to scene ${idx + 1}`;
    dot.addEventListener("click", () => {
      sec.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
    progressNav.appendChild(dot);
    dotEls.push(dot);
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
    }, 55);
  }

  let currentPetalsTheme = CFG.introScene.petalsColor || "rose";

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
          const el = entry.target;
          const idx = Number(el.dataset.index);

          sceneEls.forEach((s, i) => s.classList.toggle("is-active", i === idx));
          dotEls.forEach((d, i) => d.classList.toggle("is-active", i === idx));

          // Lazy-load current and adjacent scenes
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

  // Subtle Top Ornament Parallax on Scroll
  scenesContainer.addEventListener(
    "scroll",
    () => {
      if (prefersReducedMotion) return;
      const offset = (scenesContainer.scrollTop % 120) * 0.06;
      topOrnament.style.transform = `translateY(${-offset}px)`;
    },
    { passive: true }
  );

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

    // Start background music on user gesture
    if (bgMusic.src) {
      bgMusic.play().catch(() => {
        isMuted = true;
        updateAudioUi();
      });
    }

    // Activate Intro scene immediately
    sceneEls[0].classList.add("is-active");
    dotEls[0].classList.add("is-active");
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
  // 7. Lightweight 60fps Floating Petals & Sparkles Canvas
  // -------------------------------------------------------------------------
  const canvas = document.getElementById("petals-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const PALETTES = {
      rose: ["rgba(244,172,183,0.55)", "rgba(255,214,220,0.45)", "rgba(230,193,109,0.4)"],
      marigold: ["rgba(255,193,74,0.6)", "rgba(255,140,82,0.5)", "rgba(255,232,160,0.5)"],
      gold: ["rgba(230,193,109,0.6)", "rgba(255,235,175,0.45)", "rgba(210,162,74,0.45)"],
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

    const PARTICLE_COUNT = 18;
    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3 + Math.random() * 4.5,
      vy: 0.35 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.35,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.02,
      isSparkle: i % 3 === 0,
      colorIdx: i % 3,
    }));

    function tick() {
      ctx.clearRect(0, 0, width, height);
      const colors = PALETTES[currentPetalsTheme] || PALETTES.gold;

      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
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

        if (p.isSparkle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
