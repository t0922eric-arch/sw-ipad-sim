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
      if (view === "warroom" && params.get("tab")) {
      const t = params.get("tab");
      const alias = { radar: "s2_radar", quiz: "s1_style", manager: "s2_instructor" };
      state.warRoomTab = alias[t] || t;
    }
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
    const previsitMini = "";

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

  // ===== 9. 專員戰情室 × AI Coach 2.0（獨立系統・對齊 v15 簡報） =====
  function getSaExamScore(sa) {
    if (window.SW_EXAM && typeof window.SW_EXAM.getLatestRecord === "function") {
      const rec = window.SW_EXAM.getLatestRecord(sa.name);
      if (rec && typeof rec.score === "number") return { score: rec.score, passed: !!rec.passed, live: true, rec: rec };
    }
    const sc = typeof sa.examScore === "number" ? sa.examScore : 80;
    return { score: sc, passed: sc >= 80, live: false, rec: null };
  }

  function getWeakCategories(sa, maxCount) {
    const limit = maxCount || 3;
    return DATA.CATEGORIES
      .map((c) => ({ cat: c, score: sa.scores[c] || 0 }))
      .filter((x) => x.score < 70)
      .sort((a, b) => a.score - b.score)
      .slice(0, limit);
  }

  function getStrongCategories(sa) {
    return DATA.CATEGORIES
      .map((c) => ({ cat: c, score: sa.scores[c] || 0 }))
      .filter((x) => x.score >= 80)
      .sort((a, b) => b.score - a.score);
  }

  function getInstructorCase(sa) {
    const ex = getSaExamScore(sa);
    const weak = getWeakCategories(sa, 6);
    if (ex.passed && weak.length === 0) return DATA.INSTRUCTOR_CASES[0];
    if (ex.passed && weak.length > 0) return DATA.INSTRUCTOR_CASES[1];
    if (!ex.passed && weak.length === 0) return DATA.INSTRUCTOR_CASES[2];
    return DATA.INSTRUCTOR_CASES[3];
  }

  function getInstructorFocusText(sa) {
    const ex = getSaExamScore(sa);
    const weak = getWeakCategories(sa, 3).map((x) => x.cat);
    if (ex.passed && weak.length === 0) return "SW 操作與實績皆達標，維持現有做法";
    if (ex.passed && weak.length > 0) return "補強：" + weak.join("・") + "話術";
    if (!ex.passed && weak.length === 0) return "補強：只重練漏做 SW 步驟";
    return "補強：重練漏做步驟＋" + weak.join("・");
  }

  function renderWarRoom(container) {
    const sa = getActiveSa();
    const profile = getProfile(sa.personality);
    const tab = state.warRoomTab || "overview";

    const stageGroups = [
      {
        label: "總覽",
        timing: "流程與階段",
        stageCls: "stg-0",
        items: [{ id: "overview", label: "系統總覽" }]
      },
      {
        label: "第一階段",
        timing: "2027 上半年",
        stageCls: "stg-1",
        items: [
          { id: "s1_style", label: "1-1 銷售個性" },
          { id: "s1_exam", label: "1-2 SW 操作檢核" }
        ]
      },
      {
        label: "第二階段",
        timing: "2027 下半年",
        stageCls: "stg-2",
        items: [
          { id: "s2_radar", label: "2-1 課前學員實績" },
          { id: "s2_coach", label: "2-2 AI Coach 個人對練" },
          { id: "s2_instructor", label: "2-3 講師結果看板" }
        ]
      },
      {
        label: "第三階段",
        timing: "2028",
        stageCls: "stg-3",
        items: [
          { id: "s3_tactical", label: "3-1 戰術儀表板" },
          { id: "s3_visual", label: "3-2 顧客圖解" }
        ]
      }
    ];

    const navHtml = stageGroups.map((g) => {
      const btns = g.items.map((it) =>
        '<button class="wr-stage-btn' + (tab === it.id ? " active" : "") + '" data-wr-tab="' + it.id + '">' + esc(it.label) + "</button>"
      ).join("");
      return (
        '<div class="wr-stage-group ' + g.stageCls + '">' +
          '<div class="wr-stage-meta"><span class="wr-stage-tag">' + esc(g.label) + '</span><span class="wr-stage-time">' + esc(g.timing) + "</span></div>" +
          '<div class="wr-stage-btns">' + btns + "</div>" +
        "</div>"
      );
    }).join("");

    container.innerHTML =
      '<div class="wr-hero">' +
        '<div class="wr-hero-main">' +
          '<div class="wr-hero-kicker">獨立系統・不連接正式 SW｜先用於 TSA 專員</div>' +
          "<h2>專員戰情室 × AI Coach 2.0</h2>" +
          "<p>把上課、AI Coach 對練、銷售個性和現場實績串在一起｜目前學員：<strong>" + esc(sa.name) + "</strong>（" + esc(profile.name) + "・" + esc(profile.quadrant) + "）</p>" +
        "</div>" +
        '<div class="wr-hero-actions">' +
          '<button class="sw-btn-outline" id="btn-wr-back-kanban" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.35);">回 SA 管理看板</button>' +
        "</div>" +
      "</div>" +
      '<div class="wr-stage-nav">' + navHtml + "</div>" +
      '<div class="page-scroll wr-page-body" id="wr-body"></div>';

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
    if (tab === "s1_style") renderWrStyle(body, sa, container);
    else if (tab === "s1_exam") renderWrExam(body, sa);
    else if (tab === "s2_radar") renderWrRadar(body, sa, container);
    else if (tab === "s2_coach") renderWrCoach(body, sa, container);
    else if (tab === "s2_instructor") renderWrInstructor(body);
    else if (tab === "s3_tactical") renderWrTactical(body, sa, container);
    else if (tab === "s3_visual") renderWrVisual(body, sa);
    else renderWrOverview(body, sa, container);
  }

  // ----- 0. 系統總覽（流程 + 三階段循序推進） -----
  function renderWrOverview(body, sa, rootContainer) {
    const profile = getProfile(sa.personality);
    const ex = getSaExamScore(sa);
    const weak = getWeakCategories(sa, 3);

    body.innerHTML =
      '<div class="wr-section-card">' +
        '<div class="wr-sec-head">' +
          '<div>' +
            '<span class="wr-pill wr-pill-dark">運作流程</span>' +
            '<h3>訓練 → 檢核 → 課後回饋 → 實戰 ↺ 回到訓練</h3>' +
          '</div>' +
          '<div class="wr-principle-badge">實績決定練什麼，銷售個性決定怎麼說</div>' +
        '</div>' +
        '<div class="wr-flow-grid">' +
          '<div class="wr-flow-step"><div class="wr-flow-num">1 訓練<span>課堂</span></div><p>看課前實績挑出待加強項目，測出銷售個性並用 AI Coach 反覆情境對練。</p></div>' +
          '<div class="wr-flow-arrow">→</div>' +
          '<div class="wr-flow-step"><div class="wr-flow-num">2 檢核<span>課堂</span></div><p>課後無按鈕提示操作 SW 模擬版（5 題、80 分過關），未過只重練漏做 SW 步驟。</p></div>' +
          '<div class="wr-flow-arrow">→</div>' +
          '<div class="wr-flow-step"><div class="wr-flow-num">3 課後回饋<span>講師→專員</span></div><p>講師比對 SW 操作檢核與實績，給專員回廠接待重點並調整下梯課程。</p></div>' +
          '<div class="wr-flow-arrow">→</div>' +
          '<div class="wr-flow-step"><div class="wr-flow-num">4 實戰<span>回廠接待</span></div><p>接待前看戰術儀表板套用個性話術，接待時以顧客圖解說明，結果回到下輪訓練。</p></div>' +
        '</div>' +
        '<div class="wr-throughline"><strong>★ 銷售個性貫穿全流程：</strong>1-1 銷售個性（一階）→ 2-2 AI Coach 個人對練（二階）→ 2-3 講師結果看板（二階）→ 3-1 戰術儀表板話術（三階）</div>' +
      '</div>' +

      '<div class="wr-stages-grid">' +
        '<div class="wr-stage-card stg-1">' +
          '<div class="wr-stage-card-head"><span class="wr-pill wr-pill-s1">第一階段｜2027 上半年</span><span class="wr-stage-card-sub">訓練與檢核</span></div>' +
          '<h4>目標：會用 SW、知道自己的銷售個性</h4>' +
          '<div class="wr-stage-links">' +
            '<button class="wr-jump-btn" data-jump="s1_style"><strong>1-1 銷售個性</strong><span>目前：' + esc(profile.name) + '（' + esc(profile.quadrant) + '）</span></button>' +
            '<button class="wr-jump-btn" data-jump="s1_exam"><strong>1-2 SW 操作檢核</strong><span>目前：' + ex.score + ' 分（' + (ex.passed ? "通過" : "未過") + '）｜5 題 20 點</span></button>' +
          '</div>' +
          '<div class="wr-gate-note">進入二階條件：SW 操作檢核流程順、成績能留存、確定取得學員實績</div>' +
        '</div>' +

        '<div class="wr-stage-card stg-2">' +
          '<div class="wr-stage-card-head"><span class="wr-pill wr-pill-s2">第二階段｜2027 下半年</span><span class="wr-stage-card-sub">接上實績</span></div>' +
          '<h4>目標：依實績個人化練習與回饋</h4>' +
          '<div class="wr-stage-links">' +
            '<button class="wr-jump-btn" data-jump="s2_radar"><strong>2-1 課前學員實績</strong><span>低於 70%：' + (weak.length ? weak.map((x) => x.cat + " " + x.score + "%").join("、") : "皆達標") + '</span></button>' +
            '<button class="wr-jump-btn" data-jump="s2_coach"><strong>2-2 AI Coach 個人對練</strong><span>課前實績 × 銷售個性，標準流程不變</span></button>' +
            '<button class="wr-jump-btn" data-jump="s2_instructor"><strong>2-3 講師結果看板</strong><span>本梯學員亮燈＋四種情況判讀</span></button>' +
          '</div>' +
          '<div class="wr-gate-note">進入三階條件：講師能用結果調整課程（延用 1-1、1-2）</div>' +
        '</div>' +

        '<div class="wr-stage-card stg-3">' +
          '<div class="wr-stage-card-head"><span class="wr-pill wr-pill-s3">第三階段｜2028</span><span class="wr-stage-card-sub">實戰工具與全面推展評估</span></div>' +
          '<h4>目標：依二階結果評估全面推展，回廠接待用得上</h4>' +
          '<div class="wr-stage-links">' +
            '<button class="wr-jump-btn" data-jump="s3_tactical"><strong>3-1 戰術儀表板</strong><span>回廠接待前一頁掌握車歷、建議與個性話術</span></button>' +
            '<button class="wr-jump-btn" data-jump="s3_visual"><strong>3-2 顧客圖解</strong><span>輪胎胎紋目視化對照（含 2027 新專案示意）</span></button>' +
          '</div>' +
          '<div class="wr-gate-note">延用第一、二階段（1-1～2-3），依 2027 第二階段結果評估擴大</div>' +
        '</div>' +
      '</div>';

    body.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.warRoomTab = btn.getAttribute("data-jump");
        renderWarRoom(rootContainer);
      });
    });
  }

  // ----- 1-1 銷售個性（v15 p7） -----
  function renderWrStyle(body, sa, rootContainer) {
    let sumX = 0, sumY = 0, answered = 0;
    DATA.QUIZ_QUESTIONS.forEach((q) => {
      const idx = state.quizAnswers[q.id];
      if (idx !== null && idx !== undefined) {
        const opt = q.options[idx];
        sumX += opt.dx;
        sumY += opt.dy;
        answered += 1;
      }
    });

    const p = getProfile(sa.personality);
    let dotX = p.key === "advisor" || p.key === "steady" ? 195 : 85;
    let dotY = p.key === "advisor" || p.key === "driver" ? 65 : 155;
    if (answered > 0) {
      dotX = Math.max(36, Math.min(244, 140 + (sumX / 4) * 95));
      dotY = Math.max(34, Math.min(186, 110 - (sumY / 4) * 70));
    }

    const quadCards = [
      DATA.PERSONALITY_PROFILES.driver,
      DATA.PERSONALITY_PROFILES.advisor,
      DATA.PERSONALITY_PROFILES.guardian,
      DATA.PERSONALITY_PROFILES.steady
    ].map((prof) => {
      const isCurrent = prof.key === p.key;
      return (
        '<div class="wr-type-card' + (isCurrent ? " is-current" : "") + '" data-pick-type="' + prof.key + '">' +
          '<div class="wr-type-head">' +
            '<strong>' + esc(prof.shortName) + '</strong>' +
            '<span class="wr-type-quad">' + esc(prof.quadrant) + '</span>' +
          '</div>' +
          '<div class="wr-type-rule">' + esc(prof.shortRule) + '</div>' +
          '<div class="wr-type-quote">「' + esc(prof.tireLine) + '」</div>' +
        '</div>'
      );
    }).join("");

    body.innerHTML =
      '<div class="wr-stage-banner stg-1">' +
        '<span class="wr-pill wr-pill-s1">第一階段｜2027 上半年｜訓練</span>' +
        '<strong>1-1 銷售個性：判型做法、對應話術與全流程串連</strong>' +
        '<span class="wr-banner-goal">目標：會用 SW、知道自己的銷售個性</span>' +
      '</div>' +

      '<div class="wr-steps-strip">' +
        '<div class="wr-step-chip"><strong>1 情境測驗</strong><span>回答廠內情境選擇題，對應「主動／被動」「重關係／重專業」，加總分出四型。</span></div>' +
        '<div class="wr-step-chip"><strong>2 對練確認</strong><span>第一階段搭配 AI Coach 1.0 練同一題，講師觀察開口節奏與切入點，確認銷售個性。</span></div>' +
        '<div class="wr-step-chip"><strong>3 套用話術</strong><span>依確認後的銷售個性提供對應話術，在課堂反覆練習。</span></div>' +
      '</div>' +

      '<div class="wr-grid-2">' +
        '<div class="wr-section-card">' +
          '<h3 style="margin-top:0;">廠內情境選擇題（4 題判型）</h3>' +
          DATA.QUIZ_QUESTIONS.map((q) => {
            const picked = state.quizAnswers[q.id];
            return (
              '<div class="quiz-q-card">' +
                '<div class="quiz-q-title">' + esc(q.scene) + '</div>' +
                '<div class="quiz-q-prompt">' + esc(q.prompt) + '</div>' +
                '<div class="quiz-opts">' +
                  q.options.map((o, idx) =>
                    '<button class="quiz-opt' + (picked === idx ? " selected" : "") + '" data-qid="' + q.id + '" data-oidx="' + idx + '">' + esc(o.label) + '</button>'
                  ).join("") +
                '</div>' +
              '</div>'
            );
          }).join("") +
        '</div>' +

        '<div class="wr-section-card">' +
          '<h3 style="margin-top:0;">銷售個性四象限結果</h3>' +
          '<svg viewBox="0 0 280 220" width="100%" style="max-height:225px;background:#F9FAFB;border-radius:10px;border:1px solid #E5E7EB;">' +
            '<rect x="20" y="20" width="120" height="90" fill="#FEF3C7" opacity="0.55"/>' +
            '<rect x="140" y="20" width="120" height="90" fill="#DBEAFE" opacity="0.6"/>' +
            '<rect x="20" y="110" width="120" height="90" fill="#DCFCE7" opacity="0.6"/>' +
            '<rect x="140" y="110" width="120" height="90" fill="#F3E8FF" opacity="0.6"/>' +
            '<line x1="140" y1="18" x2="140" y2="202" stroke="#374151" stroke-width="1.5"/>' +
            '<line x1="18" y1="110" x2="262" y2="110" stroke="#374151" stroke-width="1.5"/>' +
            '<text x="140" y="13" text-anchor="middle" font-size="10.5" font-weight="800" fill="#111827">▲ 主動推薦</text>' +
            '<text x="140" y="215" text-anchor="middle" font-size="10.5" font-weight="800" fill="#111827">▼ 被動回應</text>' +
            '<text x="11" y="113" text-anchor="middle" font-size="10" font-weight="800" fill="#374151" transform="rotate(-90 11 113)">重關係</text>' +
            '<text x="270" y="113" text-anchor="middle" font-size="10" font-weight="800" fill="#374151" transform="rotate(90 270 113)">重專業</text>' +
            '<text x="80" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400E">熱情推進</text>' +
            '<text x="200" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1E40AF">專業顧問</text>' +
            '<text x="80" y="186" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">貼心守護</text>' +
            '<text x="200" y="186" text-anchor="middle" font-size="11.5" font-weight="800" fill="#6B21A8">穩健執行</text>' +
            '<circle cx="' + dotX + '" cy="' + dotY + '" r="8" fill="#EB0A1E" stroke="#FFFFFF" stroke-width="2.5"/>' +
          '</svg>' +

          '<div class="wr-result-box">' +
            '<div class="wr-result-kicker">目前銷售個性（已同步至 2-2 對練、2-3 看板與 3-1 戰術儀表板）</div>' +
            '<div class="wr-result-title">' + esc(p.name) + '（' + esc(p.quadrant) + '）</div>' +
            '<div class="wr-result-desc">' + esc(p.shortRule) + '｜' + esc(p.axisHint) + '</div>' +
            '<div class="wr-result-quote">輪胎推薦一句話：「' + esc(p.tireLine) + '」</div>' +
          '</div>' +

          '<h4 style="margin:14px 0 8px;font-size:13.5px;color:#0F2B26;">範例：四型「輪胎」推薦一句話（點選可切換預覽）</h4>' +
          '<div class="wr-type-grid">' + quadCards + '</div>' +
          '<div class="wr-foot-note">分工原則：第一階段先以銷售個性決定怎麼說；第二階段起，由課前實績決定練哪類商品。</div>' +
        '</div>' +
      '</div>';

    body.querySelectorAll("[data-qid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const oidx = Number(btn.getAttribute("data-oidx"));
        state.quizAnswers[qid] = oidx;

        let x = 0, y = 0;
        DATA.QUIZ_QUESTIONS.forEach((q) => {
          const idx = state.quizAnswers[q.id];
          if (idx !== null && idx !== undefined) {
            x += q.options[idx].dx;
            y += q.options[idx].dy;
          }
        });
        let newType = "advisor";
        if (x >= 0 && y >= 0) newType = "advisor";
        else if (x < 0 && y >= 0) newType = "driver";
        else if (x < 0 && y < 0) newType = "guardian";
        else newType = "steady";

        sa.personality = newType;
        renderWarRoom(rootContainer);
        showToast("已更新銷售個性為「" + getProfile(newType).name + "」，並同步至對練與戰術儀表板。");
      });
    });

    body.querySelectorAll("[data-pick-type]").forEach((card) => {
      card.addEventListener("click", () => {
        const t = card.getAttribute("data-pick-type");
        if (DATA.PERSONALITY_PROFILES[t]) {
          sa.personality = t;
          renderWarRoom(rootContainer);
        }
      });
    });
  }

  // ----- 1-2 SW 操作檢核（v15 p8） -----
  function renderWrExam(body, sa) {
    const exInfo = getSaExamScore(sa);
    const allRecs = (window.SW_EXAM && window.SW_EXAM.getRecords) ? window.SW_EXAM.getRecords() : [];
    const latestRec = exInfo.rec || allRecs[0] || null;

    body.innerHTML =
      '<div class="wr-stage-banner stg-1">' +
        '<span class="wr-pill wr-pill-s1">第一階段｜2027 上半年｜檢核</span>' +
        '<strong>1-2 SW 操作檢核：不給提示做 5 題，80 分才算會用 SW</strong>' +
        '<span class="wr-banner-goal">僅檢核 SW 系統操作（不檢核話術）</span>' +
      '</div>' +

      '<div class="wr-kpi-grid">' +
        '<div class="wr-kpi-card"><div class="wr-kpi-val">5 題 × 20 分</div><div class="wr-kpi-lbl">共 20 個標準檢核點</div></div>' +
        '<div class="wr-kpi-card"><div class="wr-kpi-val">80 分過關</div><div class="wr-kpi-lbl">達 80 分才算會用 SW</div></div>' +
        '<div class="wr-kpi-card"><div class="wr-kpi-val">無按鈕提示</div><div class="wr-kpi-lbl">情境彈窗以語音＋文字說明</div></div>' +
        '<div class="wr-kpi-card"><div class="wr-kpi-val">只重練漏做</div><div class="wr-kpi-lbl">未過顯示正確做法與 SW 手冊頁碼</div></div>' +
      '</div>' +

      '<div class="wr-grid-2">' +
        '<div class="wr-section-card">' +
          '<h3 style="margin-top:0;">涵蓋 5 段接待流程</h3>' +
          '<div class="wr-chip-row">' +
            '<span class="wr-flow-chip">1 車歷查詢</span>' +
            '<span class="wr-flow-chip">2 入廠接待</span>' +
            '<span class="wr-flow-chip">3 工單開立</span>' +
            '<span class="wr-flow-chip">4 費用說明</span>' +
            '<span class="wr-flow-chip">5 中報交車</span>' +
          '</div>' +
          '<ul class="wr-bullet-list">' +
            '<li><strong>出題方式：</strong>以語音＋文字說明情境，請專員操作 SW 模擬版畫面，全程不給按鈕提示。</li>' +
            '<li><strong>回饋機制：</strong>交卷後逐題標出扣分、正確做法與 SW 手冊頁碼，未過只需重練漏做步驟。</li>' +
            '<li><strong>課後運用：</strong>第一階段由講師當場看通過率與常漏 SW 步驟，指導重練並調整下梯；第二階段起併入 2-3 講師結果看板。</li>' +
          '</ul>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">' +
            '<button class="sw-btn-primary" id="btn-wr-start-exam">開始 SW 操作檢核</button>' +
            '<button class="sw-btn-outline" id="btn-wr-exam-records">檢核成績紀錄（' + allRecs.length + '）</button>' +
            (latestRec && latestRec.missed && latestRec.missed.length > 0
              ? '<button class="sw-btn-outline" id="btn-wr-retry-missed" style="border-color:#DC2626;color:#DC2626;">只重練漏做步驟（' + latestRec.missed.length + ' 項）</button>'
              : "") +
          '</div>' +
        '</div>' +

        '<div class="wr-section-card">' +
          '<h3 style="margin-top:0;">本機最新檢核狀態（獨立系統留存）</h3>' +
          (latestRec
            ? '<div class="wr-exam-summary ' + (latestRec.passed ? "is-pass" : "is-fail") + '">' +
                '<div class="wr-exam-score">' + latestRec.score + ' <span>/ 100 分</span><em class="wr-badge ' + (latestRec.passed ? "tl-green" : "tl-red") + '">' + (latestRec.passed ? "通過" : "未過") + '</em></div>' +
                '<div class="wr-exam-meta">學員：' + esc(latestRec.trainee) + '｜漏做步驟：' + (latestRec.missed ? latestRec.missed.length : 0) + ' 項</div>' +
                (latestRec.missed && latestRec.missed.length > 0
                  ? '<div class="wr-missed-preview"><strong>最近漏做步驟：</strong><ul>' +
                      latestRec.missed.slice(0, 4).map((m) =>
                        '<li>第 ' + m.taskNum + ' 題：' + esc(m.title) + '（-' + m.pointsLost + ' 分｜' + esc(m.manualPage) + '）</li>'
                      ).join("") +
                    '</ul></div>'
                  : '<div class="wr-missed-preview" style="color:#166534;">全部 20 個標準檢核點皆已完成。</div>') +
              '</div>'
            : '<div class="wr-empty-box">目前本機尚未留存檢核紀錄。點左側「開始 SW 操作檢核」即可進入無提示情境測驗；交卷後會自動留存成績並同步至 2-3 講師結果看板。</div>') +
        '</div>' +
      '</div>';

    $("btn-wr-start-exam").addEventListener("click", () => {
      if (window.SW_EXAM && window.SW_EXAM.openStart) window.SW_EXAM.openStart(sa.name);
    });
    $("btn-wr-exam-records").addEventListener("click", () => {
      if (window.SW_EXAM && window.SW_EXAM.openRecords) window.SW_EXAM.openRecords();
    });
    const retryBtn = $("btn-wr-retry-missed");
    if (retryBtn && latestRec) {
      retryBtn.addEventListener("click", () => {
        if (window.SW_EXAM && window.SW_EXAM.startRetryRecord) window.SW_EXAM.startRetryRecord(latestRec);
      });
    }
  }

  // ----- 2-1 課前學員實績（v15 p9） -----
  function renderWrRadar(body, sa, rootContainer) {
    const cx = 185, cy = 160, maxR = 108;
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
      const [lx, ly] = pt(maxR + 30, i);
      const val = sa.scores[c] || 0;
      const isWeak = val < 70;
      return (
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#D1D5DB" stroke-width="1"/>' +
        '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" dominant-baseline="middle" font-size="12.5" font-weight="800" fill="' + (isWeak ? "#DC2626" : "#111827") + '">' +
          c + " " + val + "%" +
        "</text>"
      );
    }).join("");

    const dots = cats.map((c, i) => {
      const val = sa.scores[c] || 0;
      const [dx, dy] = pt((val / 100) * maxR, i);
      return '<circle cx="' + dx + '" cy="' + dy + '" r="5" fill="' + (val < 70 ? "#DC2626" : "#0F2B26") + '" stroke="#fff" stroke-width="1.6"/>';
    }).join("");

    const strong = getStrongCategories(sa);
    const weak = getWeakCategories(sa, 3);

    body.innerHTML =
      '<div class="wr-stage-banner stg-2">' +
        '<span class="wr-pill wr-pill-s2">第二階段｜2027 下半年｜訓練</span>' +
        '<strong>2-1 課前學員實績：量化六類實績，看懂表現再挑練習項目</strong>' +
        '<span class="wr-banner-goal">個人專屬・不公開排名</span>' +
      '</div>' +

      '<div class="wr-grid-2">' +
        '<div class="wr-section-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<h3 style="margin:0;">個人六類實績雷達（示意）</h3>' +
            '<span class="wr-privacy-tag">個人專屬・不公開排名</span>' +
          '</div>' +
          '<svg viewBox="0 0 370 325" width="100%" style="max-height:300px;display:block;margin:0 auto;">' +
            gridPolys +
            '<polygon points="' + redlinePts + '" fill="none" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="5,4"/>' +
            '<polygon points="' + dataPts + '" fill="rgba(15,43,38,0.18)" stroke="#0F2B26" stroke-width="2.4"/>' +
            axesAndLabels +
            dots +
          '</svg>' +
          '<div class="wr-radar-legend">' +
            '<span><i style="background:#0F2B26;"></i>個人達成率</span>' +
            '<span><i style="border-top:2px dashed #DC2626;background:none;height:0;"></i>70% 紅線</span>' +
            '<span><i style="background:#DC2626;border-radius:50%;"></i>低於 70% 待補強</span>' +
          '</div>' +
          '<div class="wr-interpret-box">' +
            '<strong>判讀：</strong>' +
            (strong.length ? strong.slice(0, 2).map((x) => x.cat + " " + x.score + "%").join("、") + "表現好；" : "") +
            (weak.length
              ? '<span style="color:#DC2626;font-weight:800;">' + weak.map((x) => x.cat + " " + x.score + "%").join("、") + "低於 70%</span>，列為本梯練習項目。"
              : "六類皆達 70% 以上，維持現有節奏。") +
          '</div>' +
        '</div>' +

        '<div class="wr-section-card">' +
          '<h3 style="margin-top:0;">課前實績運用方式（每梯開課前）</h3>' +
          '<div class="wr-vert-steps">' +
            '<div class="wr-vstep"><div class="wr-vstep-num">01</div><div><strong>課前取得該梯學員實績</strong><p>開課前由教育編輯室取得該梯六類實績，僅供課程使用，不連接正式 SW。</p></div></div>' +
            '<div class="wr-vstep"><div class="wr-vstep-num">02</div><div><strong>比對 70% 基準線</strong><p>以 70% 為紅線，一眼看出強項與低於門檻的類別。</p></div></div>' +
            '<div class="wr-vstep"><div class="wr-vstep-num">03</div><div><strong>挑出最多 3 項進課堂對練</strong><p>從最低的開始挑（最多 3 項），交給 2-2 AI Coach 個人對練。</p></div></div>' +
          '</div>' +

          '<div class="wr-pick-summary">' +
            '<div class="wr-pick-col">' +
              '<div class="wr-pick-title">強項類別（≥ 80%）</div>' +
              '<div class="wr-pick-tags">' +
                (strong.length ? strong.map((x) => '<span class="tl-badge tl-green">' + x.cat + ' ' + x.score + '%</span>').join(" ") : '<span style="color:#6b7280;font-size:12.5px;">無</span>') +
              '</div>' +
            '</div>' +
            '<div class="wr-pick-col">' +
              '<div class="wr-pick-title">本梯待補強（低於 70%，最多 3 項）</div>' +
              '<div class="wr-pick-tags">' +
                (weak.length ? weak.map((x) => '<span class="tl-badge tl-red">' + x.cat + ' ' + x.score + '%</span>').join(" ") : '<span class="tl-badge tl-green">全部達標</span>') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div style="margin-top:14px;">' +
            '<button class="sw-btn-primary" id="btn-go-coach">前往 2-2 AI Coach 個人對練 →</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    $("btn-go-coach").addEventListener("click", () => {
      state.warRoomTab = "s2_coach";
      renderWarRoom(rootContainer);
    });
  }

  // ----- 2-2 AI Coach 個人對練（v15 p10） -----
  function renderWrCoach(body, sa, rootContainer) {
    const p = getProfile(sa.personality);
    const weak = getWeakCategories(sa, 3);
    const practiceList = weak.length ? weak : [{ cat: "輪胎", score: sa.scores["輪胎"] || 70 }];

    body.innerHTML =
      '<div class="wr-stage-banner stg-2">' +
        '<span class="wr-pill wr-pill-s2">第二階段｜2027 下半年｜訓練</span>' +
        '<strong>2-2 AI Coach 個人對練：依現場實績與銷售個性安排對練</strong>' +
        '<span class="wr-banner-goal">標準流程不變，只調說法</span>' +
      '</div>' +

      '<div class="wr-formula-bar">' +
        '<span><strong>AI Coach 2.0：</strong>2-1 課前實績（低於 70%，最多 3 項） × 1-1 銷售個性（<strong>' + esc(p.name) + '</strong>） → 課堂個人對練</span>' +
        '<button class="sw-btn-outline" id="btn-coach-switch-style" style="padding:5px 12px;font-size:12.5px;">調整銷售個性</button>' +
      '</div>' +

      '<div class="wr-steps-strip cols-4">' +
        '<div class="wr-step-chip"><strong>01 鎖定項目</strong><span>依課前六類實績，挑出低於 70% 項目（最多 3 項）作為個人練習題。</span></div>' +
        '<div class="wr-step-chip"><strong>02 套用銷售個性</strong><span>依課中確認的四型銷售個性調整話術；標準流程不變，只調說法。</span></div>' +
        '<div class="wr-step-chip"><strong>03 課堂個人對練</strong><span>課堂用 AI Coach 2.0 反覆模擬對練個人練習項目，由講師現場引導回饋。</span></div>' +
        '<div class="wr-step-chip"><strong>04 課後檢討調整</strong><span>課後講師看 SW 操作檢核成績與課前實績，調整下梯課程重點。</span></div>' +
      '</div>' +

      '<div class="wr-section-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
          '<h3 style="margin:0;">' + esc(sa.name) + ' 本梯個人對練清單（' + esc(p.name) + '｜' + esc(p.shortRule) + '）</h3>' +
          '<span class="wr-privacy-tag">課堂由講師現場引導回饋</span>' +
        '</div>' +
        '<div class="wr-coach-list">' +
          practiceList.map((item, idx) => {
            const line = (p.coachLines && p.coachLines[item.cat]) || p.tireLine;
            return (
              '<div class="wr-coach-card">' +
                '<div class="wr-coach-head">' +
                  '<div class="wr-coach-title">練習項目 ' + (idx + 1) + '：<strong>' + esc(item.cat) + '</strong></div>' +
                  '<span class="tl-badge ' + (item.score < 70 ? "tl-red" : "tl-yellow") + '">課前實績 ' + item.score + '%（' + (item.score < 70 ? "低於 70% 紅線" : "維持演練") + '）</span>' +
                '</div>' +
                '<div class="wr-coach-rule"><span>對應個性：<strong>' + esc(p.name) + '</strong>（' + esc(p.quadrant) + '）</span><span>對練原則：標準接待流程不變，只調整說明說法</span></div>' +
                '<div class="wr-coach-script">' +
                  '<div class="wr-coach-script-lbl">課堂對練話術範例（' + esc(p.shortRule) + '）</div>' +
                  '<div class="wr-coach-script-txt">' + esc(line) + '</div>' +
                '</div>' +
              '</div>'
            );
          }).join("") +
        '</div>' +
        '<div class="wr-foot-note">說明：本畫面呈現 AI Coach 2.0 依實績與個性派題的課堂對練規劃；實際語音互動於課堂搭配 AI Coach 2.0 執行，由講師現場引導回饋。</div>' +
      '</div>';

    $("btn-coach-switch-style").addEventListener("click", () => {
      state.warRoomTab = "s1_style";
      renderWarRoom(rootContainer);
    });
  }

  // ----- 2-3 講師結果看板（v15 p11） -----
  function renderWrInstructor(body) {
    body.innerHTML =
      '<div class="wr-stage-banner stg-2">' +
        '<span class="wr-pill wr-pill-s2">第二階段｜2027 下半年｜課後回饋</span>' +
        '<strong>2-3 講師結果看板：給專員回廠重點，並調整下梯課程</strong>' +
        '<span class="wr-banner-goal">僅講師與學員本人看得到｜不公開排名</span>' +
      '</div>' +

      '<div class="wr-section-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">' +
          '<div>' +
            '<h3 style="margin:0;">本梯學員結果看板（示意）｜1-2 SW 操作檢核 × 2-1 課前實績 × 1-1 銷售個性</h3>' +
            '<div class="wr-legend-inline">' +
              '<span><em class="tl-badge tl-green">≥ 80%</em> 綠燈（維持節奏）</span>' +
              '<span><em class="tl-badge tl-yellow">70–79%</em> 黃燈（觀察提醒）</span>' +
              '<span><em class="tl-badge tl-red">&lt; 70%</em> 紅燈（列為練習項目）</span>' +
            '</div>' +
          '</div>' +
          '<label style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;cursor:pointer;">' +
            '<input type="checkbox" id="chk-inst-only-red"' + (state.instructorOnlyRed ? " checked" : "") + ' /> 僅看紅燈 &lt; 70% 項目' +
          '</label>' +
        '</div>' +

        '<div class="sw-table-wrap">' +
          '<table class="sw-table wr-inst-table">' +
            '<thead><tr>' +
              '<th class="left">學員／銷售個性・SW 檢核</th>' +
              DATA.CATEGORIES.map((c) => "<th>" + esc(c) + "</th>").join("") +
              '<th class="left">判定情況與補強重點</th>' +
            '</tr></thead>' +
            '<tbody>' +
              state.sas.map((sa) => {
                const p = getProfile(sa.personality);
                const ex = getSaExamScore(sa);
                const caseObj = getInstructorCase(sa);
                const focus = getInstructorFocusText(sa);
                return (
                  '<tr>' +
                    '<td class="left">' +
                      '<div style="font-weight:800;color:#0F2B26;">' + esc(sa.name) + ' <span class="wr-inline-style">' + esc(p.name) + '</span></div>' +
                      '<div style="font-size:12px;margin-top:3px;">SW 檢核 <strong style="color:' + (ex.passed ? "#166534" : "#DC2626") + ';">' + ex.score + ' 分（' + (ex.passed ? "通過" : "未過") + '）</strong>' + (ex.live ? ' <span class="wr-live-tag">本機實測</span>' : "") + '</div>' +
                    '</td>' +
                    DATA.CATEGORIES.map((c) => {
                      const v = sa.scores[c];
                      const cls = v >= 80 ? "tl-green" : v >= 70 ? "tl-yellow" : "tl-red";
                      if (state.instructorOnlyRed && v >= 70) return '<td style="color:#D1D5DB;">—</td>';
                      return '<td><span class="tl-badge ' + cls + '">' + v + '%</span></td>';
                    }).join("") +
                    '<td class="left">' +
                      '<span class="wr-case-pill ' + caseObj.badgeCls + '">' + esc(caseObj.label) + '</span>' +
                      '<div style="font-size:12.5px;color:#374151;margin-top:4px;">' + esc(focus) + '</div>' +
                    '</td>' +
                  '</tr>'
                );
              }).join("") +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="wr-section-card">' +
        '<h3 style="margin-top:0;">四種情況判讀與講師做法</h3>' +
        '<div class="sw-table-wrap">' +
          '<table class="sw-table wr-cases-table">' +
            '<thead><tr><th class="left">四種情況</th><th>SW 操作檢核</th><th>課前六類實績</th><th class="left">講師回饋與補強（給專員回廠重點／調整下梯課程）</th></tr></thead>' +
            '<tbody>' +
              DATA.INSTRUCTOR_CASES.map((c) =>
                '<tr>' +
                  '<td class="left"><span class="wr-case-pill ' + c.badgeCls + '">' + esc(c.label) + '</span></td>' +
                  '<td><strong>' + esc(c.examRule) + '</strong></td>' +
                  '<td>' + esc(c.perfRule) + '</td>' +
                  '<td class="left">' + esc(c.action) + '</td>' +
                '</tr>'
              ).join("") +
            '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="wr-foot-note">權限說明：僅限本梯講師與學員本人檢視，不公開排名；講師課後比對 SW 操作檢核、實績與銷售個性，告訴專員回廠重點並調整下梯課程。</div>' +
      '</div>';

    $("chk-inst-only-red").addEventListener("change", (e) => {
      state.instructorOnlyRed = e.target.checked;
      renderWrInstructor(body);
    });
  }

  // ----- 3-1 戰術儀表板（v15 p12） -----
  function renderWrTactical(body, sa, rootContainer) {
    const p = getProfile(sa.personality);
    const tc = DATA.TACTICAL_CASE;

    body.innerHTML =
      '<div class="wr-stage-banner stg-3">' +
        '<span class="wr-pill wr-pill-s3">第三階段｜2028｜實戰</span>' +
        '<strong>3-1 戰術儀表板：回廠接待前，一頁快速掌握重點</strong>' +
        '<span class="wr-banner-goal">僅專員端顯示｜回廠接待前檢視畫面</span>' +
      '</div>' +

      '<div class="wr-tactical-layout">' +
        '<div class="wr-section-card wr-tactical-main">' +
          '<div class="wr-tactical-header">' +
            '<div>' +
              '<div class="wr-tactical-title">' + esc(tc.time) + ' ' + esc(tc.plate) + '｜' + esc(tc.title) + '</div>' +
              '<div class="wr-tactical-meta">里程 <strong>' + esc(tc.mileage) + '</strong>　・　顧客註記：<strong>' + esc(tc.customerNote) + '</strong></div>' +
            '</div>' +
            '<span class="wr-privacy-tag">僅專員端顯示</span>' +
          '</div>' +

          '<div class="wr-tactical-grid">' +
            '<div class="wr-tac-box">' +
              '<div class="wr-tac-num">1 車輛與車歷重點</div>' +
              '<ul>' + tc.historyPoints.map((x) => "<li>" + esc(x) + "</li>").join("") + '</ul>' +
            '</div>' +
            '<div class="wr-tac-box is-warn">' +
              '<div class="wr-tac-num">2 待修建議</div>' +
              '<ul>' + tc.deferredAdvice.map((x) => "<li>" + esc(x) + "</li>").join("") + '</ul>' +
            '</div>' +
            '<div class="wr-tac-box is-action">' +
              '<div class="wr-tac-num">3 本次建議項目</div>' +
              '<ul>' + tc.todayAdvice.map((x) => "<li>" + esc(x) + "</li>").join("") + '</ul>' +
            '</div>' +
            '<div class="wr-tac-box is-script">' +
              '<div class="wr-tac-num">4 對應話術（' + esc(p.name) + '）</div>' +
              '<p class="wr-tac-quote">' + esc(p.tacticalScript) + '</p>' +
              '<p class="wr-tac-analogy"><strong>比喻：</strong>' + esc(p.tacticalAnalogy) + '</p>' +
            '</div>' +
          '</div>' +

          '<div class="wr-tac-footer">' +
            '<div class="wr-tac-switcher">' +
              '<span>切換預覽四型話術：</span>' +
              ["advisor", "driver", "guardian", "steady"].map((k) => {
                const prof = DATA.PERSONALITY_PROFILES[k];
                return '<button class="wr-mini-pill' + (sa.personality === k ? " active" : "") + '" data-tac-style="' + k + '">' + esc(prof.shortName) + '</button>';
              }).join("") +
            '</div>' +
            '<button class="sw-btn-primary" id="btn-tac-to-visual">接待時出示 3-2 顧客圖解 →</button>' +
          '</div>' +
        '</div>' +

        '<div class="wr-section-card wr-tactical-side">' +
          '<h3 style="margin-top:0;">回廠接待用法</h3>' +
          '<div class="wr-vert-steps">' +
            '<div class="wr-vstep"><div class="wr-vstep-num">1</div><div><strong>接待前看一頁掌握重點</strong><p>接待顧客前先看車歷、待修與本次建議，快速掌握說明重點。</p></div></div>' +
            '<div class="wr-vstep"><div class="wr-vstep-num">2</div><div><strong>依銷售個性用對應話術</strong><p>對照自己的銷售個性選用適合說法，讓接待溝通更自然聚焦。</p></div></div>' +
            '<div class="wr-vstep"><div class="wr-vstep-num">3</div><div><strong>接待時出示顧客圖解</strong><p>向顧客說明追加項目時，搭配 3-2 顧客圖解幫助顧客一眼看懂。</p></div></div>' +
          '</div>' +
          '<div class="wr-foot-note">設計目的：把車歷、建議與話術整成一頁，讓專員接待前快速掌握重點（獨立系統，不連接正式 SW）。</div>' +
        '</div>' +
      '</div>';

    body.querySelectorAll("[data-tac-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sa.personality = btn.getAttribute("data-tac-style");
        renderWarRoom(rootContainer);
      });
    });
    $("btn-tac-to-visual").addEventListener("click", () => {
      state.warRoomTab = "s3_visual";
      renderWarRoom(rootContainer);
    });
  }

  // ----- 3-2 顧客圖解（v15 p13） -----
  function renderWrVisual(body) {
    const tv = DATA.TIRE_VISUAL_CASE;
    const cur = state.visualTireInput || tv.current;
    const colorFor = (v) => (v <= 2.2 ? "#DC2626" : "#16A34A");
    const bgFor = (v) => (v <= 2.2 ? "#FEE2E2" : "#DCFCE7");

    function renderMultiBar(label, vals) {
      return (
        '<div class="wr-mp-wheel">' +
          '<div class="wr-mp-lbl">' + label + '</div>' +
          '<div class="wr-mp-bars">' +
            vals.map((val, i) => {
              const pct = Math.min(100, Math.max(18, Math.round((val / 8) * 100)));
              const col = val <= 2.2 ? "#DC2626" : (val <= 3.0 ? "#D97706" : "#16A34A");
              return (
                '<div class="wr-mp-col">' +
                  '<div class="wr-mp-val" style="color:' + col + ';">' + val.toFixed(1) + '</div>' +
                  '<div class="wr-mp-track"><div class="wr-mp-fill" style="height:' + pct + '%;background:' + col + ';"></div></div>' +
                  '<div class="wr-mp-pos">' + (i === 0 ? "外" : i === 1 ? "中" : "內") + '</div>' +
                '</div>'
              );
            }).join("") +
          '</div>' +
        '</div>'
      );
    }

    body.innerHTML =
      '<div class="wr-stage-banner stg-3">' +
        '<span class="wr-pill wr-pill-s3">第三階段｜2028｜實戰</span>' +
        '<strong>3-2 顧客圖解：回廠接待時，用視覺對照表讓顧客一眼看懂</strong>' +
        '<span class="wr-banner-goal is-customer">✓ 直接展示給顧客</span>' +
      '</div>' +

      '<div class="wr-steps-strip cols-4">' +
        tv.steps.map((s) => '<div class="wr-step-chip is-compact"><strong>' + esc(s) + '</strong></div>').join("") +
      '</div>' +

      '<div class="wr-grid-2">' +
        '<div class="wr-section-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<h3 style="margin:0;">目前：一輪一個數值（示意）</h3>' +
            '<span class="wr-mini-tag">人工輸入單一數值</span>' +
          '</div>' +
          '<div class="wr-car-tires-grid">' +
            '<div class="wr-tire-box" style="background:' + bgFor(cur.fl) + ';border-color:' + colorFor(cur.fl) + ';"><span>前左輪</span><strong style="color:' + colorFor(cur.fl) + ';">' + Number(cur.fl).toFixed(1) + ' mm</strong></div>' +
            '<div class="wr-tire-box" style="background:' + bgFor(cur.fr) + ';border-color:' + colorFor(cur.fr) + ';"><span>前右輪</span><strong style="color:' + colorFor(cur.fr) + ';">' + Number(cur.fr).toFixed(1) + ' mm</strong></div>' +
            '<div class="wr-car-center-badge">四輪各一數值（示意）<br/><small>法定安全線 1.6 mm</small></div>' +
            '<div class="wr-tire-box" style="background:' + bgFor(cur.rl) + ';border-color:' + colorFor(cur.rl) + ';"><span>後左輪</span><strong style="color:' + colorFor(cur.rl) + ';">' + Number(cur.rl).toFixed(1) + ' mm</strong></div>' +
            '<div class="wr-tire-box" style="background:' + bgFor(cur.rr) + ';border-color:' + colorFor(cur.rr) + ';"><span>後右輪</span><strong style="color:' + colorFor(cur.rr) + ';">' + Number(cur.rr).toFixed(1) + ' mm</strong></div>' +
          '</div>' +
          '<div class="wr-foot-note">人工輸入單一數值，難看出各位置磨耗差異。</div>' +
        '</div>' +

        '<div class="wr-section-card is-future">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<h3 style="margin:0;">2027 新專案：無線胎紋量測工具（示意）</h3>' +
            '<span class="wr-pill wr-pill-s2">工具畫面示意</span>' +
          '</div>' +
          '<div class="wr-mp-grid">' +
            renderMultiBar("前左輪", tv.future2027.fl) +
            renderMultiBar("前右輪", tv.future2027.fr) +
            renderMultiBar("後左輪", tv.future2027.rl) +
            renderMultiBar("後右輪", tv.future2027.rr) +
          '</div>' +
          '<div class="wr-foot-note">每輪呈現多點數據與顏色標示，直接給顧客看圖，一眼看懂磨耗狀況（未來 2027 新專案無線量測工具回傳胎紋報告示意）。</div>' +
        '</div>' +
      '</div>' +

      '<div class="wr-section-card">' +
        '<div class="wr-grid-2" style="gap:16px;align-items:center;">' +
          '<div>' +
            '<div class="wr-result-kicker" style="color:#0F2B26;">對應話術範例（示意）</div>' +
            '<div class="wr-customer-quote">' + esc(tv.customerScript) + '</div>' +
          '</div>' +
          '<div>' +
            '<strong style="font-size:13.5px;color:#0F2B26;">接待時用法：</strong>' +
            '<ul class="wr-bullet-list" style="margin:6px 0 0;">' +
              '<li>接待前先看 3-1 戰術儀表板，接待時直接向顧客出示圖解。</li>' +
              '<li>搭配數據與顏色標示說明磨耗，讓顧客一眼看懂建議。</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>';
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

  // ----- Tab 3: 費用說明 (1:1 p-36.png) -----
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

      <!-- Selected Zone Inspection Items + Visual Diagram -->
      <div class="wo-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>${esc(z.title)}檢查項目（${esc(z.count)}）</strong>
          <button id="cost-clean-btn" class="wo-sc-btn is-outline">${state.customerCleanMode ? "返回專員畫面" : "切換給客人看（遮內部詞）"}</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${z.items.map((it) => `<span class="wo-remind-pill">${esc(it)}</span>`).join("")}
        </div>
        ${z.visualType !== "none" ? `<div style="margin-top:8px;">${renderVisualDiagramSvg(z.visualType)}</div>` : ""}
        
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
