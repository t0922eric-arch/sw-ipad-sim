/* Smart Workshop iPad Simulator (2026.7 SW 1:1 + 專員戰情室) */
(function () {
  "use strict";

  const DATA = window.SW_DATA;
  let state = null;

  function initState() {
    const base = DATA.createInitialState();
    state = {
      ...base,
      activeNav: "kanban",
      activeWoId: null,
      activeWoTab: "intake",
      activeWoSub: null, // null | "services" | "catalog" | "walkaround"
      drawerVehicleId: null,
      plateSearchOpen: false,
      plateSearchText: "",
      woSearchText: "",
      readyFilter: "all", // "today" | "all"
      historyPlate: "TST-1001",
      historyBasicOpen: false,
      perfTab: "ops",
      bookingSubTab: "confirm", // "confirm" | "welcome"
      knowledgeTab: "tire",
      knowledgeOpenIdx: 0,
      csTab: "t1",
      csSearch: "",
      csOpenIdx: 0,
      warRoomTab: "radar",
      selectedZone: "tire",
      costEditMode: false,
      showSignPad: false,
      deliverySignDone: {},
      simSelectedCodes: ["SET801", "TIRE-02"],
      serviceCart: [],
      catalogCart: [],
      walkaroundChecks: { fr: true, mr: true, rl: true },
      walkaroundGood: false,
      aiMessages: [
        { role: "bot", greeting: true, text: "您好，請盡量詳述問題以便我更好的理解哦" }
      ],
      quizAnswers: {},
      quizResult: null,
      customerCleanMode: false,
      notifOpen: false,
      _examFlags: {
        drawerOpened: [],
        historyViewed: [],
        historyBasicOpened: [],
        intakeVisited: [],
        costZonesClicked: {}
      }
    };
  }

  function emitExam(type, detail) {
    if (window.SW_EXAM && typeof window.SW_EXAM.onEvent === "function") {
      window.SW_EXAM.onEvent(type, detail || {});
    }
  }
  function markFlagList(list, val) {
    if (val && !list.includes(val)) list.push(val);
  }

  // ===== Helpers =====
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const fmtMoney = (n) => Number(n || 0).toLocaleString("zh-TW");

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  function getActiveSa() {
    return state.sas.find((s) => s.id === state.activeSaId) || state.sas[0];
  }
  function getProfile(key) {
    return DATA.PERSONALITY_PROFILES[key] || DATA.PERSONALITY_PROFILES.advisor;
  }
  function getVehicleById(id) {
    return state.vehicles.find((v) => v.id === id) || null;
  }
  function getVehicleByPlate(plate) {
    const q = String(plate || "").trim().toUpperCase();
    return state.vehicles.find((v) => v.plate.toUpperCase() === q) || null;
  }
  function getVisibleVehicles() {
    if (state.scope === "all") return state.vehicles;
    return state.vehicles.filter((v) => v.saId === state.activeSaId);
  }
  function getGreenAddonCount() {
    return state.vehicles.filter((v) => v.midAddons.some((a) => a.status === "pending")).length;
  }
  function formatClock() {
    const d = new Date();
    const days = ["日", "一", "二", "三", "四", "五", "六"];
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const yy = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return { time: `${hh}:${mm}`, date: `(${days[d.getDay()]}) ${yy}/${mo}/${dd}`, isoDate: `${yy}-${mo}-${dd}` };
  }
  function stageLabel(s) {
    return { noshow: "失約", booked: "預約未入", waiting: "等候接待", service: "保修", ready: "待交" }[s] || s;
  }

  // ===== Crisp Monochrome SVG Icons (1:1 SW Manual, Zero Emojis) =====
  function ico(name, size) {
    const s = size || 15;
    const map = {
      cal: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></svg>`,
      walk: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="13" cy="4.5" r="2"/><path d="M9 21l2-6 3 2v4M8 12l3-4h3l2 3"/></svg>`,
      coffee: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor"><path d="M4 7h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7zm12 1.5h2a2.5 2.5 0 0 1 0 5h-2v-5zM3 19h14v2H3v-2z"/></svg>`,
      key: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M17 5l2 2M15 7l2 2"/></svg>`,
      wrenchRed: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="#d92027"><path d="M21.7 18.9l-6.6-6.6a5.5 5.5 0 0 0-7.4-6.9l3.1 3.1-2.3 2.3-3.1-3.1a5.5 5.5 0 0 0 6.9 7.4l6.6 6.6a1.5 1.5 0 0 0 2.1 0l.7-.7a1.5 1.5 0 0 0 0-2.1z"/></svg>`,
      home: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z"/></svg>`,
      car: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 11l2-5h10l2 5M3 11h18v6H3v-6z"/><circle cx="7" cy="17" r="1.5"/><circle cx="17" cy="17" r="1.5"/></svg>`,
      doc: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="13" y2="16"/></svg>`,
      folder: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="#374151"><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/></svg>`,
      dollar: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M16 6.5c0-1.9-1.8-3-4-3s-4 1.1-4 3 1.5 2.7 4 3.3 4 1.4 4 3.4-1.8 3.3-4 3.3-4-1.3-4-3.3"/></svg>`,
      checkBox: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><polyline points="8 12 11 15 16 9"/></svg>`,
      bag: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>`,
      save: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor"><path d="M5 3h11l3 3v15H5V3zm2 2v5h8V5H7zm5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/></svg>`,
      trash: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>`,
      search: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16" y2="16"/></svg>`,
      pen: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
      engine: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="7" width="14" height="11" rx="2"/><path d="M8 7V4h8v3M2 11h3M19 11h3M9 12h6M12 9v6"/></svg>`,
      seat: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 4v10h10v4H5V4h2zM14 14l4-4"/></svg>`,
      trunk: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 15l2-6h11l5 6H3z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
      chassis: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="12" y1="4" x2="12" y2="20"/><line x1="5" y1="7" x2="19" y2="7"/><line x1="5" y1="17" x2="19" y2="17"/><rect x="3" y="4" width="3" height="6"/><rect x="18" y="4" width="3" height="6"/><rect x="3" y="14" width="3" height="6"/><rect x="18" y="14" width="3" height="6"/></svg>`,
      light: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 6a6 6 0 1 0 0 12V6z"/><line x1="16" y1="8" x2="21" y2="7"/><line x1="16" y1="12" x2="21" y2="12"/><line x1="16" y1="16" x2="21" y2="17"/></svg>`,
      tire: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="3" x2="12" y2="8"/><line x1="12" y1="16" x2="12" y2="21"/><line x1="3" y1="12" x2="8" y2="12"/><line x1="16" y1="12" x2="21" y2="12"/></svg>`,
      other: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5 5 2 2 5-5a4 4 0 0 0 5.4-5.4l-2 2-2-2 2-2z"/></svg>`
    };
    return map[name] || "";
  }

  // ===== URL Hash Deep-Linking (for trainers & automated verification) =====
  function applyHashRoute() {
    const raw = (window.location.hash || "").replace(/^#/, "");
    if (!raw) return;
    const params = new URLSearchParams(raw);
    const view = params.get("view");
    if (!view) return;

    state.plateSearchOpen = false;
    state.drawerVehicleId = null;

    if (view === "search") {
      state.activeNav = "kanban";
      state.plateSearchOpen = true;
    } else if (view === "workorder") {
      const plate = params.get("plate") || "TST-1002";
      const v = getVehicleByPlate(plate) || state.vehicles[0];
      state.activeWoId = v.id;
      state.activeWoTab = params.get("tab") || "intake";
      state.activeWoSub = params.get("sub") || null;
      state.activeNav = "workorder";
    } else {
      state.activeNav = view;
      if (view === "history" && params.get("plate")) state.historyPlate = params.get("plate").toUpperCase();
      if (view === "performance" && params.get("tab")) state.perfTab = params.get("tab");
      if (view === "booking" && params.get("sub")) state.bookingSubTab = params.get("sub");
      if (view === "knowledge" && params.get("tab")) state.knowledgeTab = params.get("tab");
      if (view === "cs" && params.get("tab")) state.csTab = params.get("tab");
      if (view === "warroom" && params.get("tab")) state.warRoomTab = params.get("tab");
    }
  }

  // ===== Topbar & Sidebar Sync =====
  function syncChrome() {
    const sel = $("sa-select");
    sel.innerHTML = state.sas
      .map((s) => `<option value="${s.id}" ${s.id === state.activeSaId ? "selected" : ""}>${esc(s.name)}</option>`)
      .join("");

    const isAll = state.scope === "all";
    $("scope-mine").classList.toggle("active", !isAll);
    $("scope-all").classList.toggle("active", isAll);
    const track = $("scope-switch-track");
    track.classList.toggle("is-all", isAll);
    track.setAttribute("aria-checked", String(isAll));

    const greenCnt = getGreenAddonCount();
    const badge = $("bell-badge");
    badge.textContent = String(greenCnt);
    badge.classList.toggle("hidden", greenCnt === 0);

    document.querySelectorAll(".side-item").forEach((btn) => {
      const nav = btn.getAttribute("data-nav");
      btn.classList.toggle("active", nav === state.activeNav);
    });

    const appEl = $("app");
    appEl.classList.toggle("customer-clean-mode", state.customerCleanMode);
    $("customer-mode-bar").classList.toggle("hidden", !state.customerCleanMode);

    renderPlateSearchDrawer();
  }

  // ===== Quick Plate Search Left Panel (1:1 p-10.png) =====
  function renderPlateSearchDrawer() {
    const el = $("plate-search-drawer");
    if (!el) return;
    if (!state.plateSearchOpen) {
      el.classList.add("hidden");
      el.setAttribute("aria-hidden", "true");
      return;
    }
    el.classList.remove("hidden");
    el.setAttribute("aria-hidden", "false");

    const qWo = state.woSearchText.trim().toUpperCase();
    const openWos = state.vehicles.filter(
      (v) => !qWo || v.plate.toUpperCase().includes(qWo) || v.woNo.toUpperCase().includes(qWo)
    );

    el.innerHTML = `
      <div class="psd-input-wrap">
        ${ico("search", 15)}
        <input id="psd-plate-input" type="text" placeholder="輸入車號" value="${esc(state.plateSearchText)}" />
      </div>
      <div class="psd-actions-3">
        <button class="psd-act-btn" id="psd-go-hist">${ico("doc", 20)}<span>車輛歷史</span></button>
        <button class="psd-act-btn" id="psd-go-fast">${ico("car", 20)}<span>快速開單</span></button>
        <button class="psd-act-btn" id="psd-go-book">${ico("cal", 20)}<span>預約工單</span></button>
      </div>
      <div class="psd-input-wrap" style="border-bottom: 2px solid #111;">
        ${ico("search", 15)}
        <input id="psd-wo-input" type="text" placeholder="輸入車號查詢工單" value="${esc(state.woSearchText)}" />
      </div>
      <div style="font-size:11.5px;color:#6b7280;display:flex;justify-content:space-between;">
        <span>未結工單查詢（大小寫不限）</span>
        <button id="psd-close-btn" style="border:none;background:none;color:#111;font-weight:700;">關閉 ✕</button>
      </div>
      <div class="psd-wo-list">
        ${openWos.map((v) => `
          <div class="psd-wo-row" data-psd-open="${v.id}">
            <div>
              <div style="font-weight:700;font-size:14px;">${esc(v.plate)}</div>
              <div style="font-size:11px;color:#6b7280;">工單：${esc(v.woNo)}｜${esc(v.ownerName)}</div>
            </div>
            <span style="font-size:11px;background:#111;color:#fff;padding:2px 7px;border-radius:2px;">${stageLabel(v.stage)}</span>
          </div>
        `).join("")}
      </div>
    `;

    $("psd-plate-input").oninput = (e) => { state.plateSearchText = e.target.value; };
    $("psd-wo-input").oninput = (e) => { state.woSearchText = e.target.value; renderPlateSearchDrawer(); };
    $("psd-close-btn").onclick = () => { state.plateSearchOpen = false; syncChrome(); };
    $("psd-go-hist").onclick = () => {
      const p = state.plateSearchText.trim().toUpperCase() || "TST-1001";
      state.historyPlate = p;
      state.plateSearchOpen = false;
      state.activeNav = "history";
      render();
    };
    $("psd-go-fast").onclick = () => {
      const v = getVehicleByPlate(state.plateSearchText) || state.vehicles[0];
      state.plateSearchOpen = false;
      openWorkOrder(v.id, "intake");
    };
    $("psd-go-book").onclick = () => {
      state.plateSearchOpen = false;
      state.activeNav = "booking";
      render();
    };
    el.querySelectorAll("[data-psd-open]").forEach((row) => {
      row.onclick = () => {
        state.plateSearchOpen = false;
        openWorkOrder(row.getAttribute("data-psd-open"), "order");
      };
    });
  }

  // ===== Render Router =====
  function render() {
    syncChrome();
    const activeV = state.activeNav === "workorder" ? getVehicleById(state.activeWoId) : null;
    emitExam("nav", { nav: state.activeNav, woTab: state.activeWoTab, woSub: state.activeWoSub, plate: activeV ? activeV.plate : (state.activeNav === "history" ? state.historyPlate : "") });
    const main = $("sw-main");
    switch (state.activeNav) {
      case "kanban": renderKanban(main); break;
      case "history": renderHistory(main); break;
      case "performance": renderPerformance(main); break;
      case "simulator": renderSimulator(main); break;
      case "booking": renderBooking(main); break;
      case "knowledge": renderKnowledge(main); break;
      case "cs": renderCsLibrary(main); break;
      case "aidict": renderAiDict(main); break;
      case "warroom": renderWarRoom(main); break;
      case "workorder": renderWorkOrder(main); break;
      default: renderKanban(main);
    }
    renderDrawer();
  }

  // ===== 1. SA 管理看板 (1:1 p-09.png) =====
  function renderKanban(container) {
    const clk = formatClock();
    const visible = getVisibleVehicles();
    const anprList = state.vehicles.filter((v) => v.anprIn);

    const cols = [
      { key: "noshow", title: "失約" },
      { key: "booked", title: "預約未入" },
      { key: "waiting", title: "等候接待" },
      { key: "service", title: "保修" },
      { key: "ready", title: "待交" }
    ];

    const colHtml = cols.map((col) => {
      let list = visible.filter((v) => v.stage === col.key);
      if (col.key === "service") {
        // Green cards pinned to top (p-39 rule)
        list = [...list].sort((a, b) => (a.cardColor === "green" ? -1 : b.cardColor === "green" ? 1 : 0));
      }
      if (col.key === "ready" && state.readyFilter === "today") {
        list = list.slice(0, 1);
      }

      const readyToggle = col.key === "ready"
        ? `<div style="display:inline-flex;align-items:center;gap:5px;margin-left:4px;">
            <button id="btn-ready-toggle" class="switch-track ${state.readyFilter === "all" ? "is-all" : ""}" style="width:30px;height:15px;" title="切換當日／全部待交">
              <span class="switch-thumb" style="width:11px;height:11px;${state.readyFilter === "all" ? "transform:translateX(15px)" : ""}"></span>
            </button>
            <span style="font-size:11.5px;color:#6b7280;font-weight:500;">${state.readyFilter === "all" ? "全部" : "當日"}</span>
          </div>`
        : "";

      return `
        <section class="kb-col">
          <div class="kb-col-head">
            <div class="kb-col-title-wrap">
              <span>${col.title}</span>
              ${readyToggle}
            </div>
            <span class="kb-col-badge">${list.length}</span>
          </div>
          <div class="kb-col-body">
            ${list.map(renderKanbanCard).join("")}
          </div>
        </section>
      `;
    }).join("");

    container.innerHTML = `
      <div class="kb-wrap">
        <div class="kb-subbar">
          <div class="kb-clock-box">
            <span class="kb-clock">${clk.time}</span>
            <span class="kb-date">${clk.date}</span>
          </div>
          <div class="kb-anpr-bar" title="連結車辨系統：藍底=預約車、白底=自來車，點入即開工單">
            <span class="kb-anpr-arrows">»</span>
            ${anprList.map((v) => `
              <button class="anpr-chip ${v.isBooked ? "is-booked" : ""}" data-anpr-id="${v.id}">${esc(v.plate)}</button>
            `).join("")}
          </div>
        </div>
        <div class="kb-grid">${colHtml}</div>
      </div>
    `;

    container.querySelectorAll(".kb-card").forEach((card) => {
      card.onclick = () => {
        state.drawerVehicleId = card.getAttribute("data-vid");
        renderDrawer();
      };
    });
    container.querySelectorAll(".anpr-chip").forEach((chip) => {
      chip.onclick = () => {
        openWorkOrder(chip.getAttribute("data-anpr-id"), "intake");
      };
    });
    const rt = $("btn-ready-toggle");
    if (rt) {
      rt.onclick = () => {
        state.readyFilter = state.readyFilter === "all" ? "today" : "all";
        renderKanban(container);
      };
    }
  }

  function renderKanbanCard(v) {
    const colorCls = v.cardColor && v.cardColor !== "white" ? `c-${v.cardColor}` : "";
    const bookedIco = v.isBooked ? ico("cal", 14) : ico("walk", 14);
    const stayIco = v.isInShop ? ico("coffee", 14) : ico("key", 14);
    const firIco = v.hasFIR ? `<div title="FIR / RR">${ico("wrenchRed", 14)}</div>` : "";
    const showSa = v.saLabel ? `<span class="kb-sa-tag">${esc(v.saLabel)}</span>` : "";
    const showEm = v.isEM ? `<span class="kb-em-badge">EM</span>` : "";
    const previsitMini =
      !state.customerCleanMode && (v.stage === "booked" || v.stage === "waiting")
        ? `<span class="kb-previsit-mini">★ 戰前卡</span>`
        : "";

    return `
      <article class="kb-card ${colorCls}" data-vid="${v.id}">
        <div class="kb-card-meta">
          <span>${esc(v.timeLabel)}</span>
          <span>${esc(v.woNo)}</span>
        </div>
        <div class="kb-card-mid">
          <div class="kb-card-plate">${esc(v.plate)}</div>
          <div class="kb-card-icons-right">
            <div class="kb-icon-row">${bookedIco}${stayIco}</div>
            ${firIco}
          </div>
        </div>
        ${(showEm || showSa || previsitMini) ? `
          <div class="kb-card-foot">
            <div>${showEm}${showSa}</div>
            <div>${previsitMini}</div>
          </div>
        ` : ""}
      </article>
    `;
  }

  // ===== Slide-over Vehicle Detail Panel (1:1 p-39 left panel) + 30s Pre-Visit Card =====
  function renderDrawer() {
    const drawer = $("vehicle-drawer");
    const backdrop = $("drawer-backdrop");
    if (!state.drawerVehicleId) {
      drawer.classList.add("hidden");
      backdrop.classList.add("hidden");
      drawer.setAttribute("aria-hidden", "true");
      return;
    }
    const v = getVehicleById(state.drawerVehicleId);
    if (!v) { closeDrawer(); return; }
    if (state._examFlags) {
      markFlagList(state._examFlags.drawerOpened, v.plate);
      emitExam("drawer_open", { plate: v.plate, cardColor: v.cardColor });
    }

    const sa = getActiveSa();
    const profile = getProfile(sa.personality);
    const focusKey = v.primaryFocus || "default";
    const openingLine = profile.previsitLines[focusKey] || profile.previsitLines.default;
    const hasPendingAddon = v.midAddons.some((a) => a.status === "pending");

    drawer.classList.remove("hidden");
    backdrop.classList.remove("hidden");
    drawer.setAttribute("aria-hidden", "false");

    drawer.innerHTML = `
      <div class="vd-header">
        <div class="vd-top-row">
          <div>
            <div class="vd-plate">${esc(v.plate)}</div>
            <div style="display:flex;gap:6px;margin-top:6px;color:#374151;">
              ${v.isBooked ? ico("cal", 15) : ico("walk", 15)}
              ${v.isInShop ? ico("coffee", 15) : ico("key", 15)}
              ${v.hasFIR ? ico("wrenchRed", 15) : ""}
            </div>
          </div>
          <div style="text-align:right;">
            <span class="vd-status-pill">${stageLabel(v.stage)}</span>
            <div class="vd-times">預入 ${esc(v.timeLabel.split(" ")[0])}<br/>預交 ${esc(v.etaTime)}</div>
          </div>
        </div>
      </div>

      <div class="vd-info-list">
        <div><strong>工單號碼：</strong>${esc(v.woNo)}</div>
        <div><strong>車主：</strong>${esc(v.ownerName)}　${esc(v.phone)}</div>
        <div><strong>車型：</strong>${esc(v.year)} ${esc(v.model)}（${fmtMoney(v.mileage)} KM）</div>
        <div><strong>作業：</strong>${esc(v.serviceType)}</div>
        <div><strong>專員：</strong>${esc(v.saLabel || sa.name)}　<strong>技師：</strong>${esc(v.techName)}</div>
      </div>

      ${!state.customerCleanMode ? `
        <div style="padding:10px 14px;border-bottom:1px solid #e5e7eb;">
          <div class="previsit-card" style="margin:0;">
            <div class="pv-head">
              <span class="pv-badge">★ 30 秒戰前卡</span>
              <span class="pv-style">${esc(profile.name)}（${esc(profile.quadrant)}）</span>
            </div>
            <div class="pv-grid">
              <div><span class="pv-k">前次工單需求：</span>${esc(v.lastWoRequest)}</div>
              <div><span class="pv-k">未結待修建議：</span>${esc(v.deferredAdvice)}</div>
              <div><span class="pv-k">廠內接待備註：</span>${esc(v.customerNote)}</div>
            </div>
            <div class="pv-script">
              <div class="pv-script-lbl">建議開場白</div>
              <div class="pv-script-txt">「${esc(openingLine)}」</div>
            </div>
          </div>
        </div>
      ` : ""}

      <div class="vd-action-grid-2">
        <button class="vd-tile-btn" id="vd-act-resched">${ico("cal", 20)}<span>預約改期</span></button>
        <button class="vd-tile-btn" id="vd-act-focus">${ico("doc", 20)}<span>重點推販案件</span></button>
      </div>
      <div class="vd-action-grid-3">
        <button class="vd-tile-btn" data-wo-tab="intake">${ico("car", 20)}<span>入廠接待</span></button>
        <button class="vd-tile-btn" data-wo-tab="order">${ico("doc", 20)}<span>工單開立</span></button>
        <button class="vd-tile-btn" data-wo-tab="cost">${ico("dollar", 20)}<span>費用確認</span></button>
        <button class="vd-tile-btn" data-wo-tab="confirm">${ico("checkBox", 20)}<span>工單確認</span></button>
        <button class="vd-tile-btn ${hasPendingAddon ? "is-highlight" : ""}" data-wo-tab="midreport">${ico("doc", 20)}<span>中間報告${hasPendingAddon ? " ●" : ""}</span></button>
        <button class="vd-tile-btn" data-wo-tab="delivery">${ico("bag", 20)}<span>交車說明</span></button>
      </div>
    `;

    $("vd-act-resched").onclick = () => { closeDrawer(); state.activeNav = "booking"; render(); };
    $("vd-act-focus").onclick = () => { closeDrawer(); state.historyPlate = v.plate; state.activeNav = "history"; render(); };
    drawer.querySelectorAll("[data-wo-tab]").forEach((btn) => {
      btn.onclick = () => openWorkOrder(v.id, btn.getAttribute("data-wo-tab"));
    });
  }

  function closeDrawer() {
    state.drawerVehicleId = null;
    renderDrawer();
  }

  function openWorkOrder(vehicleId, tab) {
    state.drawerVehicleId = null;
    state.activeWoId = vehicleId;
    state.activeWoTab = tab || "intake";
    state.activeWoSub = null;
    state.activeNav = "workorder";
    render();
  }

  // ===== 2. 車輛歷史 (1:1 p-20.png) =====
  function renderHistory(container) {
    const v = getVehicleByPlate(state.historyPlate) || state.vehicles[0];
    const plate = v ? v.plate : state.historyPlate;
    if (state._examFlags) markFlagList(state._examFlags.historyViewed, plate);
    const parts = DATA.PERIODIC_PARTS_MAP[plate] || DATA.DEFAULT_PERIODIC_PARTS;

    const historyEvents = [
      { date: "2026.12.29", type: v.serviceType.includes("定保") ? "定期保養" : "一般修理", km: fmtMoney(v.mileage) + " KM", wo: v.woNo, plant: "示範服務廠", open: true },
      { date: "2026.06.18", type: "定期保養", km: fmtMoney(Math.max(5000, v.mileage - 10000)) + " KM", wo: "SIM901", plant: "示範服務廠", open: false },
      { date: "2025.12.04", type: "定期保養", km: fmtMoney(Math.max(5000, v.mileage - 20000)) + " KM", wo: "SIM902", plant: "示範服務廠", open: false },
      { date: "2025.06.30", type: "板金", km: fmtMoney(Math.max(5000, v.mileage - 24000)) + " KM", wo: "SIM903", plant: "示範服務廠", open: false },
      { date: "2025.01.15", type: "定期保養", km: fmtMoney(Math.max(5000, v.mileage - 30000)) + " KM", wo: "SIM904", plant: "示範服務廠", open: false },
      { date: "2024.07.20", type: "一般修理", km: fmtMoney(Math.max(5000, v.mileage - 35000)) + " KM", wo: "SIM905", plant: "示範服務廠", open: false }
    ];

    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="hist-back">←</button>
            <span class="sw-page-title">${esc(plate)}</span>
            <span class="sw-page-sub">車輛歷史</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="hist-search" class="hist-search-input" type="text" placeholder="搜尋其他車歷（可用小寫）" value="" />
            <button id="hist-acc-btn" class="top-black-btn">配件安裝</button>
            <button id="hist-owner-btn" class="hist-person-btn" title="其他車主車歷（空心=無其他車主）">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#111" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20c0-3.8 3.1-6 7-6s7 2.2 7 6"/></svg>
            </button>
          </div>
        </div>

        <div class="sw-page-body">
          <div class="hist-card">
            <div class="hist-card-head" id="hist-basic-toggle">
              <span>基本資料</span>
              <span>${state.historyBasicOpen ? "▲" : "▼"}</span>
            </div>
            ${state.historyBasicOpen ? `
              <div class="hist-basic-grid">
                <div><strong>車主姓名：</strong>${esc(v.ownerName)}</div>
                <div><strong>聯絡電話：</strong>${esc(v.phone)}</div>
                <div><strong>車型年份：</strong>${esc(v.year)} ${esc(v.model)}</div>
                <div><strong>車身號碼：</strong>SIMVIN00000000001</div>
                <div><strong>引擎號碼：</strong>SIM-ENG0001</div>
                <div><strong>目前里程：</strong>${fmtMoney(v.mileage)} KM</div>
              </div>
            ` : ""}
          </div>

          <div class="hist-card">
            <div style="font-size:13px;font-weight:700;color:#111827;">週期性零件</div>
            <div class="periodic-16-grid">
              ${parts.map((p, idx) => `
                <div class="p16-tile ${p.date ? "has-rec" : "no-rec"}" data-pidx="${idx}">
                  <div class="p16-top">
                    ${ico(p.icon === "tire" ? "tire" : p.icon === "brakepad" ? "chassis" : "engine", 24)}
                    <div class="p16-name">${esc(p.name)}</div>
                  </div>
                  <div class="p16-bot">
                    ${p.date ? `<div>${esc(p.date)}</div><div>${esc(p.km)}</div>` : ""}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="hist-timeline">
            ${historyEvents.map((ev) => `
              <div class="ht-item" data-ht-wo="${esc(ev.wo)}">
                <div class="ht-date">${ev.date}</div>
                <div class="ht-line"><span class="ht-dot"></span></div>
                <div class="ht-type">${ev.type}</div>
                <div>${ev.km}</div>
                <div>${ev.wo}</div>
                <div>${ev.plant}</div>
                <div class="${ev.open ? "ht-status-open" : "ht-status-done"}">${ev.open ? "未結清" : "已結清"}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    $("hist-back").onclick = () => { state.activeNav = "kanban"; render(); };
    $("hist-basic-toggle").onclick = () => { state.historyBasicOpen = !state.historyBasicOpen; if (state.historyBasicOpen && state._examFlags) { markFlagList(state._examFlags.historyBasicOpened, plate); emitExam("history_basic", { plate }); } renderHistory(container); };
    $("hist-acc-btn").onclick = () => showToast(`${plate} 配件安裝紀錄：原廠行車紀錄器、全車隔熱紙（示意）`);
    $("hist-owner-btn").onclick = () => showToast(`${plate} 無其他車主車歷紀錄`);
    $("hist-search").onkeydown = (e) => {
      if (e.key === "Enter" && e.target.value.trim()) {
        const found = getVehicleByPlate(e.target.value);
        if (found) {
          state.historyPlate = found.plate;
          renderHistory(container);
        } else {
          showToast("找不到該車號，請嘗試 TST-1001 或 TST-1002");
        }
      }
    };
    container.querySelectorAll(".p16-tile").forEach((t) => {
      t.onclick = () => {
        const p = parts[Number(t.getAttribute("data-pidx"))];
        showToast(p.date ? `${p.name}：上次更換 ${p.date}（${p.km}）` : `${p.name}：尚無更換紀錄`);
      };
    });
    container.querySelectorAll(".ht-item").forEach((item) => {
      item.onclick = () => openWorkOrder(v.id, "order");
    });
  }

  // ===== 3. 實績管理 (1:1 p-12.png MBIS 據點實績管理) =====
  function renderPerformance(container) {
    const tabs = [
      { id: "ops", label: "營運業績" },
      { id: "parts", label: "重點零件銷售" },
      { id: "periodic", label: "週期零件實施率" },
      { id: "em", label: "EM明細" }
    ];

    let tableHtml = "";
    if (state.perfTab === "ops") {
      const renderOpsTable = (tbl) => `
        <table class="mbis-table">
          <thead>
            <tr>
              <th rowspan="2" style="width:90px;"></th>
              ${tbl.groups.map((g) => `<th colspan="2">${g}</th>`).join("")}
            </tr>
            <tr>
              ${tbl.groups.map(() => `<th class="sub-head">據點</th><th class="sub-head">本社</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${tbl.rows.map((r) => `
              <tr>
                <td class="row-head">${r.label}</td>
                ${r.vals.map((val) => `<td>${val}</td>`).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
      tableHtml = renderOpsTable(DATA.MBIS_OPS_TABLES.table1) + renderOpsTable(DATA.MBIS_OPS_TABLES.table2);
    } else if (state.perfTab === "parts") {
      const rows = [
        ["輪胎（條）", "10", "160", "200", "80%", "80%"],
        ["電瓶（顆）", "5", "90", "120", "75%", "75%"],
        ["前／後煞車來令片（組）", "3", "70", "100", "70%", "75%"],
        ["化學品套餐（組）", "15", "300", "400", "75%", "80%"],
        ["空調活性碳濾網（片）", "12", "240", "300", "80%", "80%"],
        ["雨刷橡皮（組）", "10", "180", "200", "90%", "80%"]
      ];
      tableHtml = `
        <table class="mbis-table">
          <thead>
            <tr><th>重點零件項目</th><th>當日（據點）</th><th>當月（據點）</th><th>目標</th><th>據點推進率</th><th>本社平均</th></tr>
          </thead>
          <tbody>
            ${rows.map((r) => `<tr><td class="row-head" style="width:200px;text-align:left;padding-left:14px;">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td><strong>${r[4]}</strong></td><td>${r[5]}</td></tr>`).join("")}
          </tbody>
        </table>
      `;
    } else if (state.perfTab === "periodic") {
      const rows = [
        ["機油濾清器", "95%", "95%"],
        ["煞車油（2年/4萬）", "70%", "75%"],
        ["電瓶（3年）", "60%", "65%"],
        ["輪胎（胎紋達標）", "55%", "60%"],
        ["空調濾網（1年/2萬）", "80%", "75%"],
        ["雨刷橡皮", "75%", "70%"]
      ];
      tableHtml = `
        <table class="mbis-table">
          <thead><tr><th>週期零件類別</th><th>據點實施率</th><th>本社平均實施率</th></tr></thead>
          <tbody>
            ${rows.map((r) => `<tr><td class="row-head" style="width:220px;text-align:left;padding-left:14px;">${r[0]}</td><td><strong>${r[1]}</strong></td><td>${r[2]}</td></tr>`).join("")}
          </tbody>
        </table>
      `;
    } else {
      tableHtml = `
        <table class="mbis-table">
          <thead><tr><th>日期</th><th>車號</th><th>車型</th><th>預約時間</th><th>實際完工</th><th>接待專員</th><th>EM 達標</th></tr></thead>
          <tbody>
            <tr><td>2026/12/29</td><td>TST-1005</td><td>COROLLA CROSS</td><td>13:35</td><td>14:20（45分）</td><td>服務專員陳培愷</td><td>達標</td></tr>
            <tr><td>2026/12/29</td><td>TST-1008</td><td>RAV4 2.0</td><td>10:00</td><td>10:42（42分）</td><td>服務專員陳培愷</td><td>達標</td></tr>
            <tr><td>2026/12/29</td><td>TST-1010</td><td>TOWN ACE</td><td>09:15</td><td>09:58（43分）</td><td>服務專員沈詩涵</td><td>達標</td></tr>
          </tbody>
        </table>
      `;
    }

    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="perf-back">←</button>
            <span class="sw-page-title">據點實績管理</span>
            <span class="sw-page-sub">示範保修站</span>
          </div>
          <span style="font-size:12px;color:#6b7280;">連動 MBIS 營運實績（示意資料）</span>
        </div>
        <div class="sw-underline-tabs">
          ${tabs.map((t) => `<button class="sw-utab ${state.perfTab === t.id ? "active" : ""}" data-ptab="${t.id}">${t.label}</button>`).join("")}
        </div>
        <div class="sw-page-body">${tableHtml}</div>
      </div>
    `;

    $("perf-back").onclick = () => { state.activeNav = "kanban"; render(); };
    container.querySelectorAll("[data-ptab]").forEach((b) => {
      b.onclick = () => { state.perfTab = b.getAttribute("data-ptab"); renderPerformance(container); };
    });
  }

  // ===== 4. 模擬功能 (Quick Maintenance Estimator) =====
  function renderSimulator(container) {
    const selected = DATA.CATALOG_ITEMS.filter((i) => state.simSelectedCodes.includes(i.code));
    const total = selected.reduce((sum, i) => sum + i.price, 0);

    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="sim-back">←</button>
            <span class="sw-page-title">模擬功能</span>
            <span class="sw-page-sub">定保與週期零件快速估價試算</span>
          </div>
          <button id="sim-clear" class="top-black-btn">清除試算</button>
        </div>
        <div class="sw-page-body">
          <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:14px;">
            <div class="hist-card">
              <div style="font-weight:700;margin-bottom:10px;">點選要加入試算的項目</div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
                ${DATA.CATALOG_ITEMS.map((item) => {
                  const on = state.simSelectedCodes.includes(item.code);
                  return `
                    <div class="wo-like-card" style="cursor:pointer;border:${on ? "2px solid #111" : "1px solid #e5e7eb"};" data-sim-code="${item.code}">
                      <div style="flex:1;">
                        <div style="font-weight:700;font-size:13px;">${esc(item.name)}</div>
                        <div style="font-size:11.5px;color:#6b7280;margin-top:2px;">${esc(item.cat)}｜零件 $${fmtMoney(item.partPrice)} / 工資 $${fmtMoney(item.laborPrice)}</div>
                      </div>
                      <div style="font-weight:800;font-size:14px;">$${fmtMoney(item.price)}</div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
            <div class="hist-card" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="font-weight:700;margin-bottom:10px;">估價試算明細（${selected.length} 項）</div>
                ${selected.length ? selected.map((s) => `
                  <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f0f0f0;font-size:13px;">
                    <span>${esc(s.name)}</span><strong>$${fmtMoney(s.price)}</strong>
                  </div>
                `).join("") : `<div style="color:#6b7280;font-size:13px;">請於左側點選項目</div>`}
              </div>
              <div class="wo-total-black-bar">
                <span>預估金額合計</span>
                <span>$ ${fmtMoney(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    $("sim-back").onclick = () => { state.activeNav = "kanban"; render(); };
    $("sim-clear").onclick = () => { state.simSelectedCodes = []; renderSimulator(container); };
    container.querySelectorAll("[data-sim-code]").forEach((el) => {
      el.onclick = () => {
        const code = el.getAttribute("data-sim-code");
        if (state.simSelectedCodes.includes(code)) state.simSelectedCodes = state.simSelectedCodes.filter((c) => c !== code);
        else state.simSelectedCodes.push(code);
        renderSimulator(container);
      };
    });
  }

  // ===== 5. 預約確認 / 迎賓明細 (1:1 p-13 & p-14 SRA002) =====
  function renderBooking(container) {
    const clk = formatClock();
    const isConfirm = state.bookingSubTab === "confirm";

    const filterHtml = isConfirm
      ? `
        <div class="sra-filter-card">
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
            <span>搜尋條件</span><span>▲</span>
          </div>
          <div class="sra-filter-row">
            <div class="sra-field"><label>專員</label><select><option>服務專員陳培愷</option><option>全部</option></select></div>
            <div class="sra-field"><label>來源</label><select><option>全部</option><option>電話預約</option><option>App預約</option></select></div>
            <div class="sra-field"><label>對象</label><select><option>全部</option><option>定保</option></select></div>
            <div class="sra-field"><label>入廠狀態</label><select><option>全部</option><option>未入廠</option><option>已入廠</option></select></div>
          </div>
          <div class="sra-legend-row">
            <div class="sra-field" style="width:240px;">
              <label>預約入廠日</label>
              <input type="text" class="green-line" value="${clk.isoDate}" />
            </div>
            <div style="display:flex;align-items:center;gap:16px;">
              <span class="sra-swatch"><span class="sra-box-pink"></span>需預約確認</span>
              <span class="sra-swatch"><span class="sra-box-lav"></span>App/網路預約工單</span>
              <button class="top-black-btn" id="sra-search-btn">${ico("search", 13)} 搜尋</button>
            </div>
          </div>
        </div>
      `
      : `
        <div class="sra-filter-card">
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
            <span>搜尋條件</span><span>▲</span>
          </div>
          <div style="display:grid;grid-template-columns:1.2fr 0.8fr auto 0.8fr 0.8fr auto;gap:12px;align-items:end;margin-top:10px;">
            <div class="sra-field"><label>預約入廠日</label><input type="text" class="green-line" value="${clk.isoDate}" /></div>
            <div class="sra-field"><label>時段</label><select><option>全天</option><option>上午</option><option>下午</option></select></div>
            <div style="padding-bottom:6px;color:#6b7280;">或</div>
            <div class="sra-field"><label>時段起</label><select><option>請選擇</option><option>08:30</option><option>13:00</option></select></div>
            <div class="sra-field"><label>時段迄</label><select><option>請選擇</option><option>12:00</option><option>17:30</option></select></div>
            <button class="top-black-btn" id="sra-search-btn">${ico("search", 13)} 搜尋</button>
          </div>
          <div style="margin-top:10px;font-size:12.5px;">
            <label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" /> 隱藏已入廠</label>
          </div>
        </div>
      `;

    const tableHtml = isConfirm
      ? `
        <table class="sra-table">
          <thead>
            <tr>
              <th>已入廠</th><th>車號</th><th>工單號碼</th><th>預入時間</th><th>預約改期</th>
              <th>類別</th><th>專員</th><th>聯絡人</th><th>聯絡電話</th><th>確認結果</th><th>儲存</th>
            </tr>
          </thead>
          <tbody>
            ${state.bookings.map((b, idx) => `
              <tr>
                <td>${b.checkedIn ? "✓" : `<button class="top-black-btn" style="padding:3px 7px;font-size:11px;" data-checkin="${idx}">完成報到</button>`}</td>
                <td class="${b.needConfirm ? "sra-plate-pink" : b.appBooking ? "sra-plate-lav" : ""}">${esc(b.plate)}</td>
                <td><span class="sra-wo-link" data-b-plate="${esc(b.plate)}">${esc(b.woNo)}</span></td>
                <td>${esc(b.time)}</td>
                <td>${ico("cal", 15)}</td>
                <td>${esc(b.type)}</td>
                <td>${esc(b.sa)}</td>
                <td>${esc(b.contact)}</td>
                <td>${esc(b.phone)}</td>
                <td>
                  <select data-b-status="${idx}" style="border:1px solid #d1d5db;padding:4px 6px;border-radius:2px;">
                    ${["請選擇", "已確認", "改期", "取消", "未接"].map((opt) => `<option value="${opt}" ${b.status === opt ? "selected" : ""}>${opt}</option>`).join("")}
                  </select>
                </td>
                <td><button style="border:none;background:none;color:#111;" data-b-save="${idx}" title="儲存確認結果">${ico("save", 16)}</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `
      : `
        <table class="sra-table">
          <thead>
            <tr>
              <th>已入廠</th><th>預入時間</th><th>預約改期</th><th>接待專員</th><th>車號</th>
              <th>車主</th><th>聯絡電話</th><th>類別</th><th>入廠原因</th>
            </tr>
          </thead>
          <tbody>
            ${state.bookings.map((b, idx) => `
              <tr>
                <td>${b.checkedIn ? "✓" : `<button class="top-black-btn" style="padding:3px 7px;font-size:11px;" data-checkin="${idx}">完成報到</button>`}</td>
                <td>${esc(b.time)}</td>
                <td>${ico("cal", 15)}</td>
                <td>${esc(b.sa)}</td>
                <td><span class="sra-wo-link" data-b-plate="${esc(b.plate)}">${esc(b.plate)}</span></td>
                <td>${esc(b.contact)}</td>
                <td>${esc(b.phone)}</td>
                <td>${esc(b.type)}</td>
                <td style="text-align:left;max-width:260px;">${esc(b.reason || "定期保養")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;

    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="bk-back">←</button>
            <span class="sw-page-title">預約查詢與通知 (SRA002)</span>
          </div>
        </div>
        <div class="sw-underline-tabs">
          <button class="sw-utab ${isConfirm ? "active" : ""}" data-bk-sub="confirm">預約確認</button>
          <button class="sw-utab ${!isConfirm ? "active" : ""}" data-bk-sub="welcome">迎賓明細</button>
        </div>
        <div class="sw-page-body">
          ${filterHtml}
          ${tableHtml}
        </div>
      </div>
    `;

    $("bk-back").onclick = () => { state.activeNav = "kanban"; render(); };
    container.querySelectorAll("[data-bk-sub]").forEach((b) => {
      b.onclick = () => { state.bookingSubTab = b.getAttribute("data-bk-sub"); renderBooking(container); };
    });
    const sb = $("sra-search-btn");
    if (sb) sb.onclick = () => showToast("已更新今日預約清單");

    container.querySelectorAll("[data-b-status]").forEach((sel) => {
      sel.onchange = () => {
        const idx = Number(sel.getAttribute("data-b-status"));
        state.bookings[idx].status = sel.value;
        if (sel.value === "已確認") state.bookings[idx].needConfirm = false;
      };
    });
    container.querySelectorAll("[data-b-save]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-b-save"));
        showToast(`已儲存 ${state.bookings[idx].plate} 確認結果：${state.bookings[idx].status}`);
        renderBooking(container);
      };
    });
    container.querySelectorAll("[data-checkin]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-checkin"));
        const bk = state.bookings[idx];
        bk.checkedIn = true;
        bk.status = "已確認";
        bk.needConfirm = false;
        const veh = getVehicleByPlate(bk.plate);
        if (veh && (veh.stage === "booked" || veh.stage === "noshow")) {
          veh.stage = "waiting";
          veh.anprIn = true;
        }
        showToast(`${bk.plate} 完成報到！已自動移至 SA 看板「等候接待」`);
        renderBooking(container);
      };
    });
    container.querySelectorAll("[data-b-plate]").forEach((lnk) => {
      lnk.onclick = () => {
        const v = getVehicleByPlate(lnk.getAttribute("data-b-plate"));
        if (v) openWorkOrder(v.id, "intake");
      };
    });
  }

  // ===== 6. 商品知識專區 (1:1 p-15.png) =====
  function renderKnowledge(container) {
    const tabKeys = ["tire", "battery", "chem", "periodic"];
    const cur = DATA.PRODUCT_KNOWLEDGE[state.knowledgeTab] || DATA.PRODUCT_KNOWLEDGE.tire;

    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="kn-back">←</button>
            <span class="sw-page-title">商品知識專區</span>
          </div>
        </div>
        <div class="sw-underline-tabs">
          ${tabKeys.map((k) => `
            <button class="sw-utab ${state.knowledgeTab === k ? "active" : ""}" data-kntab="${k}">${esc(DATA.PRODUCT_KNOWLEDGE[k].label)}</button>
          `).join("")}
        </div>
        <div class="sw-page-body">
          <div class="sw-folder-card">
            ${cur.items.map((it, idx) => `
              <div class="sw-folder-row ${it.type === "doc" ? "is-doc" : ""}" data-kn-idx="${idx}">
                ${it.type === "folder" ? ico("folder", 17) : ico("doc", 16)}
                <span>${esc(it.title)}</span>
              </div>
              ${state.knowledgeOpenIdx === idx ? `<div class="sw-folder-detail">${esc(it.body)}</div>` : ""}
            `).join("")}
          </div>
        </div>
      </div>
    `;

    $("kn-back").onclick = () => { state.activeNav = "kanban"; render(); };
    container.querySelectorAll("[data-kntab]").forEach((b) => {
      b.onclick = () => { state.knowledgeTab = b.getAttribute("data-kntab"); state.knowledgeOpenIdx = 0; renderKnowledge(container); };
    });
    container.querySelectorAll("[data-kn-idx]").forEach((row) => {
      row.onclick = () => {
        const i = Number(row.getAttribute("data-kn-idx"));
        state.knowledgeOpenIdx = state.knowledgeOpenIdx === i ? -1 : i;
        renderKnowledge(container);
      };
    });
  }

  // ===== 7. CS 圖書館 (1:1 p-16.png) =====
  function renderCsLibrary(container) {
    const curTab = DATA.CS_LIBRARY_TABS.find((t) => t.id === state.csTab) || DATA.CS_LIBRARY_TABS[0];
    const q = state.csSearch.trim();
    const list = q
      ? curTab.items.filter((i) => i.title.includes(q) || i.body.includes(q))
      : curTab.items;

    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="cs-back">←</button>
            <span class="sw-page-title">CS 圖書館</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <div class="psd-input-wrap" style="padding:5px 10px;width:240px;">
              ${ico("search", 14)}
              <input id="cs-search-input" type="text" placeholder="關鍵字搜尋" value="${esc(state.csSearch)}" />
            </div>
            <button id="cs-reset-btn" class="top-black-btn">重設查詢</button>
          </div>
        </div>
        <div class="sw-underline-tabs">
          ${DATA.CS_LIBRARY_TABS.map((t) => `
            <button class="sw-utab ${state.csTab === t.id ? "active" : ""}" data-cstab="${t.id}">${esc(t.label)}</button>
          `).join("")}
        </div>
        <div class="sw-page-body">
          <div class="sw-folder-card">
            ${list.map((it, idx) => `
              <div class="sw-folder-row" data-cs-idx="${idx}">
                ${ico("folder", 17)}
                <span>${esc(it.title)}</span>
              </div>
              ${state.csOpenIdx === idx ? `<div class="sw-folder-detail">${esc(it.body)}</div>` : ""}
            `).join("")}
          </div>
          <div class="cs-red-notice">CS圖書館資料僅供內部使用，嚴禁透過任何形式外流</div>
        </div>
      </div>
    `;

    $("cs-back").onclick = () => { state.activeNav = "kanban"; render(); };
    $("cs-search-input").oninput = (e) => { state.csSearch = e.target.value; renderCsLibrary(container); };
    $("cs-reset-btn").onclick = () => { state.csSearch = ""; renderCsLibrary(container); };
    container.querySelectorAll("[data-cstab]").forEach((b) => {
      b.onclick = () => { state.csTab = b.getAttribute("data-cstab"); state.csOpenIdx = 0; renderCsLibrary(container); };
    });
    container.querySelectorAll("[data-cs-idx]").forEach((row) => {
      row.onclick = () => {
        const i = Number(row.getAttribute("data-cs-idx"));
        state.csOpenIdx = state.csOpenIdx === i ? -1 : i;
        renderCsLibrary(container);
      };
    });
  }

  // ===== 8. AI智典 (1:1 p-17 & p-18 Dual-Column Knowledge) =====
  function renderAiDict(container) {
    const samples = [
      "車主自備機油要怎麼註記與提醒保固？",
      "中間報告綠卡轉待修怎麼操作？",
      "油電車 12V 電瓶沒電前有前兆嗎？",
      "iPad 一直轉圈圈或跳字串截斷怎麼排除？"
    ];

    const robotSvg = `<svg viewBox="0 0 36 36" width="34" height="34"><circle cx="18" cy="18" r="17" fill="#e8f3ff" stroke="#90caf9"/><rect x="10" y="13" width="16" height="12" rx="4" fill="#fff" stroke="#1e88e5" stroke-width="1.6"/><circle cx="14.5" cy="19" r="1.6" fill="#1e88e5"/><circle cx="21.5" cy="19" r="1.6" fill="#1e88e5"/><path d="M18 8v5" stroke="#f59e0b" stroke-width="2"/><circle cx="18" cy="8" r="2" fill="#f59e0b"/></svg>`;

    container.innerHTML = `
      <div class="aidict-wrap">
        <div class="aidict-blue-head">
          <div style="display:flex;align-items:center;gap:12px;">
            <button class="sw-back-btn" id="ai-back" style="color:#fff;">←</button>
            <span class="aidict-blue-title">AI智典</span>
          </div>
          <div class="aidict-head-icons">
            <button class="aidict-circle-icon" id="ai-menu-btn" title="歷史紀錄">≡</button>
            <button class="aidict-circle-icon" id="ai-help-btn" title="提問說明">?</button>
          </div>
        </div>
        <div class="aidict-subbar">
          <span>▸ 結構化提問範例(年份+車名+部位+現象或是問題描述+預期需求)</span>
        </div>
        <div class="aidict-chat-area" id="ai-chat-area">
          ${state.aiMessages.map((m) => {
            if (m.greeting) {
              return `<div style="display:flex;align-items:center;gap:10px;">${robotSvg}<div style="background:#f3f4f6;padding:10px 14px;border-radius:8px;font-size:13.5px;">${esc(m.text)}</div></div>`;
            }
            if (m.role === "user") {
              return `<div style="align-self:flex-end;background:#1e88e5;color:#fff;padding:9px 14px;border-radius:8px;font-size:13.5px;max-width:70%;">${esc(m.text)}</div>`;
            }
            return `
              <div class="aidict-dual-grid">
                <div class="aidict-col-box">
                  <div style="display:flex;gap:10px;align-items:flex-start;">
                    <div style="flex-shrink:0;">${robotSvg}</div>
                    <div style="font-size:13px;line-height:1.65;white-space:pre-line;">${esc(m.internal)}</div>
                  </div>
                  <div class="aidict-col-tag">內部售後知識回答區</div>
                </div>
                <div class="aidict-col-box">
                  <div style="display:flex;gap:10px;align-items:flex-start;">
                    <div style="flex-shrink:0;">${robotSvg}</div>
                    <div style="font-size:13px;line-height:1.65;white-space:pre-line;">
                      <div style="color:#6b7280;font-size:11.5px;margin-bottom:6px;">&lt;【注意】本回覆由AI模型產生，可能包含錯誤資訊。建議在使用這些內容進行決策前，請務必進行人工確認。&gt;</div>
                      ${esc(m.external)}
                    </div>
                  </div>
                  <div class="aidict-col-tag">AI 外部知識回答區</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
        <div style="padding:6px 16px;background:#fafafa;border-top:1px solid #f0f0f0;display:flex;gap:6px;flex-wrap:wrap;">
          ${samples.map((s) => `<button class="wo-remind-pill" style="border:1px solid #d1d5db;cursor:pointer;" data-ai-q="${esc(s)}">${esc(s)}</button>`).join("")}
        </div>
        <div class="aidict-input-bar">
          <button class="aidict-mic-btn" title="語音輸入（模擬）">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
          </button>
          <input id="ai-input" class="aidict-input" type="text" placeholder="請輸入您的問題" />
          <button id="ai-send" class="aidict-send-btn">填完送出</button>
        </div>
      </div>
    `;

    function askAi(q) {
      const text = String(q || "").trim();
      if (!text) return;
      state.aiMessages.push({ role: "user", text });
      const hit = DATA.AIDICT_ANSWERS.find((a) => a.keywords.some((k) => text.includes(k)));
      state.aiMessages.push({
        role: "bot",
        internal: hit
          ? hit.internal
          : "一、內部規範查詢結果\n目前題庫已收錄「自備機油」「中報綠卡轉待修」「油電車電瓶」「iPad 轉圈與截斷排除」等常見規範，請點選上方快速範例或輸入關鍵字查詢。",
        external: hit
          ? hit.external
          : "【提問意圖摘要】您想查詢服務廠內部作業或車輛知識。\n\n結論先行：建議依照「年份＋車名＋部位＋現象＋預期需求」結構提問，可獲得最精準的處置步驟。"
      });
      renderAiDict(container);
      const area = $("ai-chat-area");
      if (area) area.scrollTop = area.scrollHeight;
    }

    $("ai-back").onclick = () => { state.activeNav = "kanban"; render(); };
    $("ai-menu-btn").onclick = () => showToast("對話紀錄已保存於本次模擬");
    $("ai-help-btn").onclick = () => showToast("格式：年份+車名+部位+現象+預期需求");
    $("ai-send").onclick = () => askAi($("ai-input").value);
    $("ai-input").onkeydown = (e) => { if (e.key === "Enter") askAi(e.target.value); };
    container.querySelectorAll("[data-ai-q]").forEach((b) => {
      b.onclick = () => askAi(b.getAttribute("data-ai-q"));
    });
  }

  // ===== 9. 第 8 項：專員戰情室 ★ (Preserved Verbatim) =====
  function renderWarRoom(container) {
    const sa = getActiveSa();
    const profile = getProfile(sa.personality);

    container.innerHTML =
      '<div class="wr-hero">' +
        "<div>" +
          "<h2>★ 專員戰情室 × AI Coach 2.0</h2>" +
          "<p>目前登入：" + sa.name + "｜風格：" + profile.name + "（" + profile.quadrant + "）</p>" +
        "</div>" +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<button class="sw-btn-outline" id="btn-wr-back-kanban" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.35);">回 SA 看板操作中報</button>' +
        "</div>" +
      "</div>" +
      '<div class="sub-tabs">' +
        '<button class="sub-tab wr-tab' + (state.warRoomTab === "radar" ? " active" : "") + '" data-wr-tab="radar">Tab A｜我的六類雷達與三層漏斗</button>' +
        '<button class="sub-tab wr-tab' + (state.warRoomTab === "quiz" ? " active" : "") + '" data-wr-tab="quiz">Tab B｜3 分鐘銷售人格測驗（DISC 兩軸）</button>' +
        '<button class="sub-tab wr-tab' + (state.warRoomTab === "manager" ? " active" : "") + '" data-wr-tab="manager">Tab C｜廠長輔導看板' + (state.scope === "all" ? "（全廠權限已開）" : "（預覽）") + "</button>" +
      "</div>" +
      '<div class="page-scroll" id="wr-body"></div>';

    $("btn-wr-back-kanban").addEventListener("click", () => {
      state.activeNav = "kanban";
      render();
    });
    container.querySelectorAll("[data-wr-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.warRoomTab = btn.getAttribute("data-wr-tab");
        renderWarRoom(container);
      });
    });

    const body = $("wr-body");
    if (state.warRoomTab === "radar") renderWarRoomRadar(body, sa);
    else if (state.warRoomTab === "quiz") renderWarRoomQuiz(body, sa);
    else renderWarRoomManager(body);
  }

  function renderWarRoomRadar(body, sa) {
    const opp = sa.funnel.opportunities;
    const pitch = sa.funnel.pitched;
    const close = sa.funnel.closed;
    const pitchRate = opp > 0 ? Math.round((pitch / opp) * 100) : 0;
    const closeRate = pitch > 0 ? Math.round((close / pitch) * 100) : 0;

    // Build Live SVG 6-Category Radar with 70% dashed redline
    const cx = 175, cy = 155, maxR = 108;
    const cats = DATA.CATEGORIES;
    const angleFor = (i) => (-Math.PI / 2) + (i * 2 * Math.PI) / cats.length;
    const pt = (r, i) => [cx + r * Math.cos(angleFor(i)), cy + r * Math.sin(angleFor(i))];

    const gridPolys = [25, 50, 75, 100].map((pct) => {
      const pts = cats.map((_, i) => pt((pct / 100) * maxR, i).join(",")).join(" ");
      return '<polygon points="' + pts + '" fill="none" stroke="#E5E7EB" stroke-width="1"/>';
    }).join("");

    const redlinePts = cats.map((_, i) => pt(0.7 * maxR, i).join(",")).join(" ");
    const dataPts = cats.map((c, i) => pt(((sa.scores[c] || 0) / 100) * maxR, i).join(",")).join(" ");

    const axesAndLabels = cats.map((c, i) => {
      const [x2, y2] = pt(maxR, i);
      const [lx, ly] = pt(maxR + 28, i);
      const val = sa.scores[c] || 0;
      const isWeak = val < 70;
      return (
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#D1D5DB" stroke-width="1"/>' +
        '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" dominant-baseline="middle" font-size="12" font-weight="800" fill="' + (isWeak ? "#DC2626" : "#111827") + '">' +
          c + " " + val + "%" +
        "</text>"
      );
    }).join("");

    const dots = cats.map((c, i) => {
      const val = sa.scores[c] || 0;
      const [dx, dy] = pt((val / 100) * maxR, i);
      return '<circle cx="' + dx + '" cy="' + dy + '" r="5" fill="' + (val < 70 ? "#DC2626" : "#22804D") + '" stroke="#fff" stroke-width="1.5"/>';
    }).join("");

    body.innerHTML =
      '<div class="wr-grid-2">' +
        '<div class="card-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<h3 style="margin:0;">個人六類實績雷達（紅虛線＝70% 門檻）</h3>' +
            '<span style="font-size:12px;color:#DC2626;font-weight:800;">紅點＝低於 70% 優先補強</span>' +
          "</div>" +
          '<div style="display:flex;justify-content:center;">' +
            '<svg viewBox="0 0 350 310" width="350" height="300">' +
              gridPolys +
              '<polygon points="' + redlinePts + '" fill="none" stroke="#DC2626" stroke-width="2" stroke-dasharray="5,4"/>' +
              '<polygon points="' + dataPts + '" fill="rgba(34,128,77,0.22)" stroke="#22804D" stroke-width="2.5"/>' +
              axesAndLabels + dots +
            "</svg>" +
          "</div>" +
        "</div>" +

        '<div class="card-box">' +
          "<h3>個人三層銷售漏斗（連動真實 SW 工單與中報）</h3>" +
          '<p style="font-size:12.5px;color:#6B7280;margin:0 0 12px;">去「SA看板 → 點綠卡 TST-1002 → ⑤ 中間報告」處理追加項目，顧客簽名後儲存，這裡的數字會即時跳動！</p>' +
          '<div class="funnel-step">' +
            '<div style="display:flex;justify-content:space-between;"><strong>① 銷售機會（達週期零件／技師追加）</strong><strong>' + opp + " 筆</strong></div>" +
            '<div class="funnel-bar-track"><div class="funnel-bar-fill" style="width:100%;background:#0F2B26;"></div></div>' +
          "</div>" +
          '<div class="funnel-step">' +
            '<div style="display:flex;justify-content:space-between;"><strong>② 開口率 ＝ 工單加入／中報說明 ÷ 機會</strong><strong style="color:#D97706;">' + pitchRate + "%（" + pitch + " / " + opp + "）</strong></div>" +
            '<div class="funnel-bar-track"><div class="funnel-bar-fill" style="width:' + Math.min(100, pitchRate) + '%;background:#B49B57;"></div></div>' +
          "</div>" +
          '<div class="funnel-step">' +
            '<div style="display:flex;justify-content:space-between;"><strong>③ 成交率 ＝ 確認結帳 ÷ 開口</strong><strong style="color:#22804D;">' + closeRate + "%（" + close + " / " + pitch + "）</strong></div>" +
            '<div class="funnel-bar-track"><div class="funnel-bar-fill" style="width:' + Math.min(100, closeRate) + '%;background:#22804D;"></div></div>' +
          "</div>" +
          '<div style="background:#E8F5EE;border:1px solid #A7F3D0;border-radius:8px;padding:10px 12px;font-size:13px;color:#0F2B26;">' +
            "<strong>AI Coach 2.0 建議課堂練習重點：</strong>" + sa.aiCoachFocus +
          "</div>" +
        "</div>" +
      "</div>";
  }

  function renderWarRoomQuiz(body, sa) {
    // Compute live (x, y) from answered questions
    let sumX = 0, sumY = 0, answered = 0;
    DATA.QUIZ_QUESTIONS.forEach((q) => {
      const idx = state.quizAnswers[q.id];
      if (idx !== null && idx !== undefined) {
        sumX += q.options[idx].dx;
        sumY += q.options[idx].dy;
        answered++;
      }
    });

    // Map [-4, 4] to SVG coordinate (cx=160, cy=145, scale=26)
    const dotX = 160 + sumX * 26;
    const dotY = 145 - sumY * 26; // +Y is top (主動推薦)

    let inferredKey = sa.personality;
    if (answered > 0) {
      if (sumX >= 0 && sumY >= 0) inferredKey = "advisor";
      else if (sumX < 0 && sumY >= 0) inferredKey = "driver";
      else if (sumX < 0 && sumY < 0) inferredKey = "guardian";
      else inferredKey = "steady";
    }
    const inferred = getProfile(inferredKey);

    body.innerHTML =
      '<div class="wr-grid-2">' +
        "<div>" +
          '<div style="background:#FBF6E8;border:1px solid #E5D4A0;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:13px;color:#7A6326;">' +
            "<strong>3 分鐘服務廠情境題（免外購授權）：</strong>每題 4 個選項都是合理話術、沒有對錯。點選你最直覺的做法，右邊座標點會即時移動並自動同步所有戰前卡與小抄！" +
          "</div>" +
          DATA.QUIZ_QUESTIONS.map((q) =>
            '<div class="quiz-q-card">' +
              '<div style="font-size:12px;font-weight:800;color:#22804D;margin-bottom:4px;">' + q.scene + "</div>" +
              '<div style="font-weight:800;margin-bottom:6px;">' + q.prompt + "</div>" +
              q.options.map((opt, idx) =>
                '<button class="quiz-opt' + (state.quizAnswers[q.id] === idx ? " selected" : "") + '" data-q="' + q.id + '" data-opt="' + idx + '">' + opt.label + "</button>"
              ).join("") +
            "</div>"
          ).join("") +
        "</div>" +

        '<div class="card-box" style="position:sticky;top:0;">' +
          "<h3>DISC 兩軸即時落點（已答 " + answered + " / 4 題）</h3>" +
          '<div style="display:flex;justify-content:center;">' +
            '<svg viewBox="0 0 320 290" width="320" height="280">' +
              // 4 Quadrant backgrounds
              '<rect x="30" y="25" width="130" height="120" fill="#FEF3C7" opacity="0.55"/>' +
              '<rect x="160" y="25" width="130" height="120" fill="#DCFCE7" opacity="0.6"/>' +
              '<rect x="30" y="145" width="130" height="120" fill="#FFE4E6" opacity="0.5"/>' +
              '<rect x="160" y="145" width="130" height="120" fill="#E0E7FF" opacity="0.55"/>' +
              // Axes
              '<line x1="30" y1="145" x2="290" y2="145" stroke="#374151" stroke-width="2"/>' +
              '<line x1="160" y1="25" x2="160" y2="265" stroke="#374151" stroke-width="2"/>' +
              // Axis titles
              '<text x="160" y="15" text-anchor="middle" font-size="12" font-weight="800" fill="#0F2B26">▲ 主動推進</text>' +
              '<text x="160" y="282" text-anchor="middle" font-size="12" font-weight="800" fill="#0F2B26">▼ 傾聽配合</text>' +
              '<text x="16" y="145" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2B26">關係</text>' +
              '<text x="305" y="145" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2B26">數據</text>' +
              // Quadrant labels
              '<text x="95" y="50" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400E">熱情推進型</text>' +
              '<text x="225" y="50" text-anchor="middle" font-size="12.5" font-weight="800" fill="#166534">專業顧問型</text>' +
              '<text x="95" y="250" text-anchor="middle" font-size="12.5" font-weight="800" fill="#9F1239">貼心守護型</text>' +
              '<text x="225" y="250" text-anchor="middle" font-size="12.5" font-weight="800" fill="#3730A3">穩健執行型</text>' +
              // Live Dot
              '<circle cx="' + dotX + '" cy="' + dotY + '" r="11" fill="#0F2B26" stroke="#B49B57" stroke-width="3"/>' +
              '<text x="' + dotX + '" y="' + (dotY - 16) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2B26">你</text>' +
            "</svg>" +
          "</div>" +
          '<div style="background:#0F2B26;color:#fff;border-radius:10px;padding:12px 14px;margin-top:8px;">' +
            '<div style="font-size:12px;color:#F3D57C;font-weight:800;">即時判型結果（已自動套用至所有戰前卡與小抄）</div>' +
            '<div style="font-size:18px;font-weight:900;margin:4px 0;">' + inferred.name + "（" + inferred.quadrant + "）</div>" +
            '<div style="font-size:12.5px;color:#D1FAE5;">' + inferred.axisHint + "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    body.querySelectorAll("[data-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-q");
        const optIdx = Number(btn.getAttribute("data-opt"));
        state.quizAnswers[qid] = optIdx;
        // Recompute & sync immediately to active SA!
        let sx = 0, sy = 0;
        DATA.QUIZ_QUESTIONS.forEach((q) => {
          const i = state.quizAnswers[q.id];
          if (i !== null && i !== undefined) {
            sx += q.options[i].dx;
            sy += q.options[i].dy;
          }
        });
        const newType = (sx >= 0 && sy >= 0) ? "advisor" : (sx < 0 && sy >= 0) ? "driver" : (sx < 0 && sy < 0) ? "guardian" : "steady";
        sa.personality = newType;
        syncChrome();
        renderWarRoomQuiz(body, sa);
        showToast("已同步你的風格為「" + getProfile(newType).name + "」，所有戰前卡與小抄已即時更新！");
      });
    });
  }

  function renderWarRoomManager(body) {
    body.innerHTML =
      '<div style="background:#0F2B26;color:#fff;border-radius:10px;padding:12px 16px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
        "<div>" +
          '<strong style="color:#F3D57C;">🛡 防線機制：系統層遮罩名次・只看輔導不公開排名</strong>' +
          '<div style="font-size:12.5px;color:#D1FAE5;margin-top:2px;">綠燈 ≥80%｜黃燈 70–79%｜紅燈 &lt;70%（沿用 SW 頂部「全廠預約」權限）</div>' +
        "</div>" +
        '<label style="display:inline-flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;background:rgba(255,255,255,0.12);padding:8px 12px;border-radius:8px;">' +
          '<input type="checkbox" id="chk-only-red"' + (state.managerOnlyRed ? " checked" : "") + " /> 僅看紅燈 &lt;70% 弱項" +
        "</label>" +
      "</div>" +
      '<div class="sw-table-wrap">' +
        '<table class="sw-table">' +
          "<thead><tr><th>專員（不排高低名次）</th><th>銷售風格</th>" +
            DATA.CATEGORIES.map((c) => "<th>" + c + "</th>").join("") +
            "<th>2027 AI Coach 課堂建議重點</th></tr></thead>" +
          "<tbody>" +
            state.sas.map((sa) => {
              const p = getProfile(sa.personality);
              return (
                "<tr>" +
                  '<td class="left"><strong>' + sa.name + "</strong></td>" +
                  "<td>" + p.name + "</td>" +
                  DATA.CATEGORIES.map((c) => {
                    const v = sa.scores[c];
                    const cls = v >= 80 ? "tl-green" : v >= 70 ? "tl-yellow" : "tl-red";
                    if (state.managerOnlyRed && v >= 70) return '<td style="color:#D1D5DB;">—</td>';
                    return '<td><span class="tl-badge ' + cls + '">' + v + "%</span></td>";
                  }).join("") +
                  '<td class="left" style="font-size:12.5px;">' + sa.aiCoachFocus + "</td>" +
                "</tr>"
              );
            }).join("") +
          "</tbody>" +
        "</table>" +
      "</div>";

    $("chk-only-red").addEventListener("change", (e) => {
      state.managerOnlyRed = e.target.checked;
      renderWarRoomManager(body);
    });
  }


  // ===== 10. Full 6-Tab Work Order Flow (1:1 p-25 ~ p-44) =====
  function renderWorkOrder(container) {
    const v = getVehicleById(state.activeWoId) || state.vehicles[0];
    state.activeWoId = v.id;

    // Sub-views (環車檢查 p-28 / 服務項目 p-33 / 商品型錄 p-35)
    if (state.activeWoSub === "walkaround") { renderWoWalkaround(container, v); return; }
    if (state.activeWoSub === "services") { renderWoServices(container, v); return; }
    if (state.activeWoSub === "catalog") { renderWoCatalog(container, v); return; }

    const clk = formatClock();
    const tabs = [
      { id: "intake", label: "入廠接待", icon: "car" },
      { id: "order", label: "工單開立", icon: "doc" },
      { id: "cost", label: "費用說明", icon: "dollar" },
      { id: "confirm", label: "工單確認", icon: "checkBox" },
      { id: "midreport", label: "中間報告", icon: "doc" },
      { id: "delivery", label: "交車說明", icon: "bag" }
    ];

    container.innerHTML = `
      <div class="wo-shell">
        <div class="wo-top-bar">
          <div class="wo-top-left">
            <button class="wo-home-btn" id="wo-go-home" title="回到 SA 管理看板">${ico("home", 18)}</button>
            <span class="wo-plate-h">${esc(v.plate)}</span>
            <span class="wo-no-h">(工單：${esc(v.woNo)}) ${esc(v.serviceType)}</span>
            <span class="wo-clock-h">${clk.time}</span>
            <span class="wo-date-h">${clk.date}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="wo-sc-btn is-outline" id="wo-open-services">服務項目</button>
            <button class="wo-sc-btn is-outline" id="wo-open-catalog">商品型錄</button>
            <button class="wo-sc-btn is-outline" id="wo-toggle-clean">${state.customerCleanMode ? "返回專員畫面" : "給客人看"}</button>
          </div>
        </div>
        <div class="wo-tabs-bar">
          ${tabs.map((t) => `
            <button class="wo-tab-btn ${state.activeWoTab === t.id ? "active" : ""}" data-wotab="${t.id}">
              ${ico(t.icon, 14)}<span>${t.label}</span>
            </button>
          `).join("")}
        </div>
        <div class="wo-body" id="wo-body"></div>
      </div>
    `;

    $("wo-go-home").onclick = () => { state.activeNav = "kanban"; render(); };
    $("wo-open-services").onclick = () => { state.activeWoSub = "services"; renderWorkOrder(container); };
    $("wo-open-catalog").onclick = () => { state.activeWoSub = "catalog"; renderWorkOrder(container); };
    $("wo-toggle-clean").onclick = () => { state.customerCleanMode = !state.customerCleanMode; render(); };
    container.querySelectorAll("[data-wotab]").forEach((b) => {
      b.onclick = () => { state.activeWoTab = b.getAttribute("data-wotab"); renderWorkOrder(container); };
    });

    const body = $("wo-body");
    switch (state.activeWoTab) {
      case "intake": renderWoIntake(body, v); break;
      case "order": renderWoOrder(body, v); break;
      case "cost": renderWoCost(body, v); break;
      case "confirm": renderWoConfirm(body, v); break;
      case "midreport": renderWoMidReport(body, v); break;
      case "delivery": renderWoDelivery(body, v); break;
      default: renderWoIntake(body, v);
    }
  }

  // ----- Tab 1: 入廠接待 (1:1 p-25.png) -----
  function renderWoIntake(body, v) {
    if (state._examFlags) markFlagList(state._examFlags.intakeVisited, v.plate);
    const col1 = ["預約車已入廠", "洗車", "自備機油", "指定技師"];
    const col2 = ["原廠踏墊", "洗車券", "剩油帶回"];
    const col3 = ["異常踏墊", "車內吸塵", "舊品確認"];

    const cbHtml = (arr) => arr.map((lbl) => `
      <label style="display:flex;align-items:center;gap:8px;padding:7px 0;font-size:13px;cursor:pointer;">
        <input type="checkbox" data-note-cb="${lbl}" ${v.notesChecked.includes(lbl) ? "checked" : ""} />
        <span>${lbl}</span>
      </label>
    `).join("");

    body.innerHTML = `
      <div class="wo-card">
        <div style="display:grid;grid-template-columns:1fr 1fr auto auto;gap:14px;align-items:end;margin-bottom:14px;">
          <div class="sra-field"><label>作業類別</label><select><option>一般維修</option><option>定期保養</option><option>板噴作業</option></select></div>
          <div class="sra-field"><label>工作內容</label><select><option>${esc(v.serviceType)}</option><option>請選擇</option><option>定期保養</option><option>一般修理</option></select></div>
          <div class="wo-seg-group">
            ${["在廠", "離場", "取送"].map((st) => `<button class="wo-seg-btn ${v.stayType === st ? "active" : ""}" data-stay="${st}">${st}</button>`).join("")}
          </div>
          <div class="wo-seg-group">
            ${["RR", "FIR", "檢診"].map((tg) => `<button class="wo-seg-btn ${v.checkTags.includes(tg) ? "active" : ""}" data-ctag="${tg}">${tg}</button>`).join("")}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:auto 160px 1fr;gap:18px;align-items:end;">
          <div>
            <div style="font-size:11px;color:#6b7280;margin-bottom:4px;">油量</div>
            <div class="wo-seg-group">
              ${["E", "1/4", "1/2", "3/4", "F"].map((lv) => `<button class="wo-seg-btn ${v.oilLevel === lv ? "active" : ""}" data-oil="${lv}">${lv}</button>`).join("")}
            </div>
          </div>
          <div class="sra-field">
            <label>里程數</label>
            <input id="wo-mileage" type="number" value="${v.mileage}" />
          </div>
          <div class="sra-field">
            <label>顧客需求</label>
            <input id="wo-req" type="text" value="${esc(v.customerRequest)}" />
          </div>
        </div>
      </div>

      <div class="wo-card">
        <div style="font-weight:700;font-size:13px;margin-bottom:10px;">檢診註記</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-bottom:10px;">
          <div class="sra-field"><label>現象</label><input type="text" placeholder="請輸入顧客反映現象" /></div>
          <div class="sra-field"><label>原因</label><input type="text" placeholder="技師查修原因" /></div>
          <div class="sra-field"><label>處理方式</label><input type="text" placeholder="處置方式" /></div>
        </div>
        <div class="sra-field" style="max-width:460px;"><label>其他</label><input type="text" placeholder="其他補充說明" /></div>
      </div>

      <div class="wo-card" style="display:grid;grid-template-columns:1fr 1fr 1fr 160px;gap:14px;align-items:center;">
        <div>${cbHtml(col1)}</div>
        <div>${cbHtml(col2)}</div>
        <div>${cbHtml(col3)}</div>
        <div id="wo-open-walkaround" style="text-align:center;cursor:pointer;padding:6px;border:1px dashed #d1d5db;border-radius:4px;" title="點擊進入環車檢查">
          <svg viewBox="0 0 90 150" width="78" height="128">
            <rect x="20" y="14" width="50" height="122" rx="22" fill="#f9fafb" stroke="#6b7280" stroke-width="1.6"/>
            <rect x="27" y="42" width="36" height="24" rx="5" fill="#e5e7eb" stroke="#9ca3af"/>
            <rect x="28" y="96" width="34" height="18" rx="4" fill="#e5e7eb" stroke="#9ca3af"/>
            <ellipse cx="18" cy="38" rx="4" ry="12" fill="#9ca3af"/><ellipse cx="72" cy="38" rx="4" ry="12" fill="#9ca3af"/>
            <ellipse cx="18" cy="112" rx="4" ry="12" fill="#9ca3af"/><ellipse cx="72" cy="112" rx="4" ry="12" fill="#9ca3af"/>
          </svg>
          <div style="font-size:11px;color:#374151;font-weight:700;">點此環車檢查</div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;">
        <button id="wo-save-intake" class="top-black-btn">✓ 暫存資料</button>
        <button id="wo-next-order" class="top-black-btn">下一步：工單開立 →</button>
      </div>
    `;

    body.querySelectorAll("[data-stay]").forEach((b) => {
      b.onclick = () => { v.stayType = b.getAttribute("data-stay"); v.isInShop = v.stayType === "在廠"; renderWoIntake(body, v); };
    });
    body.querySelectorAll("[data-ctag]").forEach((b) => {
      b.onclick = () => {
        const tg = b.getAttribute("data-ctag");
        if (v.checkTags.includes(tg)) v.checkTags = v.checkTags.filter((x) => x !== tg);
        else v.checkTags.push(tg);
        v.hasFIR = v.checkTags.includes("FIR") || v.checkTags.includes("RR");
        renderWoIntake(body, v);
      };
    });
    body.querySelectorAll("[data-oil]").forEach((b) => {
      b.onclick = () => { v.oilLevel = b.getAttribute("data-oil"); renderWoIntake(body, v); };
    });
    body.querySelectorAll("[data-note-cb]").forEach((cb) => {
      cb.onchange = () => {
        const lbl = cb.getAttribute("data-note-cb");
        if (cb.checked && !v.notesChecked.includes(lbl)) v.notesChecked.push(lbl);
        if (!cb.checked) v.notesChecked = v.notesChecked.filter((x) => x !== lbl);
      };
    });
    const syncMileage = (e) => { const n = Number(e.target.value); if (!Number.isNaN(n) && e.target.value !== "") v.mileage = n; };
    $("wo-mileage").oninput = syncMileage;
    $("wo-mileage").onchange = syncMileage;
    const syncReq = (e) => { v.customerRequest = e.target.value; };
    $("wo-req").oninput = syncReq;
    $("wo-req").onchange = syncReq;
    $("wo-open-walkaround").onclick = () => { state.activeWoSub = "walkaround"; renderWorkOrder($("sw-main")); };
    $("wo-save-intake").onclick = () => {
      v._intakeSaved = true;
      if (v.stage === "booked" || v.stage === "noshow") v.stage = "waiting";
      emitExam("intake_save", { plate: v.plate });
      showToast(`已暫存 ${v.plate} 入廠接待資料`);
    };
    $("wo-next-order").onclick = () => { state.activeWoTab = "order"; renderWorkOrder($("sw-main")); };
  }

  // ----- Sub-view: 環車檢查 (1:1 p-28.png) -----
  function renderWoWalkaround(container, v) {
    const pts = [
      { id: "ft", x: 135, y: 18 }, { id: "fl", x: 74, y: 42 }, { id: "fr", x: 196, y: 42 },
      { id: "hood", x: 135, y: 66 }, { id: "ml", x: 64, y: 148 }, { id: "mr", x: 206, y: 148 },
      { id: "roof", x: 135, y: 155 }, { id: "rl", x: 64, y: 245 }, { id: "rr", x: 206, y: 245 },
      { id: "bt", x: 135, y: 318 }
    ];
    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="wa-back">←</button>
            <span class="sw-page-title">${esc(v.plate)}</span>
            <span class="sw-page-sub">環車檢查</span>
          </div>
          <button id="wa-ok" class="top-black-btn">✓ 確定</button>
        </div>
        <div class="sw-page-body" style="display:grid;grid-template-columns:1fr 1fr;gap:18px;">
          <div class="hist-card" style="display:flex;flex-direction:column;align-items:center;">
            <label style="align-self:flex-end;font-size:13px;display:flex;align-items:center;gap:6px;margin-bottom:8px;">
              <input id="wa-good" type="checkbox" ${state.walkaroundGood ? "checked" : ""} /> 車況良好
            </label>
            <div style="position:relative;width:270px;height:350px;">
              <svg viewBox="0 0 270 350" width="270" height="350">
                <rect x="70" y="25" width="130" height="296" rx="52" fill="#fafafa" stroke="#9ca3af" stroke-width="2"/>
                <rect x="88" y="95" width="94" height="58" rx="12" fill="#e5e7eb" stroke="#9ca3af"/>
                <rect x="92" y="232" width="86" height="44" rx="10" fill="#e5e7eb" stroke="#9ca3af"/>
                <ellipse cx="64" cy="88" rx="9" ry="26" fill="#9ca3af"/><ellipse cx="206" cy="88" rx="9" ry="26" fill="#9ca3af"/>
                <ellipse cx="64" cy="256" rx="9" ry="26" fill="#9ca3af"/><ellipse cx="206" cy="256" rx="9" ry="26" fill="#9ca3af"/>
              </svg>
              ${pts.map((p) => {
                const on = !!state.walkaroundChecks[p.id];
                return `<button data-wapt="${p.id}" style="position:absolute;left:${p.x - 11}px;top:${p.y - 11}px;width:22px;height:22px;border:1.5px solid ${on ? "#dc2626" : "#374151"};background:${on ? "#dc2626" : "#fff"};color:#fff;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;border-radius:2px;">${on ? "✓" : ""}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="hist-card">
            <div style="font-weight:700;margin-bottom:10px;">入廠原有傷痕拍照紀錄（非強制，避免交車爭議）</div>
            <div style="height:220px;background:#f3f4f6;border:1px solid #d1d5db;display:flex;align-items:center;justify-content:center;color:#6b7280;margin-bottom:12px;">
              右前保桿細微擦傷（示意照片預覽）
            </div>
            <div style="display:flex;gap:10px;">
              <div style="width:90px;height:70px;background:#e5e7eb;display:flex;align-items:center;justify-content:center;font-size:11px;">照片 1</div>
              <div style="width:90px;height:70px;background:#e5e7eb;display:flex;align-items:center;justify-content:center;font-size:11px;">照片 2</div>
              <button id="wa-cam" style="width:90px;height:70px;border:1px solid #9ca3af;background:#fff;font-size:12px;font-weight:700;">＋ 拍照</button>
            </div>
          </div>
        </div>
      </div>
    `;
    $("wa-back").onclick = () => { state.activeWoSub = null; renderWorkOrder(container); };
    $("wa-ok").onclick = () => { state.activeWoSub = null; showToast("環車檢查已儲存並回傳系統"); renderWorkOrder(container); };
    $("wa-cam").onclick = () => showToast("已模擬新增一張環車傷痕照片");
    $("wa-good").onchange = (e) => {
      state.walkaroundGood = e.target.checked;
      if (state.walkaroundGood) state.walkaroundChecks = {};
      renderWoWalkaround(container, v);
    };
    container.querySelectorAll("[data-wapt]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-wapt");
        state.walkaroundChecks[id] = !state.walkaroundChecks[id];
        state.walkaroundGood = false;
        renderWoWalkaround(container, v);
      };
    });
  }

  // ----- Tab 2: 工單開立 (1:1 p-29, p-30, p-31) -----
  function renderWoOrder(body, v) {
    const total = v.workItems.reduce((s, i) => s + Number(i.price || 0), 0);
    const likes = DATA.CATALOG_ITEMS.slice(0, 3);

    body.innerHTML = `
      <div class="wo-card">
        <div class="wo-reminder-row">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="wo-points-pill">使用人點數：320</span>
            <div class="psd-input-wrap" style="padding:4px 8px;width:170px;">
              ${ico("search", 13)}<input type="text" placeholder="請輸入手機號碼" value="${esc(v.phone)}" />
            </div>
            <button id="wo-pts-btn" class="top-black-btn" style="padding:6px 10px;">和泰POINTS查詢</button>
            <span style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:#15803d;font-weight:700;border:1px solid #16a34a;padding:3px 7px;border-radius:3px;">Hotai Pay 已綁定中信卡</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="wo-remind-pill">知心老友享特定零件85折</span>
            <span class="wo-remind-pill">定保週期提醒</span>
          </div>
        </div>
      </div>

      <div class="wo-shortcut-bar">
        <span style="font-weight:700;font-size:13.5px;">本次作業</span>
        <div class="wo-sc-btns">
          <button class="wo-sc-btn" data-sc="script">商品說明</button>
          <button class="wo-sc-btn" data-sc="auto">自動推薦</button>
          <button class="wo-sc-btn" data-sc="edit">推薦修改</button>
          <button class="wo-sc-btn" data-sc="safety">安全健診</button>
          <button class="wo-sc-btn" data-sc="ac">冷氣健診</button>
          <button class="wo-sc-btn" data-sc="other">其他</button>
          <button class="wo-sc-btn is-blue" data-sc="periodic">週期性零件</button>
        </div>
      </div>

      <div>
        ${v.workItems.map((it, idx) => `
          <div class="wo-line-card">
            ${it.noStock ? `<span class="wo-nostock-badge">無庫存</span>` : ""}
            <div style="text-align:center;font-weight:700;color:#6b7280;"><span class="wo-line-sub">商品別</span>${esc(it.cat || "A")}</div>
            <div><span class="wo-line-sub">${esc(it.code)}</span><strong>${esc(it.name)}</strong></div>
            <div><span class="wo-line-sub">整備</span><select style="border:none;background:transparent;font-size:12.5px;"><option>有費</option><option>免費</option></select></div>
            <div><span class="wo-line-sub">數量</span>${it.qty || 1}</div>
            <div><span class="wo-line-sub">折數</span>1</div>
            <div><span class="wo-line-sub">單價</span>${fmtMoney(it.price)}</div>
            <div><span class="wo-line-sub">工資</span>${it.cat === "工資" ? fmtMoney(it.price) : ""}</div>
            <div><span class="wo-line-sub">零件</span>${it.cat !== "工資" ? fmtMoney(it.price) : ""}</div>
            <button style="border:none;background:none;color:#6b7280;" data-del-item="${idx}" title="刪除項目">${ico("trash", 15)}</button>
          </div>
        `).join("")}
      </div>

      <div style="margin-top:14px;">
        <div style="font-size:12.5px;font-weight:700;color:#374151;">您可能喜歡...</div>
        <div class="wo-like-grid">
          ${likes.map((lk) => `
            <div class="wo-like-card">
              <div class="wo-toyota-mark">TOYOTA</div>
              <div style="flex:1;">
                <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${esc(lk.name)}</div>
                <div style="display:flex;justify-content:space-between;font-size:12px;color:#4b5563;"><span>零件售價</span><strong>${fmtMoney(lk.partPrice)}</strong></div>
                <div style="display:flex;justify-content:space-between;font-size:12px;color:#4b5563;margin-bottom:8px;"><span>工資</span><strong>${lk.laborPrice ? fmtMoney(lk.laborPrice) : "-"}</strong></div>
                <button class="wo-sc-btn is-outline" style="width:100%;padding:5px;" data-add-like="${lk.code}">＋ 加入</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="wo-total-black-bar">
        <span>^</span>
        <span>金額合計　$ ${fmtMoney(total)}</span>
      </div>
      <div class="wo-card" style="display:grid;grid-template-columns:repeat(3,1fr) auto;gap:14px;align-items:end;margin-top:0;">
        <div class="sra-field"><label>工資折數</label><input type="text" value="1" /></div>
        <div class="sra-field"><label>零件折數</label><input type="text" value="1" /></div>
        <div class="sra-field"><label>油料折數</label><input type="text" value="1" /></div>
        <button id="wo-order-save" class="top-black-btn">✓ 暫存資料</button>
      </div>
    `;

    function addItemOnce(item) {
      if (v.workItems.some((x) => x.code === item.code)) {
        showToast(`「${item.name}」已在工單中`);
        return;
      }
      v.workItems.push({ code: item.code, name: item.name, cat: item.cat || "A", qty: 1, price: item.price });
      showToast(`已加入：${item.name}`);
      renderWoOrder(body, v);
    }

    $("wo-pts-btn").onclick = () => showToast("已查詢使用人和泰 POINTS：目前可用 320 點");
    $("wo-order-save").onclick = () => {
      v._orderSaved = true;
      emitExam("order_save", { plate: v.plate });
      showToast(`已暫存 ${v.plate} 工單內容`);
    };
    body.querySelectorAll("[data-del-item]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.getAttribute("data-del-item"));
        const removed = v.workItems[idx];
        if (removed && removed.code === "HSWL01") emitExam("mistake", { plate: v.plate, msg: `誤刪定保主工項：${removed.name}` });
        v.workItems.splice(idx, 1);
        renderWoOrder(body, v);
      };
    });
    body.querySelectorAll("[data-add-like]").forEach((b) => {
      b.onclick = () => {
        const it = DATA.CATALOG_ITEMS.find((x) => x.code === b.getAttribute("data-add-like"));
        if (it) addItemOnce(it);
      };
    });
    body.querySelectorAll("[data-sc]").forEach((b) => {
      b.onclick = () => {
        const sc = b.getAttribute("data-sc");
        if (sc === "script") { state.activeNav = "knowledge"; render(); }
        else if (sc === "auto") {
          v._autoRecommended = true;
          emitExam("order_auto", { plate: v.plate });
          const rec = (v._recommendedItems || []).concat([
            { code: "08823-80012", name: "定保週期自動推薦：煞車油更換", cat: "N", qty: 1, price: 1120 }
          ]);
          let added = 0;
          rec.forEach((item) => {
            if (!v.workItems.some((x) => x.code === item.code)) {
              v.workItems.push(Object.assign({}, item));
              added += 1;
            }
          });
          showToast(added ? ("已帶入 " + added + " 項定保套餐與週期性零件") : "推薦項目已在工單中");
          renderWoOrder(body, v);
        }
        else if (sc === "safety") addItemOnce({ code: "HTE031", name: "免費安全健診", cat: "工資", price: 0 });
        else if (sc === "ac") addItemOnce({ code: "HTT117", name: "冷氣健診", cat: "工資", price: 0 });
        else if (sc === "other") addItemOnce({ code: "12099", name: "其他檢查作業 (12099)", cat: "工資", price: 0 });
        else if (sc === "periodic") { state.historyPlate = v.plate; state.activeNav = "history"; render(); }
        else showToast("已開啟推薦套餐修改模式");
      };
    });
  }

  // ----- Sub-view: 服務項目 (1:1 p-33.png) -----
  function renderWoServices(container, v) {
    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="srv-back">←</button>
            <span class="sw-page-title">${esc(v.plate)}</span>
            <span class="sw-page-sub">服務項目</span>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="top-black-btn">套餐類別</button>
            <button class="top-black-btn">服務項目種類</button>
          </div>
        </div>
        <div class="sw-page-body" style="display:grid;grid-template-columns:230px 1fr;gap:14px;">
          <div class="hist-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <button id="srv-import" class="top-black-btn">匯入</button>
              <button id="srv-clear" style="border:none;background:none;color:#6b7280;font-size:12.5px;">清除</button>
            </div>
            <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;">待匯入 <span style="background:#dc2626;color:#fff;border-radius:99px;padding:1px 7px;font-size:11px;">${state.serviceCart.length}</span></div>
            ${state.serviceCart.map((c) => `<div style="padding:7px 0;border-bottom:1px solid #f0f0f0;font-size:12.5px;">${esc(c.name)}</div>`).join("") || `<div style="font-size:12px;color:#9ca3af;">尚未勾選項目</div>`}
          </div>
          <div class="hist-card" style="padding:0;">
            <table class="sra-table">
              <thead><tr><th style="width:60px;">加入</th><th style="width:100px;">套餐編號</th><th style="text-align:left;">套餐名稱</th><th style="width:100px;">金額</th></tr></thead>
              <tbody>
                ${DATA.SERVICE_PACKAGES.map((pkg) => {
                  const checked = state.serviceCart.some((c) => c.code === pkg.code);
                  return `
                    <tr style="background:${checked ? "#eef6ff" : "#fff"};">
                      <td><input type="checkbox" data-pkg="${pkg.code}" ${checked ? "checked" : ""} /></td>
                      <td>${esc(pkg.code)}</td>
                      <td style="text-align:left;font-weight:600;">${esc(pkg.name)}</td>
                      <td><strong>${fmtMoney(pkg.price)}</strong></td>
                    </tr>
                    ${checked ? `
                      <tr>
                        <td colspan="4" style="background:#f3f4f6;text-align:left;padding:10px 28px;font-size:12px;">
                          ${pkg.parts.map((pt) => `<div style="display:flex;justify-content:space-between;padding:2px 0;"><span>[${pt.cat}] ${pt.partNo}　${pt.name}</span><span>庫存：${pt.stock}</span></div>`).join("")}
                          <div style="display:flex;justify-content:space-between;padding-top:4px;border-top:1px solid #d1d5db;margin-top:4px;">
                            <span>工作代碼：${pkg.labor.code}　${pkg.labor.desc}</span><span>工時：${pkg.labor.hrs}</span>
                          </div>
                        </td>
                      </tr>
                    ` : ""}
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    $("srv-back").onclick = () => { state.activeWoSub = null; renderWorkOrder(container); };
    $("srv-clear").onclick = () => { state.serviceCart = []; renderWoServices(container, v); };
    $("srv-import").onclick = () => {
      state.serviceCart.forEach((c) => {
        if (!v.workItems.some((x) => x.code === c.code)) {
          v.workItems.push({ code: c.code, name: c.name, cat: "A", qty: 1, price: c.price });
        }
      });
      const cnt = state.serviceCart.length;
      if (cnt > 0) { v._extraItemImported = true; emitExam("order_import", { plate: v.plate, source: "服務項目", count: cnt }); }
      state.serviceCart = [];
      state.activeWoSub = null;
      state.activeWoTab = "order";
      showToast(`已匯入 ${cnt} 項服務項目至工單`);
      renderWorkOrder(container);
    };
    container.querySelectorAll("[data-pkg]").forEach((cb) => {
      cb.onchange = () => {
        const code = cb.getAttribute("data-pkg");
        const pkg = DATA.SERVICE_PACKAGES.find((p) => p.code === code);
        if (cb.checked) state.serviceCart.push(pkg);
        else state.serviceCart = state.serviceCart.filter((x) => x.code !== code);
        renderWoServices(container, v);
      };
    });
  }

  // ----- Sub-view: 商品型錄 (1:1 p-35.png) -----
  function renderWoCatalog(container, v) {
    container.innerHTML = `
      <div class="sw-page">
        <div class="sw-page-head">
          <div class="sw-page-head-left">
            <button class="sw-back-btn" id="cat-back">←</button>
            <span class="sw-page-title">${esc(v.plate)}</span>
            <span class="sw-page-sub">商品型錄</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button id="cat-export" class="top-black-btn">匯出到工單（${state.catalogCart.length}）</button>
          </div>
        </div>
        <div class="sw-page-body" style="display:grid;grid-template-columns:1fr 200px;gap:14px;">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
            ${DATA.CATALOG_ITEMS.map((it) => {
              const inCart = state.catalogCart.some((c) => c.code === it.code);
              return `
                <div class="hist-card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;">
                  <div>
                    <div style="font-size:11px;color:#9ca3af;">${esc(it.code)}</div>
                    <div style="font-weight:700;font-size:13.5px;margin:2px 0 8px;">${esc(it.name)}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                      <span style="font-size:11.5px;color:#6b7280;">套餐售價</span>
                      <strong style="font-size:16px;">${fmtMoney(it.price)}</strong>
                    </div>
                  </div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                    <button class="wo-sc-btn is-outline" data-cat-info="${it.code}">內容</button>
                    <button class="wo-sc-btn ${inCart ? "" : "is-outline"}" data-cat-add="${it.code}">${inCart ? "已加入" : "加入"}</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="hist-card" style="margin:0;">
            <div style="font-weight:700;font-size:13px;margin-bottom:8px;">篩選類別</div>
            ${["引擎室", "TPMS", "車身", "車美仕"].map((c) => `
              <label style="display:flex;align-items:center;gap:6px;padding:5px 0;font-size:12.5px;"><input type="checkbox" checked /> ${c}</label>
            `).join("")}
          </div>
        </div>
      </div>
    `;
    $("cat-back").onclick = () => { state.activeWoSub = null; renderWorkOrder(container); };
    $("cat-export").onclick = () => {
      state.catalogCart.forEach((c) => {
        if (!v.workItems.some((x) => x.code === c.code)) v.workItems.push({ code: c.code, name: c.name, cat: "A", qty: 1, price: c.price });
      });
      const n = state.catalogCart.length;
      if (n > 0) { v._extraItemImported = true; emitExam("order_import", { plate: v.plate, source: "商品型錄", count: n }); }
      state.catalogCart = [];
      state.activeWoSub = null;
      state.activeWoTab = "order";
      showToast(`已匯出 ${n} 項商品到工單`);
      renderWorkOrder(container);
    };
    container.querySelectorAll("[data-cat-info]").forEach((b) => {
      b.onclick = () => {
        const it = DATA.CATALOG_ITEMS.find((x) => x.code === b.getAttribute("data-cat-info"));
        if (it) showToast(`${it.name}：${it.desc}`);
      };
    });
    container.querySelectorAll("[data-cat-add]").forEach((b) => {
      b.onclick = () => {
        const it = DATA.CATALOG_ITEMS.find((x) => x.code === b.getAttribute("data-cat-add"));
        if (!it) return;
        if (state.catalogCart.some((c) => c.code === it.code)) state.catalogCart = state.catalogCart.filter((c) => c.code !== it.code);
        else state.catalogCart.push(it);
        renderWoCatalog(container, v);
      };
    });
  }

  // ===== Visual Comparison SVGs (Preserved Verbatim) =====
  function renderVisualDiagramSvg(type) {
    if (type === "tire") {
      return (
        '<div class="visual-compare-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<strong style="color:#0F2B26;font-size:14.5px;">🛞 胎紋深度視覺對照圖（給車主一看就懂）</strong>' +
            '<span style="background:#FEE2E2;color:#991B1B;font-size:12px;font-weight:800;padding:3px 8px;border-radius:999px;">實測 2.2mm・接近法定線</span>' +
          "</div>" +
          '<svg viewBox="0 0 540 135" width="100%" style="max-height:145px;">' +
            // New Tire 8.0mm
            '<rect x="10" y="10" width="160" height="115" rx="8" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.5"/>' +
            '<text x="90" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#166534">新胎標準 8.0 mm</text>' +
            '<rect x="35" y="42" width="110" height="52" rx="4" fill="#1F2937"/>' +
            '<rect x="52" y="42" width="14" height="38" fill="#DCFCE7"/><rect x="83" y="42" width="14" height="38" fill="#DCFCE7"/><rect x="114" y="42" width="14" height="38" fill="#DCFCE7"/>' +
            '<text x="90" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">排水溝深・雨天抓地力佳</text>' +
            // Current 2.2mm
            '<rect x="190" y="10" width="160" height="115" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>' +
            '<text x="270" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#92400E">愛車目前 2.2 mm</text>' +
            '<rect x="215" y="68" width="110" height="26" rx="4" fill="#1F2937"/>' +
            '<rect x="232" y="68" width="14" height="13" fill="#FEF3C7"/><rect x="263" y="68" width="14" height="13" fill="#FEF3C7"/><rect x="294" y="68" width="14" height="13" fill="#FEF3C7"/>' +
            '<text x="270" y="114" text-anchor="middle" font-size="11.5" font-weight="800" fill="#B45309">只剩 0.6mm 緩衝・建議更換</text>' +
            // Legal limit 1.6mm
            '<rect x="370" y="10" width="160" height="115" rx="8" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.5"/>' +
            '<text x="450" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#991B1B">法定安全線 1.6 mm</text>' +
            '<rect x="395" y="76" width="110" height="18" rx="4" fill="#1F2937"/>' +
            '<rect x="412" y="76" width="14" height="7" fill="#FEE2E2"/><rect x="443" y="76" width="14" height="7" fill="#FEE2E2"/><rect x="474" y="76" width="14" height="7" fill="#FEE2E2"/>' +
            '<text x="450" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991B1B">易打滑・驗車不過且開罰</text>' +
          "</svg>" +
        "</div>"
      );
    }
    if (type === "battery") {
      return (
        '<div class="visual-compare-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<strong style="color:#0F2B26;font-size:14.5px;">🔋 電瓶健康度（CCA）視覺對照圖</strong>' +
            '<span style="background:#FEE2E2;color:#991B1B;font-size:12px;font-weight:800;padding:3px 8px;border-radius:999px;">實測 38%・低於 50% 安全線</span>' +
          "</div>" +
          '<svg viewBox="0 0 540 105" width="100%" style="max-height:115px;">' +
            '<rect x="15" y="16" width="510" height="32" rx="8" fill="#E5E7EB"/>' +
            '<rect x="15" y="16" width="194" height="32" rx="8" fill="#DC2626"/>' +
            '<line x1="270" y1="8" x2="270" y2="56" stroke="#0F2B26" stroke-width="2.5" stroke-dasharray="4,3"/>' +
            '<text x="112" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF">目前健康度 38%</text>' +
            '<text x="270" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#0F2B26">▲ 原廠建議線 50%</text>' +
            '<text x="455" y="36" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166534">新品標準 100%</text>' +
            '<text x="270" y="96" text-anchor="middle" font-size="12" fill="#4B5563">就像手機電池健康度剩三成，寒流或停放兩天就可能突然無法啟動</text>' +
          "</svg>" +
        "</div>"
      );
    }
    if (type === "brake") {
      return (
        '<div class="visual-compare-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<strong style="color:#0F2B26;font-size:14.5px;">🛑 煞車來令片厚度視覺對照圖</strong>' +
            '<span style="background:#FEF3C7;color:#92400E;font-size:12px;font-weight:800;padding:3px 8px;border-radius:999px;">實測 2.8mm・低於 3.0mm 建議線</span>' +
          "</div>" +
          '<svg viewBox="0 0 540 100" width="100%" style="max-height:110px;">' +
            '<rect x="20" y="20" width="140" height="44" rx="6" fill="#16A34A"/><text x="90" y="47" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">新品 10.0 mm</text>' +
            '<rect x="200" y="38" width="140" height="26" rx="5" fill="#D97706"/><text x="270" y="55" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">愛車目前 2.8 mm</text>' +
            '<rect x="380" y="48" width="140" height="16" rx="4" fill="#DC2626"/><text x="450" y="60" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">磨損極限 2.0 mm</text>' +
            '<text x="270" y="88" text-anchor="middle" font-size="12" fill="#4B5563">再磨下去金屬背板會刮傷煞車碟盤，維修費將多出數倍</text>' +
          "</svg>" +
        "</div>"
      );
    }
    return "";
  }

  // ③ 費用說明 (Interactive 7-Zone Transparent Vehicle Cutaway + Clean Customer Quote)

  // ----- Tab 3: 費用說明 (1:1 p-36.png + 專員小抄／給客人看) -----
  function renderWoCost(body, v) {
    const z = DATA.ZONE_DETAILS[state.selectedZone] || DATA.ZONE_DETAILS.tire;
    const sa = getActiveSa();
    const profile = getProfile(sa.personality);
    const total = v.workItems.reduce((s, i) => s + Number(i.price || 0), 0);

    const zCard = (key, iconName) => {
      const info = DATA.ZONE_DETAILS[key];
      return `
        <button class="cost-zone-card ${state.selectedZone === key ? "active" : ""}" data-zkey="${key}">
          ${ico(iconName, 26)}
          <div>
            <div class="cost-zone-title">${info.title}</div>
            <div class="cost-zone-cnt">${info.count}</div>
          </div>
        </button>
      `;
    };

    const analogyKey = z.visualType === "tire" ? "tire" : z.visualType === "battery" ? "battery" : z.visualType === "brake" ? "brake" : "chem";

    body.innerHTML = `
      <div class="wo-card" style="padding:14px;">
        <div class="cost-zones-top">
          ${zCard("engine", "engine")}
          ${zCard("cabin", "seat")}
          ${zCard("trunk", "trunk")}
          ${zCard("chassis", "chassis")}
        </div>

        <div class="cost-car-stage">
          <svg class="cost-car-lines" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true">
            <polyline points="125,0 340,125" />
            <polyline points="375,0 490,90" />
            <polyline points="625,0 625,35" />
            <polyline points="875,0 875,66 690,185" />
            <polyline points="125,320 125,278 300,160" />
            <polyline points="375,320 502,263" />
          </svg>
          <img class="cost-car-img" src="assets/car-cutaway.png" alt="車輛透視圖" />
          <div class="cost-footnote">*定保檢查項目遵循原廠車主手冊制定，不得自行刪減。</div>
        </div>

        <div class="cost-zones-bot">
          ${zCard("light", "light")}
          ${zCard("tire", "tire")}
          <div></div>
          ${zCard("other", "other")}
        </div>
      </div>

      <!-- Selected Zone Inspection Items + Visual Diagram & 專員小抄 -->
      <div class="wo-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>${esc(z.title)}檢查項目（${esc(z.count)}）</strong>
          <button id="cost-clean-btn" class="wo-sc-btn is-outline">${state.customerCleanMode ? "返回專員畫面" : "切換給客人看（遮內部詞）"}</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${z.items.map((it) => `<span class="wo-remind-pill">${esc(it)}</span>`).join("")}
        </div>
        ${z.visualType !== "none" ? `<div style="margin-top:8px;">${renderVisualDiagramSvg(z.visualType)}</div>` : ""}
        ${!state.customerCleanMode ? `
          <div class="cheat-box" style="margin-top:10px;">
            <div class="cheat-head">★ 專員小抄（${esc(profile.name)}｜給客人看時自動隱藏）</div>
            <div class="cheat-txt">${esc(profile.cheatAnalogies[analogyKey] || profile.cheatAnalogies.tire)}</div>
          </div>
        ` : ""}
      </div>

      <!-- 本次作業 + 修改 button (1:1 p-36 bottom) -->
      <div class="wo-shortcut-bar">
        <span style="font-weight:700;font-size:13.5px;">本次作業</span>
        <button id="cost-edit-btn" class="top-black-btn">修改</button>
      </div>
      ${v.workItems.map((it) => `
        <div class="wo-line-card" style="grid-template-columns:88px 1fr 78px 56px 52px 68px 68px 68px;">
          ${it.noStock ? `<span class="wo-nostock-badge">無庫存</span>` : ""}
          <div style="text-align:center;color:#6b7280;"><span class="wo-line-sub">商品別</span>${esc(it.cat || "A")}</div>
          <div><span class="wo-line-sub">${esc(it.code)}</span><strong>${esc(it.name)}</strong></div>
          <div><span class="wo-line-sub">整備</span>有費</div>
          <div><span class="wo-line-sub">數量</span>${it.qty || 1}</div>
          <div><span class="wo-line-sub">折數</span>1</div>
          <div><span class="wo-line-sub">單價</span>${fmtMoney(it.price)}</div>
          <div><span class="wo-line-sub">工資</span>${it.cat === "工資" ? fmtMoney(it.price) : ""}</div>
          <div><span class="wo-line-sub">零件</span>${it.cat !== "工資" ? fmtMoney(it.price) : ""}</div>
        </div>
      `).join("")}
      <div class="wo-total-black-bar">
        <span>^</span><span>金額合計　$ ${fmtMoney(total)}</span>
      </div>
    `;

    body.querySelectorAll("[data-zkey]").forEach((b) => {
      b.onclick = () => {
        const zk = b.getAttribute("data-zkey");
        state.selectedZone = zk;
        if (state._examFlags) {
          const arr = state._examFlags.costZonesClicked[v.plate] || (state._examFlags.costZonesClicked[v.plate] = []);
          markFlagList(arr, zk);
        }
        emitExam("cost_zone", { plate: v.plate, zone: zk });
        renderWoCost(body, v);
      };
    });
    $("cost-clean-btn").onclick = () => { state.customerCleanMode = !state.customerCleanMode; render(); };
    $("cost-edit-btn").onclick = () => { state.activeWoTab = "order"; renderWorkOrder($("sw-main")); };
  }

  // ----- Tab 4: 工單確認 (1:1 p-37.png + Bay Schedule + Signature Canvas) -----
  function renderWoConfirm(body, v) {
    const clk = formatClock();
    body.innerHTML = `
      <div class="wo-card">
        <div style="font-size:13px;padding-bottom:10px;border-bottom:1px solid #e5e7eb;margin-bottom:12px;">
          <strong>基本資料</strong>　<span style="color:#4b5563;">${esc(v.serviceType)}　${v.isInShop ? "在廠候車" : "離廠"}　預交時間：${clk.isoDate} ${esc(v.etaTime)}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-bottom:14px;">
          <div class="sra-field"><label>實際入廠時間</label><input type="text" value="${clk.isoDate} ${clk.time}" readonly /></div>
          <div class="sra-field"><label>預交日期</label><input type="text" value="${clk.isoDate}" /></div>
          <div class="sra-field"><label>預交時間</label><input id="wo-eta-input" type="time" value="${esc(v.etaTime)}" /></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:16px;align-items:end;">
          <div class="sra-field"><label>歸戶手機</label><select><option>${esc(v.phone)}（使用人）</option><option>請選擇</option></select></div>
          <div class="sra-field"><label>特別服務活動</label><input type="text" placeholder="無" /></div>
          <div class="sra-field"><label>RR/FIR/檢診</label><input type="text" value="${esc(v.checkTags.join(" / "))}" /></div>
          <div class="wo-seg-group">
            ${["在廠", "離場", "取送"].map((st) => `<button class="wo-seg-btn ${v.stayType === st ? "active" : ""}" data-cstay="${st}">${st}</button>`).join("")}
          </div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <button id="wo-send-voucher" class="top-black-btn">發送取車憑證</button>
        <div style="display:flex;gap:8px;align-items:center;">
          ${v.signed ? `<span style="font-size:12.5px;color:#15803d;font-weight:700;">✓ 顧客已簽名</span>` : ""}
          <button id="wo-open-sign" class="wo-red-btn">${ico("pen", 13)} 顧客簽名</button>
          <button id="wo-confirm-save" class="top-black-btn">✓ 儲存</button>
        </div>
      </div>

      ${state.showSignPad ? `
        <div class="wo-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>顧客電子簽名板（請以手指或滑鼠簽名）</strong>
            <div style="display:flex;gap:8px;">
              <button id="sign-clear" class="wo-sc-btn is-outline">清除重簽</button>
              <button id="sign-done" class="top-black-btn">確認簽名</button>
            </div>
          </div>
          <canvas id="sign-canvas" width="760" height="150" style="width:100%;height:150px;border:1px solid #9ca3af;background:#fafafa;touch-action:none;cursor:crosshair;"></canvas>
        </div>
      ` : ""}

      <!-- 1:1 Bay Schedule Timeline (p-37.png bottom) -->
      <table class="bay-grid">
        <thead>
          <tr>
            <th style="width:120px;">技師</th>
            <th style="width:85px;">車位</th>
            <th>13:00　　　　　　　　14:00　　　　　　　　15:00　　　　　　　　16:00</th>
          </tr>
        </thead>
        <tbody>
          ${DATA.BAY_SCHEDULE.map((row) => `
            <tr>
              <td style="font-weight:600;">${esc(row.tech)}</td>
              <td>${esc(row.bay)}</td>
              <td style="padding:2px 4px;">
                <div class="bay-track">
                  ${row.blocks.map((bl) => {
                    const leftPct = Math.max(0, ((bl.start - 13) / 4) * 100);
                    const widthPct = Math.min(100 - leftPct, (bl.dur / 4) * 100);
                    return `<div class="bay-block ${bl.color}" style="left:${leftPct}%;width:${widthPct}%;">${esc(bl.plate)}</div>`;
                  }).join("")}
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    const syncEta = (e) => { v.etaTime = e.target.value; };
    $("wo-eta-input").oninput = syncEta;
    $("wo-eta-input").onchange = syncEta;
    body.querySelectorAll("[data-cstay]").forEach((b) => {
      b.onclick = () => { v.stayType = b.getAttribute("data-cstay"); v.isInShop = v.stayType === "在廠"; renderWoConfirm(body, v); };
    });
    $("wo-send-voucher").onclick = () => showToast(`已發送取車憑證至 ${v.ownerName} My Toyota APP`);
    $("wo-open-sign").onclick = () => { state.showSignPad = !state.showSignPad; renderWoConfirm(body, v); };
    $("wo-confirm-save").onclick = () => {
      v._confirmSaved = true;
      v._confirmSnapshot = { etaTime: v.etaTime, signed: !!v.signed };
      if (v.stage !== "service" && v.stage !== "ready") {
        v.stage = "service";
        v.cardColor = v.isEM ? "purple" : "yellow";
      }
      emitExam("confirm_save", { plate: v.plate, signed: v.signed, etaTime: v.etaTime });
      showToast(`${v.plate} 工單已儲存`);
    };

    if (state.showSignPad) {
      const cvs = $("sign-canvas");
      const ctx = cvs.getContext("2d");
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      let drawing = false;
      function getPos(e) {
        const r = cvs.getBoundingClientRect();
        const t = e.touches ? e.touches[0] : e;
        return { x: (t.clientX - r.left) * (cvs.width / r.width), y: (t.clientY - r.top) * (cvs.height / r.height) };
      }
      const start = (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); };
      const move = (e) => { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); };
      const end = () => { drawing = false; };
      cvs.addEventListener("mousedown", start); cvs.addEventListener("mousemove", move); window.addEventListener("mouseup", end);
      cvs.addEventListener("touchstart", start, { passive: false }); cvs.addEventListener("touchmove", move, { passive: false }); cvs.addEventListener("touchend", end);
      $("sign-clear").onclick = () => ctx.clearRect(0, 0, cvs.width, cvs.height);
      $("sign-done").onclick = () => {
        v.signed = true;
        state.showSignPad = false;
        emitExam("confirm_sign", { plate: v.plate });
        showToast(`${v.plate} 顧客簽名完成`);
        renderWoConfirm(body, v);
      };
    }
  }

  // ----- Tab 5: 中間報告 (1:1 p-40.png + Live Kanban & War Room Sync) -----
  function renderWoMidReport(body, v) {
    const sa = getActiveSa();
    const profile = getProfile(sa.personality);
    const pendingOrAccepted = v.midAddons.filter((a) => a.status === "pending" || a.status === "accepted");
    const addonSum = pendingOrAccepted.reduce((s, a) => s + Number(a.price || 0), 0);
    const origSum = v.workItems.reduce((s, i) => s + Number(i.price || 0), 0);

    function syncAfterMidDecision() {
      const stillPending = v.midAddons.some((a) => a.status === "pending");
      if (!stillPending && v.cardColor === "green") v.cardColor = "yellow";
      syncChrome();
    }

    body.innerHTML = `
      <div class="wo-shortcut-bar" style="margin-top:0;">
        <span style="font-weight:700;font-size:13.5px;">追加項目</span>
        <button id="mid-defer-all" class="top-black-btn">轉待修</button>
      </div>

      ${v.midAddons.length ? v.midAddons.map((ad, idx) => `
        <div class="wo-card" data-mid-row="${idx}" style="padding:12px 14px;margin-bottom:8px;touch-action:pan-y;">
          <div style="display:grid;grid-template-columns:28px 42px 1fr 70px 56px 52px 70px 70px auto;gap:8px;align-items:center;font-size:13px;">
            <input type="checkbox" data-mid-check="${idx}" aria-label="選取 ${esc(ad.name)}" ${ad._checked ? "checked" : ""} ${ad.status === "pending" ? "" : "disabled"} style="width:20px;height:20px;" />
            <div style="color:#6b7280;"><span class="wo-line-sub">商品別</span>N</div>
            <div>
              <span class="wo-line-sub">${esc(ad.code || "ADDON")}｜${esc(ad.techNote || "")}</span>
              <strong>${esc(ad.name)}</strong>
              ${ad.status !== "pending" ? `<span style="margin-left:8px;font-size:11px;font-weight:700;color:${ad.status === "accepted" ? "#15803d" : "#b45309"};">[${ad.status === "accepted" ? "已加入工單" : ad.status === "deferred" ? "已轉待修" : "已刪除"}]</span>` : ""}
            </div>
            <div><span class="wo-line-sub">整備</span>有費</div>
            <div><span class="wo-line-sub">數量</span>1</div>
            <div><span class="wo-line-sub">折數</span>1</div>
            <div><span class="wo-line-sub">單價</span>${fmtMoney(ad.price)}</div>
            <div><span class="wo-line-sub">零件</span>${fmtMoney(ad.price)}</div>
            <div></div>
          </div>

          ${ad.status === "pending" && !state.customerCleanMode ? `
            <div class="cheat-box" style="margin-top:10px;">
              <div class="cheat-head">★ 追加說明小抄（${esc(profile.name)}｜點右下角按鈕可切「給客人看」）</div>
              <div class="cheat-txt">${esc(profile.cheatAnalogies[ad.visualType || (/胎|後輪|前輪|橫濱|米其林/.test(ad.name) ? "tire" : /煞|來令/.test(ad.name) ? "brake" : "battery")] || profile.cheatAnalogies.battery)}</div>
            </div>
          ` : ""}
        </div>
      `).join("") : `<div class="wo-card" style="color:#6b7280;font-size:13px;">本車目前無技師送出之追加項目。</div>`}

      <div style="font-size:12.5px;font-weight:700;margin-top:10px;">重點檢修項目</div>
      <div class="wo-subtotal-gray-bar">
        <span>追加項目金額小計</span>
        <span>$ ${fmtMoney(addonSum)}</span>
      </div>

      <div class="wo-card">
        <div class="sra-field"><label>待修建議備註</label><input type="text" value="${esc(v.deferredAdvice || "")}" placeholder="若轉待修請輸入提醒備註" /></div>
      </div>

      <div style="font-size:12.5px;font-weight:700;margin:10px 0 6px;">本次作業</div>
      ${v.workItems.map((it) => `
        <div class="wo-line-card" style="grid-template-columns:88px 1fr 78px 56px 52px 68px 68px 68px;">
          <div style="text-align:center;color:#6b7280;"><span class="wo-line-sub">商品別</span>${esc(it.cat || "A")}</div>
          <div><span class="wo-line-sub">${esc(it.code)}</span><strong>${esc(it.name)}</strong></div>
          <div><span class="wo-line-sub">整備</span>有費</div>
          <div><span class="wo-line-sub">數量</span>${it.qty || 1}</div>
          <div><span class="wo-line-sub">折數</span>1</div>
          <div><span class="wo-line-sub">單價</span>${fmtMoney(it.price)}</div>
          <div><span class="wo-line-sub">工資</span>${it.cat === "工資" ? fmtMoney(it.price) : ""}</div>
          <div><span class="wo-line-sub">零件</span>${it.cat !== "工資" ? fmtMoney(it.price) : ""}</div>
        </div>
      `).join("")}

      <div class="wo-subtotal-gray-bar">
        <span>本次作業金額小計</span>
        <span>$ ${fmtMoney(origSum)}</span>
      </div>

      <div class="wo-total-black-bar">
        <span>^</span>
        <span>金額合計　$ ${fmtMoney(origSum + v.midAddons.filter((ad) => ad.status === "pending").reduce((sum, ad) => sum + Number(ad.price || 0), 0))}</span>
      </div>
      <div style="display:flex;justify-content:flex-end;align-items:center;gap:8px;margin-top:10px;">
        ${v._midSigned ? `<span style="font-size:12.5px;color:#15803d;font-weight:700;">✓ 顧客已簽名</span>` : ""}
        <button id="mid-sign-btn" class="wo-red-btn">${ico("pen", 13)} 顧客簽名</button>
        <button id="mid-save-btn" class="top-black-btn">✓ 儲存</button>
      </div>
    `;

    function changed() {
      v._midSigned = false;
      v._midSaved = false;
      syncAfterMidDecision();
      renderWoMidReport(body, v);
    }
    body.querySelectorAll("[data-mid-check]").forEach((cb) => {
      cb.onchange = () => {
        v.midAddons[Number(cb.getAttribute("data-mid-check"))]._checked = cb.checked;
      };
    });
    body.querySelectorAll("[data-mid-row]").forEach((row) => {
      let sx = null, sy = null;
      row.addEventListener("pointerdown", (ev) => {
        if (ev.target.closest("input,button,select")) return;
        sx = ev.clientX; sy = ev.clientY;
      });
      row.addEventListener("pointerup", (ev) => {
        if (sx === null) return;
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        sx = null;
        const ad = v.midAddons[Number(row.getAttribute("data-mid-row"))];
        if (ad && ad.status === "pending" && dx < -90 && Math.abs(dy) < 60) {
          ad.status = "deleted";
          ad._checked = false;
          emitExam("mistake", { plate: v.plate, msg: "刪除追加項目「" + ad.name + "」" });
          showToast("已自追加項目移除「" + ad.name + "」");
          changed();
        }
      });
      row.addEventListener("pointercancel", () => { sx = null; });
    });
    $("mid-defer-all").onclick = () => {
      const selected = v.midAddons.filter((ad) => ad.status === "pending" && ad._checked);
      if (!selected.length) {
        showToast(v.midAddons.some((ad) => ad.status === "pending") ? "請先勾選本次不施作的項目" : "目前無待處理的追加項目");
        return;
      }
      selected.forEach((ad) => {
        ad.status = "deferred";
        ad._checked = false;
        sa.funnel.pitched += 1;
        v.deliveryDeferred.push({
          name: ad.name,
          riskLevel: ad.riskLevel || "優先處理",
          lineTiming: ad.lineTiming || "離廠 7 天後 LINE 推播",
          phenomenon: ad.techNote || "檢測低於標準",
          impact: ad.impact || "建議盡速回廠更換，確保行車安全。"
        });
      });
      showToast("已轉待修：" + selected.map((ad) => ad.name).join("、"));
      changed();
    };
    $("mid-sign-btn").onclick = () => {
      v._midSigned = true;
      emitExam("mid_sign", { plate: v.plate });
      showToast(v.plate + " 中間報告顧客簽名完成");
      renderWoMidReport(body, v);
    };
    $("mid-save-btn").onclick = () => {
      if (!v._midSigned) {
        showToast("請先請顧客確認並簽名，再儲存中間報告");
        return;
      }
      v.midAddons.forEach((ad) => {
        if (ad.status === "pending") {
          ad.status = "accepted";
          ad._checked = false;
          v.workItems.push({ code: ad.code || "ADDON", name: ad.name, cat: "N", qty: ad.qty || 1, price: ad.price });
          if (ad.categoryKey) {
            sa.funnel.pitched += 1;
            sa.funnel.closed += 1;
            sa.sixScores[ad.categoryKey] = Math.min(100, (sa.sixScores[ad.categoryKey] || 65) + 4);
          }
        }
      });
      v._midSaved = true;
      syncAfterMidDecision();
      emitExam("mid_save", { plate: v.plate });
      showToast(v.plate + " 中間報告已儲存，同意的項目已加入工單");
      renderWoMidReport(body, v);
    };
  }

  // ----- Tab 6: 交車說明 (1:1 p-42, p-43, p-44) -----
  function renderWoDelivery(body, v) {
    const total = v.workItems.reduce((s, i) => s + Number(i.price || 0), 0);
    const signed = !!state.deliverySignDone[v.id];

    body.innerHTML = `
      <!-- 使用人資料 (p-42 top) -->
      <div class="wo-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:13.5px;">使用人資料</strong>
          <button id="deliv-edit-user" class="top-black-btn">編輯使用人資料</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1.2fr 1fr 1fr;gap:14px;margin-bottom:10px;">
          <div class="sra-field"><label>統編</label><input type="text" value="" /></div>
          <div class="sra-field"><label>名稱</label><input type="text" value="${esc(v.ownerName)}" /></div>
          <div class="sra-field"><label>住家電話</label><input type="text" value="00XX-XXXX-001" /></div>
          <div class="sra-field"><label>公司電話</label><input type="text" value="" /></div>
        </div>
        <div style="display:grid;grid-template-columns:2fr 1fr;gap:14px;margin-bottom:10px;">
          <div class="sra-field"><label>地址</label><input type="text" value="測試市測試區測試路 1 號" /></div>
          <div class="sra-field"><label>行動電話</label><input type="text" value="${esc(v.phone)}" /></div>
        </div>
        <div class="sra-field" style="max-width:460px;"><label>EMAIL</label><input type="text" value="owner@training.example" /></div>
      </div>

      <!-- 檢查項目概要 (p-42 bottom) -->
      <div class="wo-card">
        <div style="font-size:13px;font-weight:700;margin-bottom:8px;">${esc(v.model)} 定期保養檢查項目</div>
        <div class="cost-zones-top">
          <div class="cost-zone-card">${ico("engine", 22)}<div><div class="cost-zone-title">引擎室</div><div class="cost-zone-cnt">9項目 ✓</div></div></div>
          <div class="cost-zone-card">${ico("seat", 22)}<div><div class="cost-zone-title">駕駛室</div><div class="cost-zone-cnt">9項目 ✓</div></div></div>
          <div class="cost-zone-card">${ico("trunk", 22)}<div><div class="cost-zone-title">車廂</div><div class="cost-zone-cnt">3項目 ✓</div></div></div>
          <div class="cost-zone-card">${ico("chassis", 22)}<div><div class="cost-zone-title">底盤和車身</div><div class="cost-zone-cnt">6項目 ✓</div></div></div>
        </div>
      </div>

      <!-- 本次作業內容 (p-43 top) -->
      <div style="font-size:13px;font-weight:700;margin:8px 0 6px;">本次作業內容</div>
      ${v.workItems.map((it) => `
        <div class="wo-line-card" style="grid-template-columns:88px 1fr 78px 56px 52px 68px 68px;">
          <div style="text-align:center;color:#6b7280;"><span class="wo-line-sub">商品別</span>${esc(it.cat || "A")}</div>
          <div><span class="wo-line-sub">${esc(it.code)}</span><strong>${esc(it.name)}</strong></div>
          <div><span class="wo-line-sub">整備</span>有費</div>
          <div><span class="wo-line-sub">數量</span>${it.qty || 1}</div>
          <div><span class="wo-line-sub">折數</span>1</div>
          <div><span class="wo-line-sub">單價</span>${fmtMoney(it.price)}</div>
          <div><span class="wo-line-sub">金額</span>${fmtMoney(it.price)}</div>
        </div>
      `).join("")}

      <div class="wo-subtotal-gray-bar">
        <span>金額總計</span>
        <span>$ ${fmtMoney(total)}</span>
      </div>

      <!-- 待修建議備註 & 重點待修建議與影響說明 (p-43 & p-44) -->
      <div class="wo-card">
        <div style="font-size:11.5px;color:#6b7280;margin-bottom:4px;">待修建議備註</div>
        <div style="font-size:13px;padding-bottom:10px;border-bottom:1px solid #d1d5db;margin-bottom:12px;">${esc(v.deferredAdvice || "無待修建議")}</div>

        <div style="font-size:12px;font-weight:700;color:#374151;margin-bottom:6px;">重點待修建議與影響說明</div>
        ${v.deliveryDeferred && v.deliveryDeferred.length ? v.deliveryDeferred.map((d) => `
          <div style="border:1px solid #d1d5db;padding:10px 14px;margin-bottom:6px;background:#fff;">
            <div style="font-size:13px;font-weight:700;margin-bottom:3px;">
              ${esc(d.name)}（${esc(d.phenomenon)}）
              <span style="margin-left:8px;font-size:11px;padding:2px 7px;border-radius:2px;background:${d.riskLevel === "優先處理" ? "#fee2e2" : "#dcfce7"};color:${d.riskLevel === "優先處理" ? "#b91c1c" : "#15803d"};">${esc(d.riskLevel)}｜${esc(d.lineTiming)}</span>
            </div>
            <div style="font-size:13px;color:#374151;">${esc(d.impact)}</div>
          </div>
        `).join("") : `<div style="border:1px solid #e5e7eb;padding:10px 14px;font-size:13px;color:#6b7280;">本次無高風險待修建議。</div>`}
      </div>

      <!-- 優惠券抵扣 + Full-Width Red Footer Bar + 桌邊結帳鎖定 (1:1 p-43) -->
      <div style="background:#fff;border:1px solid #e5e7eb;padding:10px 22px;display:flex;justify-content:flex-end;gap:48px;font-size:14px;font-weight:700;">
        <span>優惠券抵扣</span><span>$ 0</span>
      </div>
      <div class="delivery-red-bar">
        <div class="delivery-sign-cell" id="deliv-sign-btn">${ico("pen", 14)} ${signed ? "✓ 顧客已簽名確認" : "顧客簽名"}</div>
        <div class="delivery-total-cell"><span>金額總計</span><span>$ ${fmtMoney(total)}</span></div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:8px;">
        <button id="deliv-lock-btn" class="top-black-btn">桌邊結帳鎖定</button>
      </div>
    `;

    $("deliv-edit-user").onclick = () => showToast("已開啟使用人資料編輯模式");
    $("deliv-sign-btn").onclick = () => {
      state.deliverySignDone[v.id] = true;
      emitExam("delivery_sign", { plate: v.plate });
      showToast(`${v.plate} 交車說明顧客簽名完成！`);
      renderWoDelivery(body, v);
    };
    $("deliv-lock-btn").onclick = () => {
      if (!state.deliverySignDone[v.id]) {
        emitExam("mistake", { plate: v.plate, msg: "交車說明尚未簽名就嘗試鎖定結帳" });
        showToast("請先向顧客說明並請顧客簽名");
        return;
      }
      v._deliveryLocked = true;
      v.stage = "ready";
      v.cardColor = "white";
      emitExam("delivery_lock", { plate: v.plate });
      showToast(`${v.plate} 已完成桌邊結帳鎖定（模擬）`);
    };
  }

  // ===== Global Event Wiring =====
  function initEvents() {
    $("btn-logo-home").onclick = () => { state.activeNav = "kanban"; state.activeWoSub = null; render(); };
    $("btn-quick-search").onclick = () => { state.plateSearchOpen = !state.plateSearchOpen; syncChrome(); };
    $("btn-sidebar-search").onclick = () => { state.plateSearchOpen = !state.plateSearchOpen; syncChrome(); };

    const toggleScope = () => { state.scope = state.scope === "mine" ? "all" : "mine"; render(); };
    $("scope-switch-track").onclick = toggleScope;
    $("scope-mine").onclick = () => { state.scope = "mine"; render(); };
    $("scope-all").onclick = () => { state.scope = "all"; render(); };

    $("sa-select").onchange = (e) => {
      state.activeSaId = e.target.value;
      showToast(`已切換服務專員：${getActiveSa().name}`);
      render();
    };

    $("btn-refresh").onclick = () => { render(); showToast("已重新整理看板資料"); };
    $("btn-reset-sim").onclick = () => { initState(); render(); showToast("已清除模擬並恢復初始資料"); };

    $("btn-cast-customer").onclick = () => {
      state.customerCleanMode = !state.customerCleanMode;
      render();
      showToast(state.customerCleanMode ? "已切換為「給客人看」純淨模式" : "已返回專員畫面");
    };
    $("btn-exit-customer-mode").onclick = () => { state.customerCleanMode = false; render(); };

    $("drawer-backdrop").onclick = closeDrawer;

    // Notification Bell Popover
    $("btn-bell").onclick = () => {
      const pop = $("notif-popover");
      state.notifOpen = !state.notifOpen;
      if (!state.notifOpen) { pop.classList.add("hidden"); return; }
      const greens = state.vehicles.filter((v) => v.midAddons.some((a) => a.status === "pending"));
      pop.innerHTML = `
        <div style="font-weight:700;padding:10px 14px;border-bottom:1px solid #e5e7eb;">系統通知（${greens.length}）</div>
        ${greens.length ? greens.map((v) => `
          <div style="padding:10px 14px;border-bottom:1px solid #f0f0f0;cursor:pointer;" data-notif-v="${v.id}">
            <div style="font-weight:700;color:#15803d;">🟢 ${esc(v.plate)} 技師送出追加需求</div>
            <div style="font-size:12px;color:#4b5563;">${esc(v.techName)}：點此進入中間報告說明</div>
          </div>
        `).join("") : `<div style="padding:14px;font-size:12.5px;color:#6b7280;">目前無待處理追加通知</div>`}
      `;
      pop.classList.remove("hidden");
      pop.querySelectorAll("[data-notif-v]").forEach((row) => {
        row.onclick = () => {
          state.notifOpen = false;
          pop.classList.add("hidden");
          openWorkOrder(row.getAttribute("data-notif-v"), "midreport");
        };
      });
    };

    document.querySelectorAll(".side-item").forEach((btn) => {
      btn.onclick = () => {
        state.activeNav = btn.getAttribute("data-nav");
        state.activeWoSub = null;
        render();
      };
    });

    window.addEventListener("hashchange", () => {
      applyHashRoute();
      render();
    });
  }

  window.SW_APP = {
    getState: () => state,
    resetStateForExam: (setupFn) => {
      initState();
      state.activeNav = "kanban";
      state.scope = "mine";
      state.activeSaId = "sa-a";
      state.customerCleanMode = false;
      if (typeof setupFn === "function") setupFn(state);
      render();
    },
    resetFreePlay: () => {
      initState();
      render();
    },
    render,
    syncChrome,
    showToast,
    openWorkOrder
  };

  initState();
  applyHashRoute();
  initEvents();
  render();
})();
