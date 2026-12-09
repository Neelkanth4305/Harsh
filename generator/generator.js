(function () {
  "use strict";

  const CFG = window.INVITE_CONFIG;
  if (!CFG) return;

  const baseUrlInput = document.getElementById("base-url");
  const singleNameInput = document.getElementById("single-name");
  const singleGroupSelect = document.getElementById("single-group");
  const singleSideSelect = document.getElementById("single-side");
  const singleUrlEl = document.getElementById("single-url");
  const copySingleBtn = document.getElementById("copy-single-btn");
  const waSingleBtn = document.getElementById("wa-single-btn");
  const previewSingleBtn = document.getElementById("preview-single-btn");

  const bulkNamesInput = document.getElementById("bulk-names");
  const bulkGroupSelect = document.getElementById("bulk-group");
  const bulkSideSelect = document.getElementById("bulk-side");
  const generateBulkBtn = document.getElementById("generate-bulk-btn");
  const copyAllBtn = document.getElementById("copy-all-btn");
  const bulkTableWrap = document.getElementById("bulk-table-wrap");
  const bulkTbody = document.getElementById("bulk-tbody");

  document.getElementById("gen-title").textContent =
    `${CFG.couple.groomFirst} & ${CFG.couple.brideFirst}`;

  const localhostWarning = document.getElementById("localhost-warning");

  // Auto-detect root URL (removing /generator/...)
  const autoBase = window.location.href.replace(/\/generator(\/.*)?$/i, "/");
  const isRunningLocal =
    autoBase.toLowerCase().includes("localhost") ||
    autoBase.toLowerCase().includes("127.0.0.1") ||
    autoBase.toLowerCase().startsWith("file:");
  baseUrlInput.value = isRunningLocal ? "https://harshkiprapti.vercel.app/" : autoBase;

  function checkLocalhostWarning() {
    const val = (baseUrlInput.value || "").toLowerCase();
    const isLocal = val.includes("localhost") || val.includes("127.0.0.1") || val.startsWith("file:");
    if (localhostWarning) {
      localhostWarning.style.display = isLocal || isRunningLocal ? "block" : "none";
    }
  }

  // Populate Group Dropdowns from config.js
  Object.entries(CFG.groups).forEach(([key, grp]) => {
    const opt1 = new Option(`${grp.label} (${key})`, key);
    const opt2 = new Option(`${grp.label} (${key})`, key);
    singleGroupSelect.add(opt1);
    bulkGroupSelect.add(opt2);
  });

  const useVercelBtn = document.getElementById("use-vercel-btn");
  if (useVercelBtn) {
    useVercelBtn.addEventListener("click", () => {
      baseUrlInput.value = "https://harshkiprapti.vercel.app/";
      updateSingle();
    });
  }

  const useCurrentBtn = document.getElementById("use-current-btn");
  if (useCurrentBtn) {
    useCurrentBtn.addEventListener("click", () => {
      baseUrlInput.value = autoBase;
      updateSingle();
    });
  }

  function buildInviteUrl(name, group, side) {
    let base = baseUrlInput.value.trim() || autoBase;
    if (!base.endsWith("/")) base += "/";
    const qs = new URLSearchParams();
    qs.set("g", group);
    if (side) {
      qs.set("side", side);
    }
    if (name.trim()) {
      qs.set("n", name.trim());
    }
    return `${base}?${qs.toString()}`;
  }

  function buildWhatsAppShareUrl(name, url) {
    const greeting = name.trim() ? `Namaste ${name.trim()},` : "Namaste,";
    const text = [
      greeting,
      `You are warmly invited to the wedding of ${CFG.couple.groomFirst} & ${CFG.couple.brideFirst}!`,
      `Tap to open your personalized invitation:`,
      url,
    ].join("\n\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  function updateSingle() {
    const name = singleNameInput.value;
    const group = singleGroupSelect.value;
    const side = singleSideSelect.value;
    const url = buildInviteUrl(name, group, side);
    singleUrlEl.textContent = url;
    waSingleBtn.href = buildWhatsAppShareUrl(name, url);
    previewSingleBtn.href = url;
    checkLocalhostWarning();
  }

  singleNameInput.addEventListener("input", updateSingle);
  singleGroupSelect.addEventListener("change", updateSingle);
  singleSideSelect.addEventListener("change", updateSingle);
  baseUrlInput.addEventListener("input", updateSingle);

  copySingleBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(singleUrlEl.textContent);
      copySingleBtn.textContent = "Copied!";
      setTimeout(() => (copySingleBtn.textContent = "Copy Link"), 1600);
    } catch {
      alert("Copy failed — please copy the URL manually.");
    }
  });

  updateSingle();

  // Bulk Generator
  let lastBulkRows = [];

  function renderBulk() {
    const lines = bulkNamesInput.value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const group = bulkGroupSelect.value;
    const side = bulkSideSelect.value;
    bulkTbody.innerHTML = "";
    lastBulkRows = [];

    if (!lines.length) {
      bulkTableWrap.style.display = "none";
      return;
    }

    lines.forEach((name) => {
      const url = buildInviteUrl(name, group, side);
      const waUrl = buildWhatsAppShareUrl(name, url);
      lastBulkRows.push({ name, group, url });

      const tr = document.createElement("tr");
      const tdName = document.createElement("td");
      tdName.textContent = name;

      const tdGroup = document.createElement("td");
      tdGroup.textContent = group;

      const tdUrl = document.createElement("td");
      tdUrl.style.wordBreak = "break-all";
      tdUrl.style.maxWidth = "260px";
      tdUrl.textContent = url;

      const tdActions = document.createElement("td");
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "mini-btn";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(url);
        copyBtn.textContent = "Copied";
        setTimeout(() => (copyBtn.textContent = "Copy"), 1400);
      });

      const waLink = document.createElement("a");
      waLink.className = "mini-btn mini-btn--wa";
      waLink.href = waUrl;
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      waLink.textContent = "WhatsApp";

      tdActions.appendChild(copyBtn);
      tdActions.appendChild(waLink);

      tr.appendChild(tdName);
      tr.appendChild(tdGroup);
      tr.appendChild(tdUrl);
      tr.appendChild(tdActions);
      bulkTbody.appendChild(tr);
    });

    bulkTableWrap.style.display = "block";
  }

  generateBulkBtn.addEventListener("click", renderBulk);

  copyAllBtn.addEventListener("click", async () => {
    if (!lastBulkRows.length) renderBulk();
    if (!lastBulkRows.length) return;
    const text = lastBulkRows.map((r) => `${r.name}: ${r.url}`).join("\n");
    await navigator.clipboard.writeText(text);
    copyAllBtn.textContent = "Copied All!";
    setTimeout(() => (copyAllBtn.textContent = "Copy All Links"), 1600);
  });
})();
