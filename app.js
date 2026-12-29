// Smart Workshop iPad 模擬版 × 專員戰情室｜互動核心引擎
(function () {
  "use strict";

  const DATA = window.SW_DATA;
  let state = DATA.getInitialState();
  let simQuantities = { maint: 1, tire: 0, battery: 0, chem: 0 };

  // ===== Helpers =====
  const $ = (id) => document.getElementById(id);
  const fmtMoney = (n) => "$" + Number(n || 0).toLocaleString("zh-TW");
  const getActiveSa = () => state.sas.find((s) => s.id === state.activeSaId) || state.sas[0];
  const getProfile = (key) => DATA.PERSONALITY_PROFILES[key] || DATA.PERSONALITY_PROFILES.advisor;
  const getVehicle = (id) => state.vehicles.find((v) => v.id === id);

  function showToast(msg) {
    const box = $("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s";
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  function formatClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const days = ["日", "一", "二", "三", "四", "五", "六"];
    const yyyy = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return { time: hh + ":" + mm, date: "(" + days[now.getDay()] + ") " + yyyy + "/" + mo + "/" + dd };
  }

  function getVisibleVehicles() {
    let list = state.vehicles.filter((v) => {
      if (state.scope === "mine" && v.saId !== state.activeSaId && v.saId !== "sa-a") return false;
      if (state.scope === "mine" && state.activeSaId !== "sa-a" && v.saId !== state.activeSaId && v.saId !== "sa-a") return false;
      // In demo mode, keep primary 9 demo vehicles visible for whichever SA is active under "mine",
      // and show the 2 extra dealership vehicles when "all" is toggled!
      if (state.scope === "mine" && (v.id === "v-beh" || v.id === "v-9375")) return false;
      return true;
    });
    if (state.searchPlate.trim()) {
      const q = state.searchPlate.trim().toLowerCase();
      list = list.filter((v) => v.plate.toLowerCase().includes(q) || v.woNo.toLowerCase().includes(q) || v.ownerName.includes(q));
    }
    return list;
  }

  function getGreenAddonCount() {
    return state.vehicles.filter((v) => v.cardColor === "green" && v.midAddons.some((a) => a.status === "pending")).length;
  }

  // ===== Topbar & Sidebar Sync =====
  function syncChrome() {
    // SA switcher
    const sel = $("sa-switcher");
    sel.innerHTML = state.sas
      .map((sa) => {
        const p = getProfile(sa.personality);
        return '<option value="' + sa.id + '"' + (sa.id === state.activeSaId ? " selected" : "") + ">" + sa.shortName + "｜" + p.name + "</option>";
      })
      .join("");

    // Scope toggle
    const isAll = state.scope === "all";
    $("scope-mine").classList.toggle("active", !isAll);
    $("scope-all").classList.toggle("active", isAll);
    const track = $("scope-switch-track");
    track.classList.toggle("is-all", isAll);
    track.setAttribute("aria-checked", String(isAll));

    // Bell badge
    const greenCnt = getGreenAddonCount();
    const badge = $("bell-badge");
    badge.textContent = String(greenCnt);
    badge.classList.toggle("hidden", greenCnt === 0);

    // Sidebar active state
    document.querySelectorAll(".side-item").forEach((btn) => {
      const nav = btn.getAttribute("data-nav");
      btn.classList.toggle("active", nav === state.activeNav);
    });

    // Customer clean mode
    const appEl = $("app");
    appEl.classList.toggle("customer-clean-mode", state.customerCleanMode);
    $("customer-mode-bar").classList.toggle("hidden", !state.customerCleanMode);
  }

  // ===== Render Router =====
  function render() {
    syncChrome();
    const main = $("sw-main");
    switch (state.activeNav) {
      case "kanban":
        renderKanban(main);
        break;
      case "history":
        renderHistory(main);
        break;
      case "performance":
        renderPerformance(main);
        break;
      case "simulator":
        renderSimulator(main);
        break;
      case "booking":
        renderBooking(main);
        break;
      case "knowledge":
        renderKnowledge(main);
        break;
      case "cs":
        renderCsLibrary(main);
        break;
      case "aidict":
        renderAiDict(main);
        break;
      case "warroom":
        renderWarRoom(main);
        break;
      case "workorder":
        renderWorkOrder(main);
        break;
      default:
        renderKanban(main);
    }
    renderDrawer();
  }

  // ===== 1. SA 管理看板 (Authentic 5 Columns × 6 Card Colors) =====
  function renderKanban(container) {
    const clk = formatClock();
    const vehicles = getVisibleVehicles();
    const cols = [
      { key: "noshow", label: "失約" },
      { key: "booked", label: "預約未入" },
      { key: "waiting", label: "等候接待" },
      { key: "service", label: "保修" },
      { key: "ready", label: "待交" }
    ];

    const anprPlates = [
      { id: "v-bkn", plate: "BKN-2185", booked: true },
      { id: "v-akf", plate: "AKF-1316", booked: true },
      { id: "v-klm", plate: "KLM-8821", booked: false },
      { id: "v-0308", plate: "0308-GX", booked: true }
    ];

    container.innerHTML =
      '<div class="sw-subheader">' +
        '<div class="clock-box">' +
          '<span class="clock-time" id="live-clock-time">' + clk.time + "</span>" +
          '<span class="clock-date">' + clk.date + "</span>" +
        "</div>" +
        '<div class="anpr-strip">' +
          '<span class="anpr-label">» 車辨進場（點車牌直入）：</span>' +
          anprPlates.map((a) =>
            '<button class="anpr-chip ' + (a.booked ? "booked" : "walkin") + '" data-anpr-id="' + a.id + '">' +
              (a.booked ? "📅 " : "🚶 ") + a.plate +
            "</button>"
          ).join("") +
        "</div>" +
      "</div>" +
      '<div class="kanban-toolbar">' +
        '<div class="legend-row">' +
          '<span class="legend-item"><i class="swatch w"></i>預約／待交</span>' +
          '<span class="legend-item"><i class="swatch y"></i>維修中</span>' +
          '<span class="legend-item"><i class="swatch g"></i>技師送出追加</span>' +
          '<span class="legend-item"><i class="swatch go"></i>技師完成中報</span>' +
          '<span class="legend-item"><i class="swatch r"></i>超過預交時間</span>' +
          '<span class="legend-item"><i class="swatch p"></i>EM 對象</span>' +
        "</div>" +
        '<div class="plate-search-box">' +
          '<input id="kanban-search" class="plate-search-input" type="text" placeholder="搜尋車牌／工單／車主" value="' + state.searchPlate + '" />' +
          (state.searchPlate ? '<button class="sw-btn-outline" id="btn-clear-search" style="min-height:36px;padding:0 10px;">清除</button>' : "") +
        "</div>" +
      "</div>" +
      '<div class="kanban-board">' +
        cols.map((col) => {
          let colCars = vehicles.filter((v) => v.stage === col.key);
          // Authentic SW rule: Green cards (技師追加需求) pinned to top of 保修!
          if (col.key === "service") {
            colCars.sort((a, b) => (a.cardColor === "green" ? -1 : b.cardColor === "green" ? 1 : 0));
          }
          return (
            '<section class="kanban-col">' +
              '<div class="kanban-col-head">' +
                '<div class="col-title">' +
                  col.label +
                  (col.key === "ready"
                    ? ' <button class="ready-toggle-btn" id="btn-ready-filter">' + (state.readyFilter === "today" ? "當日" : "全部") + "</button>"
                    : "") +
                "</div>" +
                '<span class="col-count">' + colCars.length + "</span>" +
              "</div>" +
              '<div class="kanban-col-body">' +
                (colCars.length === 0
                  ? '<div style="text-align:center;color:#9CA3AF;font-size:12px;padding:24px 8px;">目前無車輛</div>'
                  : colCars.map((v) => renderKanbanCard(v)).join("")) +
              "</div>" +
            "</section>"
          );
        }).join("") +
      "</div>";

    // Bind events
    container.querySelectorAll("[data-anpr-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.drawerVehicleId = btn.getAttribute("data-anpr-id");
        renderDrawer();
      });
    });

    container.querySelectorAll("[data-card-id]").forEach((card) => {
      card.addEventListener("click", () => {
        state.drawerVehicleId = card.getAttribute("data-card-id");
        renderDrawer();
      });
    });

    const searchInput = $("kanban-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchPlate = e.target.value;
        renderKanban(container);
        const inp = $("kanban-search");
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      });
    }
    const clearBtn = $("btn-clear-search");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.searchPlate = "";
        renderKanban(container);
      });
    }
    const readyBtn = $("btn-ready-filter");
    if (readyBtn) {
      readyBtn.addEventListener("click", () => {
        state.readyFilter = state.readyFilter === "today" ? "all" : "today";
        showToast("待交顯示已切換為：" + (state.readyFilter === "today" ? "當日" : "全部"));
        renderKanban(container);
      });
    }
  }

  function renderKanbanCard(v) {
    const colorClass = v.cardColor === "white" ? "" : " color-" + v.cardColor;
    let warBadge = "";
    if (v.stage === "booked" || v.stage === "waiting") {
      warBadge = '<div class="war-pill-mini previsit">★ 點開 30 秒戰前卡</div>';
    } else if (v.cardColor === "green") {
      warBadge = '<div class="war-pill-mini addon">⚡ 技師追加待說明 → 中報</div>';
    } else if (v.cardColor === "green-outline") {
      warBadge = '<div class="war-pill-mini done">✓ 技師完成中報</div>';
    }
    return (
      '<button class="k-card' + colorClass + '" data-card-id="' + v.id + '">' +
        '<div class="k-top">' +
          "<span>" + v.timeLabel + "</span>" +
          "<span>" + v.woNo + "</span>" +
        "</div>" +
        '<div class="k-plate">' + v.plate + "</div>" +
        '<div class="k-meta">' +
          '<span class="k-icons">' +
            (v.isBooked ? "📅" : "🚶") + " " +
            (v.isInShop ? "☕" : "🔑") +
            (v.hasFIR ? ' <span style="color:#DC2626">🔧</span>' : "") +
            (v.isEM ? ' <span class="em-badge">EM</span>' : "") +
          "</span>" +
          "<span>" + (v.saLabel || v.ownerName) + "</span>" +
        "</div>" +
        warBadge +
      "</button>"
    );
  }

  // ===== Slide-over Vehicle Detail Panel + 30s Pre-Visit Card =====
  function renderDrawer() {
    const backdrop = $("drawer-backdrop");
    const drawer = $("vehicle-drawer");
    if (!state.drawerVehicleId) {
      backdrop.classList.add("hidden");
      drawer.classList.add("hidden");
      return;
    }
    const v = getVehicle(state.drawerVehicleId);
    if (!v) return;

    const sa = getActiveSa();
    const profile = getProfile(sa.personality);
    const weakCats = Object.entries(sa.scores).filter(([, val]) => val < 70);
    const openingLine = profile.previsitLines[v.primaryFocus] || profile.previsitLines.default;
    const hasPendingAddon = v.cardColor === "green" && v.midAddons.some((a) => a.status === "pending");

    backdrop.classList.remove("hidden");
    drawer.classList.remove("hidden");

    drawer.innerHTML =
      // Left: Authentic SW Vehicle Detail Panel (matching p-39.png)
      '<div class="drawer-sw-left">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<span style="background:#1F2937;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:4px;">' + stageLabel(v.stage) + "</span>" +
          '<button class="sw-btn-outline" id="btn-close-drawer" style="min-height:34px;padding:0 10px;">✕ 關閉</button>' +
        "</div>" +
        '<div class="drawer-plate">' + v.plate + "</div>" +
        '<div style="font-size:13px;font-weight:700;color:#374151;">' + v.model + "（" + v.year + "）</div>" +
        '<div class="drawer-kv">' +
          '<div class="drawer-kv-row"><span>工單號碼</span><strong>' + v.woNo + "</strong></div>" +
          '<div class="drawer-kv-row"><span>車主姓名</span><strong>' + v.ownerName + "</strong></div>" +
          '<div class="drawer-kv-row"><span>作業類別</span><strong>' + v.serviceType + "</strong></div>" +
          '<div class="drawer-kv-row"><span>目前里程</span><strong>' + v.mileage.toLocaleString() + " KM</strong></div>" +
          '<div class="drawer-kv-row"><span>負責技師</span><strong>' + v.techName + "</strong></div>" +
          '<div class="drawer-kv-row"><span>預交時間</span><strong>' + v.etaTime + "</strong></div>" +
        "</div>" +
        '<div class="sw-action-grid">' +
          '<button class="sw-action-tile" data-jump-tab="intake">🚗<span>入廠接待</span></button>' +
          '<button class="sw-action-tile" data-jump-tab="order">📋<span>工單開立</span></button>' +
          '<button class="sw-action-tile" data-jump-tab="cost">💲<span>費用說明</span></button>' +
          '<button class="sw-action-tile" data-jump-tab="confirm">✍️<span>工單確認</span></button>' +
          '<button class="sw-action-tile' + (hasPendingAddon ? " highlight-green" : "") + '" data-jump-tab="midreport">⚡<span>中間報告</span></button>' +
          '<button class="sw-action-tile" data-jump-tab="delivery">🔑<span>交車說明</span></button>' +
        "</div>" +
        '<button class="sw-btn-outline" id="btn-drawer-history" style="width:100%;">查看完整車輛歷史（16 項週期零件）</button>' +
      "</div>" +

      // Right: Integrated 30s Pre-Visit Card (專員戰情室)
      '<div class="drawer-war-right">' +
        '<div class="previsit-banner">' +
          "<div>" +
            "<h3>★ 30 秒戰前卡（自動抓取 4 個既有欄位・免手打）</h3>" +
            "<p>已同步你的風格：" + sa.shortName + "｜" + profile.name + "（" + profile.quadrant + "）</p>" +
          "</div>" +
          (hasPendingAddon
            ? '<button class="sw-btn-emerald" id="btn-direct-midreport">直跳 ⑤ 中間報告</button>'
            : '<button class="sw-btn-emerald" id="btn-enter-wo">進入工單作業（6 頁籤）</button>') +
        "</div>" +

        '<div class="four-fields-grid">' +
          '<div class="field-card"><div class="field-card-label">① 車歷摘要</div><div class="field-card-val">' + v.model + "・" + v.mileage.toLocaleString() + " KM（" + v.serviceType + "）</div></div>" +
          '<div class="field-card"><div class="field-card-label">② 上次工單顧客需求</div><div class="field-card-val">' + v.lastWoRequest + "</div></div>" +
          '<div class="field-card"><div class="field-card-label">③ 既有待修建議</div><div class="field-card-val" style="color:#B91C1C;">' + v.deferredAdvice + "</div></div>" +
          '<div class="field-card"><div class="field-card-label">④ 顧客註記</div><div class="field-card-val">' + v.customerNote + "</div></div>" +
        "</div>" +

        (weakCats.length > 0
          ? '<div class="weakness-alert"><strong>⚠ 你的低於 70% 弱項提醒：</strong>' +
              weakCats.map(([c, val]) => c + "（" + val + "%）").join("、") +
              " — 這台車剛好有對應機會，建議先用下方開口句破冰！</div>"
          : '<div class="weakness-alert" style="background:#DCFCE7;border-color:#86EFAC;color:#166534;"><strong>✓ 六類皆達 70% 以上：</strong>維持穩定開口節奏！</div>') +

        '<div class="opening-script-box">' +
          '<div class="opening-script-head">' +
            "<span>💬 專屬風格開口句（" + profile.name + "）</span>" +
            '<span style="font-size:11.5px;">' + profile.openingStyle + "</span>" +
          "</div>" +
          '<div class="opening-script-text">「' + openingLine + "」</div>" +
        "</div>" +

        (hasPendingAddon
          ? '<div class="card-box" style="border:2px solid #16A34A;background:#F0FDF4;">' +
              '<h4 style="color:#166534;margin-bottom:6px;">⚡ 技師已送出追加需求（綠色卡片）</h4>' +
              v.midAddons.filter((a) => a.status === "pending").map((a) =>
                '<div style="font-size:13px;margin-bottom:4px;">• <strong>' + a.name + "</strong>（" + fmtMoney(a.price * a.qty) + "）— " + a.techNote + "</div>"
              ).join("") +
              '<div style="margin-top:10px;"><button class="sw-btn-emerald" id="btn-direct-midreport-2">立即進入 ⑤ 中間報告向車主說明 →</button></div>' +
            "</div>"
          : "") +
      "</div>";

    $("btn-close-drawer").addEventListener("click", closeDrawer);
    drawer.querySelectorAll("[data-jump-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openWorkOrder(v.id, btn.getAttribute("data-jump-tab"));
      });
    });
    const enterWo = $("btn-enter-wo");
    if (enterWo) enterWo.addEventListener("click", () => openWorkOrder(v.id, "intake"));
    const directMid = $("btn-direct-midreport");
    if (directMid) directMid.addEventListener("click", () => openWorkOrder(v.id, "midreport"));
    const directMid2 = $("btn-direct-midreport-2");
    if (directMid2) directMid2.addEventListener("click", () => openWorkOrder(v.id, "midreport"));
    $("btn-drawer-history").addEventListener("click", () => {
      state.historyPlate = v.plate;
      state.drawerVehicleId = null;
      state.activeNav = "history";
      render();
    });
  }

  function closeDrawer() {
    state.drawerVehicleId = null;
    renderDrawer();
  }

  function openWorkOrder(vehicleId, tab) {
    state.activeVehicleId = vehicleId;
    state.activeWoTab = tab || "intake";
    state.drawerVehicleId = null;
    state.activeNav = "workorder";
    render();
  }

  function stageLabel(s) {
    return { noshow: "失約", booked: "預約未入", waiting: "等候接待", service: "保修", ready: "待交" }[s] || s;
  }

  // ===== 2. 車輛歷史 (1:1 16 Periodic Part Tiles + Past Work Orders) =====
  function renderHistory(container) {
    const v = state.vehicles.find((x) => x.plate === state.historyPlate) || state.vehicles[0];
    const parts = DATA.PERIODIC_PARTS_MAP[v.plate] || DATA.DEFAULT_PERIODIC_PARTS;

    container.innerHTML =
      '<div class="page-header-bar">' +
        '<h2 class="page-title">← ' + v.plate + " 車輛歷史</h2>" +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<select id="hist-plate-select" class="sa-select">' +
            state.vehicles.map((car) => '<option value="' + car.plate + '"' + (car.plate === v.plate ? " selected" : "") + ">" + car.plate + "｜" + car.ownerName + "（" + car.model + "）</option>").join("") +
          "</select>" +
          '<button class="sw-btn-dark" id="btn-hist-open-wo">開啟此車工單</button>' +
        "</div>" +
      "</div>" +
      '<div class="page-scroll">' +
        '<div class="card-box" style="margin-bottom:14px;">' +
          "<h4>基本資料與既有註記</h4>" +
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;font-size:13px;">' +
            "<div><span style='color:#6B7280'>車型年份：</span><strong>" + v.model + " (" + v.year + ")</strong></div>" +
            "<div><span style='color:#6B7280'>目前里程：</span><strong>" + v.mileage.toLocaleString() + " KM</strong></div>" +
            "<div><span style='color:#6B7280'>車主聯絡：</span><strong>" + v.ownerName + " / " + v.phone + "</strong></div>" +
            "<div><span style='color:#6B7280'>顧客註記：</span><strong style='color:#1D4ED8;'>" + v.customerNote + "</strong></div>" +
          "</div>" +
          '<div style="margin-top:10px;padding:10px;background:#FEF2F2;border-radius:6px;font-size:13px;color:#991B1B;">' +
            "<strong>上次工單顧客需求：</strong>" + v.lastWoRequest + "　｜　<strong>待修建議：</strong>" + v.deferredAdvice +
          "</div>" +
        "</div>" +

        '<div class="card-box" style="margin-bottom:14px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<h4 style="margin:0;">週期性零件更換紀錄（16 項・橘底＝曾更換、紅底＝已達週期提醒、灰底＝未換過）</h4>' +
          "</div>" +
          '<div class="periodic-grid">' +
            parts.map((p) => {
              const cls = !p.date ? "p-tile none" : p.alert ? "p-tile alert" : "p-tile";
              return (
                '<div class="' + cls + '">' +
                  '<div class="p-tile-top">' + p.name + "</div>" +
                  '<div class="p-tile-bot">' + (p.date ? p.date + "<br/>" + p.km : "無紀錄") + "</div>" +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</div>" +

        '<div class="card-box">' +
          "<h4>歷次進廠工單紀錄</h4>" +
          '<div class="history-timeline">' +
            '<div class="hist-card"><div style="font-size:12px;color:#6B7280;">2026/12/29（本次）</div><div style="font-weight:800;margin:4px 0;">' + v.serviceType + '</div><div style="font-size:12.5px;">' + v.mileage.toLocaleString() + ' KM｜工單 ' + v.woNo + '</div><div style="font-size:12px;color:#DC2626;font-weight:700;margin-top:4px;">進行中</div></div>' +
            '<div class="hist-card"><div style="font-size:12px;color:#6B7280;">2026/06/18</div><div style="font-weight:800;margin:4px 0;">定期保養</div><div style="font-size:12.5px;">' + Math.max(10000, v.mileage - 10200).toLocaleString() + ' KM｜國都新莊廠</div><div style="font-size:12px;color:#16A34A;font-weight:700;margin-top:4px;">已結清</div></div>' +
            '<div class="hist-card"><div style="font-size:12px;color:#6B7280;">2025/12/04</div><div style="font-weight:800;margin:4px 0;">定期保養＋煞車油</div><div style="font-size:12.5px;">' + Math.max(5000, v.mileage - 20300).toLocaleString() + ' KM｜國都新莊廠</div><div style="font-size:12px;color:#16A34A;font-weight:700;margin-top:4px;">已結清</div></div>' +
          "</div>" +
        "</div>" +
      "</div>";

    $("hist-plate-select").addEventListener("change", (e) => {
      state.historyPlate = e.target.value;
      renderHistory(container);
    });
    $("btn-hist-open-wo").addEventListener("click", () => openWorkOrder(v.id, "intake"));
  }

  // ===== 3. 實績管理 (Authentic 1:1 MBIS 據點 vs. 本社) =====
  function renderPerformance(container) {
    const tabs = [
      { key: "ops", label: "營運業績" },
      { key: "keyparts", label: "重點零件銷售" },
      { key: "periodic", label: "週期零件實施率" },
      { key: "em", label: "EM明細" }
    ];

    let tableHtml = "";
    if (state.perfTab === "ops") {
      tableHtml =
        '<table class="sw-table">' +
          '<thead><tr><th rowspan="2">項目</th><th colspan="2">有費定保台數</th><th colspan="2">一般有費台數</th><th colspan="2">一般有費收入</th></tr>' +
          "<tr><th>據點</th><th>本社</th><th>據點</th><th>本社</th><th>據點</th><th>本社</th></tr></thead>" +
          "<tbody>" +
            '<tr><td class="row-head">當日</td><td>42</td><td>762</td><td>58</td><td>1,015</td><td>468,200</td><td>8,004,880</td></tr>' +
            '<tr><td class="row-head">當月</td><td>812</td><td>8,991</td><td>1,084</td><td>11,653</td><td>8,920,400</td><td>92,141,996</td></tr>' +
            '<tr><td class="row-head">目標</td><td>1,150</td><td>22,940</td><td>1,480</td><td>29,645</td><td>12,200,000</td><td>229,319,721</td></tr>' +
            '<tr><td class="row-head">推進率</td><td><strong>71%</strong></td><td>39%</td><td><strong>73%</strong></td><td>39%</td><td><strong>73%</strong></td><td>40%</td></tr>' +
          "</tbody></table>";
    } else if (state.perfTab === "keyparts") {
      tableHtml =
        '<table class="sw-table">' +
          '<thead><tr><th>重點類別</th><th>據點當月</th><th>據點目標</th><th>據點達成率</th><th>本社平均</th></tr></thead>' +
          "<tbody>" +
            "<tr><td>輪胎（條）</td><td>184</td><td>260</td><td style='color:#DC2626;font-weight:800;'>71%</td><td>78%</td></tr>" +
            "<tr><td>電瓶（顆）</td><td>96</td><td>130</td><td style='color:#D97706;font-weight:800;'>74%</td><td>80%</td></tr>" +
            "<tr><td>化學品（瓶）</td><td>312</td><td>390</td><td style='color:#16A34A;font-weight:800;'>80%</td><td>76%</td></tr>" +
          "</tbody></table>";
    } else if (state.perfTab === "periodic") {
      tableHtml =
        '<table class="sw-table">' +
          '<thead><tr><th>週期性零件</th><th>到週期台數</th><th>實際更換台數</th><th>據點實施率</th><th>本社實施率</th></tr></thead>' +
          "<tbody>" +
            "<tr><td>煞車油</td><td>210</td><td>162</td><td>77%</td><td>74%</td></tr>" +
            "<tr><td>空調活性碳濾網</td><td>340</td><td>286</td><td>84%</td><td>79%</td></tr>" +
            "<tr><td>引擎內部清洗劑</td><td>290</td><td>209</td><td>72%</td><td>69%</td></tr>" +
          "</tbody></table>";
    } else {
      tableHtml =
        '<table class="sw-table">' +
          '<thead><tr><th>工單號碼</th><th>車號</th><th>專員</th><th>作業類別</th><th>預交達成</th></tr></thead>' +
          "<tbody>" +
            "<tr><td>1561313</td><td>APV-2738</td><td>服務專員陳培愷</td><td>EM 5萬定保</td><td style='color:#16A34A;font-weight:800;'>準時（42 分）</td></tr>" +
            "<tr><td>1561204</td><td>BML-3736</td><td>服務專員林雅婷</td><td>EM 3萬定保</td><td style='color:#16A34A;font-weight:800;'>準時（39 分）</td></tr>" +
          "</tbody></table>";
    }

    container.innerHTML =
      '<div class="page-header-bar">' +
        '<h2 class="page-title">據點實績管理 <span style="font-size:13px;color:#6B7280;font-weight:600;">國都新莊廠（連動 MBIS 營運實績）</span></h2>' +
        '<button class="sw-btn-forest" id="btn-perf-to-warroom">★ 點我對照：進入專員戰情室看個人六類分析 →</button>' +
      "</div>" +
      '<div class="sub-tabs">' +
        tabs.map((t) => '<button class="sub-tab' + (state.perfTab === t.key ? " active" : "") + '" data-perf-tab="' + t.key + '">' + t.label + "</button>").join("") +
      "</div>" +
      '<div class="page-scroll">' +
        '<div style="background:#FEF3C7;border:1px solid #FCD34D;border-radius:8px;padding:10px 14px;margin-bottom:14px;font-size:13px;color:#92400E;">' +
          "<strong>現行 SW 畫面說明：</strong>實績管理以「據點 vs. 本社」為單位，專員看不到自己六類哪一項掉隊、是沒開口還是沒成交。點右上角深綠按鈕即可對照新模組「專員戰情室」。" +
        "</div>" +
        '<div class="sw-table-wrap">' + tableHtml + "</div>" +
      "</div>";

    container.querySelectorAll("[data-perf-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.perfTab = btn.getAttribute("data-perf-tab");
        renderPerformance(container);
      });
    });
    $("btn-perf-to-warroom").addEventListener("click", () => {
      state.activeNav = "warroom";
      state.warRoomTab = "radar";
      render();
    });
  }

  // ===== 4. 模擬功能 (Interactive Quick Price Estimator) =====
  function renderSimulator(container) {
    const items = [
      { key: "maint", name: "定期保養基礎套餐（含全合成機油＋濾清器）", unit: "組", price: 3680 },
      { key: "tire", name: "原廠認證輪胎（含安裝平衡與氣嘴）", unit: "條", price: 4200 },
      { key: "battery", name: "TOYOTA 原廠電瓶（含電腦設定）", unit: "顆", price: 3680 },
      { key: "chem", name: "AIR CARE 蒸發器清潔／化學品保養", unit: "組", price: 2540 }
    ];
    const total = items.reduce((sum, it) => sum + it.price * (simQuantities[it.key] || 0), 0);

    container.innerHTML =
      '<div class="page-header-bar"><h2 class="page-title">模擬功能｜快速估價試算器</h2>' +
      '<button class="sw-btn-outline" id="btn-sim-reset">歸零重算</button></div>' +
      '<div class="page-scroll">' +
        '<div class="card-box">' +
          "<h4>勾選或調整數量，立即試算給車主的參考報價</h4>" +
          items.map((it) => {
            const q = simQuantities[it.key] || 0;
            return (
              '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #E5E7EB;gap:12px;">' +
                "<div><div style='font-weight:800;'>" + it.name + "</div><div style='font-size:12.5px;color:#6B7280;'>單價 " + fmtMoney(it.price) + " / " + it.unit + "</div></div>" +
                '<div style="display:flex;align-items:center;gap:10px;">' +
                  '<button class="sw-btn-outline" data-sim-dec="' + it.key + '" style="min-width:40px;">−</button>' +
                  '<strong style="min-width:28px;text-align:center;font-size:16px;">' + q + "</strong>" +
                  '<button class="sw-btn-dark" data-sim-inc="' + it.key + '" style="min-width:40px;">＋</button>' +
                  '<strong style="min-width:90px;text-align:right;">' + fmtMoney(q * it.price) + "</strong>" +
                "</div>" +
              "</div>"
            );
          }).join("") +
          '<div class="total-bar-black"><span>模擬估價合計（含工資與零件）</span><span>' + fmtMoney(total) + "</span></div>" +
        "</div>" +
      "</div>";

    container.querySelectorAll("[data-sim-inc]").forEach((b) => b.addEventListener("click", () => {
      const k = b.getAttribute("data-sim-inc");
      simQuantities[k] = (simQuantities[k] || 0) + 1;
      renderSimulator(container);
    }));
    container.querySelectorAll("[data-sim-dec]").forEach((b) => b.addEventListener("click", () => {
      const k = b.getAttribute("data-sim-dec");
      simQuantities[k] = Math.max(0, (simQuantities[k] || 0) - 1);
      renderSimulator(container);
    }));
    $("btn-sim-reset").addEventListener("click", () => {
      simQuantities = { maint: 0, tire: 0, battery: 0, chem: 0 };
      renderSimulator(container);
    });
  }

  // ===== 5. 預約確認 (完成報到 moves vehicle from 預約未入 -> 等候接待!) =====
  function renderBooking(container) {
    container.innerHTML =
      '<div class="page-header-bar"><h2 class="page-title">預約確認／迎賓明細（同 SRA002）</h2>' +
      '<span style="font-size:13px;color:#6B7280;">點「完成報到」會直接將車輛從看板「預約未入」移至「等候接待」</span></div>' +
      '<div class="page-scroll">' +
        '<div class="sw-table-wrap">' +
          '<table class="sw-table">' +
            "<thead><tr><th>已入廠</th><th>車號</th><th>工單號碼</th><th>預入時間</th><th>類別</th><th>專員</th><th>聯絡人</th><th>聯絡電話</th><th>確認結果</th><th>報到操作</th></tr></thead>" +
            "<tbody>" +
              state.bookings.map((b, idx) =>
                '<tr class="' + (b.needConfirm ? "row-pink" : "") + '">' +
                  "<td>" + (b.checkedIn ? "✅" : "—") + "</td>" +
                  "<td><strong>" + b.plate + "</strong></td>" +
                  '<td style="color:#1D4ED8;font-weight:700;">' + b.woNo + "</td>" +
                  "<td>" + b.time + "</td>" +
                  "<td>" + b.type + "</td>" +
                  "<td>" + b.sa + "</td>" +
                  "<td>" + b.contact + "</td>" +
                  "<td>" + b.phone + "</td>" +
                  "<td>" + b.status + "</td>" +
                  "<td>" +
                    (b.checkedIn
                      ? '<span style="color:#16A34A;font-weight:800;">已入廠</span>'
                      : '<button class="sw-btn-emerald" data-checkin-idx="' + idx + '" style="min-height:36px;padding:0 12px;">完成報到</button>') +
                  "</td>" +
                "</tr>"
              ).join("") +
            "</tbody>" +
          "</table>" +
        "</div>" +
      "</div>";

    container.querySelectorAll("[data-checkin-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-checkin-idx"));
        const bk = state.bookings[idx];
        bk.checkedIn = true;
        bk.needConfirm = false;
        bk.status = "已入廠";
        const car = state.vehicles.find((v) => v.plate === bk.plate);
        if (car && (car.stage === "booked" || car.stage === "noshow")) {
          car.stage = "waiting";
          car.cardColor = "white";
        }
        showToast(bk.plate + " 已完成報到！看板已移至「等候接待」");
        renderBooking(container);
      });
    });
  }

  // ===== 6. 商品知識 =====
  function renderKnowledge(container) {
    const tabs = [
      { key: "tire", label: "輪胎商品知識專區 (3)" },
      { key: "battery", label: "電瓶商品知識專區 (2)" },
      { key: "chem", label: "化學品專區 (2)" },
      { key: "periodic", label: "週期性零件專區 (2)" }
    ];
    const items = DATA.PRODUCT_KNOWLEDGE[state.knowledgeTab] || [];

    container.innerHTML =
      '<div class="page-header-bar"><h2 class="page-title">商品知識專區（重點推販／週期性零件白話說明）</h2></div>' +
      '<div class="sub-tabs">' +
        tabs.map((t) => '<button class="sub-tab' + (state.knowledgeTab === t.key ? " active" : "") + '" data-k-tab="' + t.key + '">' + t.label + "</button>").join("") +
      "</div>" +
      '<div class="page-scroll">' +
        items.map((it) =>
          '<div class="card-box" style="margin-bottom:12px;">' +
            '<h4 style="color:#0F2B26;">📘 ' + it.title + "</h4>" +
            '<p style="margin:0;font-size:14px;color:#374151;line-height:1.6;">' + it.body + "</p>" +
          "</div>"
        ).join("") +
      "</div>";

    container.querySelectorAll("[data-k-tab]").forEach((b) => b.addEventListener("click", () => {
      state.knowledgeTab = b.getAttribute("data-k-tab");
      renderKnowledge(container);
    }));
  }

  // ===== 7. CS 圖書館 =====
  function renderCsLibrary(container) {
    container.innerHTML =
      '<div class="page-header-bar"><h2 class="page-title">CS 圖書館（各類異議對應與服務標準・僅供內部使用）</h2></div>' +
      '<div class="page-scroll">' +
        DATA.CS_LIBRARY.map((c) =>
          '<div class="card-box" style="margin-bottom:12px;">' +
            '<span style="display:inline-block;background:#EFF6FF;color:#1D4ED8;font-size:11.5px;font-weight:800;padding:3px 8px;border-radius:999px;margin-bottom:6px;">' + c.tag + "</span>" +
            "<h4>" + c.title + "</h4>" +
            '<p style="margin:0;color:#374151;line-height:1.6;">' + c.body + "</p>" +
          "</div>"
        ).join("") +
      "</div>";
  }

  // ===== 8. AI智典 (Authentic Blue Header + Interactive Q&A) =====
  function renderAiDict(container) {
    const quickQs = [
      "車主自備機油要怎麼註記跟說明保固？",
      "看板出現綠色卡片（技師追加）怎麼處理？",
      "油電車（Hybrid）電瓶沒電有什麼前兆？",
      "iPad 轉圈圈或跳出「字串被截斷」怎麼排除？"
    ];

    container.innerHTML =
      '<div class="page-scroll" style="padding:12px 16px;">' +
        '<div class="aidict-shell">' +
          '<div class="aidict-head">' +
            "<span>🤖 AI智典（SW 內建知識庫）</span>" +
            '<span style="font-size:12px;font-weight:600;background:rgba(255,255,255,0.2);padding:4px 10px;border-radius:999px;">查規範／車輛知識・與「專員戰情室」明確分工</span>' +
          "</div>" +
          '<div class="aidict-tip">結構化提問範例：(年份 + 車名 + 部位 + 現象或是問題描述 + 預期需求)</div>' +
          '<div class="aidict-chat" id="aidict-chat">' +
            state.aiMessages.map((m) => '<div class="chat-bubble ' + m.role + '">' + m.text + "</div>").join("") +
          "</div>" +
          '<div style="padding:8px 14px;background:#FFFFFF;border-top:1px solid #E5E7EB;display:flex;gap:6px;flex-wrap:wrap;">' +
            quickQs.map((q) => '<button class="sw-btn-outline" data-quick-q="' + q + '" style="min-height:34px;font-size:12px;padding:0 10px;">' + q + "</button>").join("") +
          "</div>" +
          '<form class="aidict-input-row" id="aidict-form">' +
            '<input class="aidict-input" id="aidict-input" type="text" placeholder="請輸入您的問題..." />' +
            '<button type="submit" class="sw-btn-dark" style="background:#1E88E5;">填完送出</button>' +
          "</form>" +
        "</div>" +
      "</div>";

    const chatEl = $("aidict-chat");
    chatEl.scrollTop = chatEl.scrollHeight;

    function askAi(q) {
      if (!q.trim()) return;
      state.aiMessages.push({ role: "user", text: q.trim() });
      const hit = DATA.AIDICT_ANSWERS.find((a) => a.keywords.some((k) => q.includes(k)));
      const reply = hit
        ? hit.answer
        : "【AI智典】收到您的提問「" + q.trim() + "」。此模擬版已收錄『自備機油規範』『綠卡中報處理』『油電車電瓶』『iPad 網路與截斷排除』等常見知識；若想看個人六類雷達或練銷售話術，請點左側第 8 項「專員戰情室 ★」。";
      state.aiMessages.push({ role: "bot", text: reply });
      renderAiDict(container);
    }

    container.querySelectorAll("[data-quick-q]").forEach((b) => b.addEventListener("click", () => askAi(b.getAttribute("data-quick-q"))));
    $("aidict-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = $("aidict-input").value;
      askAi(val);
    });
  }

  // ===== 9. 第 8 項：專員戰情室 ★ (3 Tabs: Radar+Funnel | DISC Quiz | Manager Board) =====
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
          '<p style="font-size:12.5px;color:#6B7280;margin:0 0 12px;">去「SA看板 → 點綠卡 AKF-1316 → ⑤ 中間報告」點「同意追加／轉待修／刪除」，這裡的數字會即時跳動！</p>' +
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

  // ===== 10. Full 6-Tab Work Order Flow =====
  function renderWorkOrder(container) {
    const v = getVehicle(state.activeVehicleId) || state.vehicles[0];
    const clk = formatClock();
    const pendingAddons = v.midAddons.filter((a) => a.status === "pending").length;
    const tabs = [
      { key: "intake", label: "① 入廠接待" },
      { key: "order", label: "② 工單開立" },
      { key: "cost", label: "③ 費用說明" },
      { key: "confirm", label: "④ 工單確認" },
      { key: "midreport", label: "⑤ 中間報告", badge: pendingAddons },
      { key: "delivery", label: "⑥ 交車說明" }
    ];

    container.innerHTML =
      '<div class="wo-header">' +
        '<div class="wo-header-left">' +
          '<button class="sw-btn-outline internal-only" id="btn-wo-home" style="min-height:36px;padding:0 10px;">⌂ 回看板</button>' +
          '<span class="wo-plate">' + v.plate + "</span>" +
          '<span class="wo-meta">（工單：' + v.woNo + "）" + v.serviceType + "｜" + v.model + "</span>" +
          '<span class="wo-meta" style="margin-left:8px;">' + clk.time + " " + clk.date + "</span>" +
        "</div>" +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<button class="sw-btn-forest internal-only" id="btn-toggle-clean-mode">' +
            (state.customerCleanMode ? "退出給客人看模式" : "👁 一鍵「給客人看」純淨模式") +
          "</button>" +
        "</div>" +
      "</div>" +
      '<div class="wo-tabs">' +
        tabs.map((t) =>
          '<button class="wo-tab' + (state.activeWoTab === t.key ? " active" : "") + '" data-wo-tab="' + t.key + '">' +
            t.label +
            (t.badge ? ' <span class="wo-tab-badge">' + t.badge + "</span>" : "") +
          "</button>"
        ).join("") +
      "</div>" +
      '<div id="wo-tab-content" class="page-scroll" style="padding:14px 16px 24px;"></div>';

    const homeBtn = $("btn-wo-home");
    if (homeBtn) homeBtn.addEventListener("click", () => { state.activeNav = "kanban"; render(); });
    const cleanBtn = $("btn-toggle-clean-mode");
    if (cleanBtn) cleanBtn.addEventListener("click", () => {
      state.customerCleanMode = !state.customerCleanMode;
      render();
    });
    container.querySelectorAll("[data-wo-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeWoTab = btn.getAttribute("data-wo-tab");
        renderWorkOrder(container);
      });
    });

    const body = $("wo-tab-content");
    if (state.activeWoTab === "intake") renderWoIntake(body, v);
    else if (state.activeWoTab === "order") renderWoOrder(body, v);
    else if (state.activeWoTab === "cost") renderWoCost(body, v);
    else if (state.activeWoTab === "confirm") renderWoConfirm(body, v);
    else if (state.activeWoTab === "midreport") renderWoMidReport(body, v);
    else renderWoDelivery(body, v);
  }

  // ① 入廠接待
  function renderWoIntake(body, v) {
    const oils = ["E", "1/4", "1/2", "3/4", "F"];
    const stays = ["在廠", "離廠", "取送"];
    const allNotes = ["預約車已入廠", "原廠踏墊", "異常踏墊", "洗車", "洗車券", "車內吸塵", "自備機油", "剩油帶回", "舊品確認", "指定技師"];

    body.innerHTML =
      '<div class="card-box" style="margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
          '<div><div style="font-size:12px;color:#6B7280;margin-bottom:4px;">油量登記</div><div class="seg-group">' +
            oils.map((o) => '<button class="seg-btn' + (v.oilLevel === o ? " active" : "") + '" data-oil="' + o + '">' + o + "</button>").join("") +
          "</div></div>" +
          '<div><div style="font-size:12px;color:#6B7280;margin-bottom:4px;">候車方式</div><div class="seg-group">' +
            stays.map((s) => '<button class="seg-btn' + (v.stayType === s ? " active" : "") + '" data-stay="' + s + '">' + s + "</button>").join("") +
          "</div></div>" +
          '<div><div style="font-size:12px;color:#6B7280;margin-bottom:4px;">目前里程數 (KM)</div>' +
            '<input id="intake-mileage" type="number" value="' + v.mileage + '" style="height:40px;padding:0 10px;border:1px solid #D1D5DB;border-radius:6px;width:140px;font-weight:700;"/>' +
          "</div>" +
        "</div>" +
        '<div style="margin-bottom:12px;">' +
          '<label style="display:block;font-size:12.5px;font-weight:800;margin-bottom:4px;">顧客需求（可精簡記錄，避免字數截斷）</label>' +
          '<textarea id="intake-req" rows="2" style="width:100%;padding:8px 10px;border:1px solid #D1D5DB;border-radius:6px;">' + v.customerRequest + "</textarea>" +
        "</div>" +
        '<div style="margin-bottom:14px;">' +
          '<div style="font-size:12.5px;font-weight:800;margin-bottom:8px;">各項顧客註記（符合就打勾）</div>' +
          '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;">' +
            allNotes.map((n) =>
              '<label style="display:flex;align-items:center;gap:6px;font-size:13px;background:#F9FAFB;padding:8px;border-radius:6px;border:1px solid #E5E7EB;cursor:pointer;">' +
                '<input type="checkbox" data-note-chk="' + n + '"' + (v.notesChecked.includes(n) ? " checked" : "") + " /> " + n +
              "</label>"
            ).join("") +
          "</div>" +
        "</div>" +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<button class="sw-btn-dark" id="btn-intake-save">✓ 暫存資料</button>' +
          '<button class="sw-btn-emerald" id="btn-intake-next">下一步：② 工單開立 →</button>' +
        "</div>" +
      "</div>";

    body.querySelectorAll("[data-oil]").forEach((b) => b.addEventListener("click", () => { v.oilLevel = b.getAttribute("data-oil"); renderWoIntake(body, v); }));
    body.querySelectorAll("[data-stay]").forEach((b) => b.addEventListener("click", () => { v.stayType = b.getAttribute("data-stay"); v.isInShop = v.stayType === "在廠"; renderWoIntake(body, v); }));
    body.querySelectorAll("[data-note-chk]").forEach((chk) => chk.addEventListener("change", () => {
      const val = chk.getAttribute("data-note-chk");
      if (chk.checked && !v.notesChecked.includes(val)) v.notesChecked.push(val);
      if (!chk.checked) v.notesChecked = v.notesChecked.filter((x) => x !== val);
      v.customerNote = v.notesChecked.join("、") || "無特殊註記";
    }));
    $("btn-intake-save").addEventListener("click", () => {
      v.mileage = Number($("intake-mileage").value) || v.mileage;
      v.customerRequest = $("intake-req").value;
      showToast("入廠接待資料已暫存！");
    });
    $("btn-intake-next").addEventListener("click", () => {
      v.mileage = Number($("intake-mileage").value) || v.mileage;
      v.customerRequest = $("intake-req").value;
      state.activeWoTab = "order";
      renderWorkOrder($("sw-main"));
    });
  }

  // ② 工單開立 (Explicit internal banner + shortcuts + live total + 專員內部小抄)
  function renderWoOrder(body, v) {
    const sa = getActiveSa();
    const profile = getProfile(sa.personality);
    const total = v.workItems.reduce((s, it) => s + it.qty * it.price, 0);

    body.innerHTML =
      '<div class="internal-banner internal-only" style="border-radius:8px;margin-bottom:12px;">' +
        "<span>🔒 僅專員內部可見・不展示給顧客（點上方「③ 費用說明」再轉向給車主看）</span>" +
        '<span>同步風格：' + profile.name + "</span>" +
      "</div>" +
      '<div class="wo-grid-2">' +
        '<div class="card-box">' +
          '<div class="shortcut-bar">' +
            '<button class="shortcut-btn" id="btn-sc-auto">自動推薦（帶出定保週期）</button>' +
            '<button class="shortcut-btn blue" id="btn-sc-chem">已達週期化學品／6 類</button>' +
            '<button class="shortcut-btn" id="btn-sc-safety">安全健診（$0）</button>' +
            '<button class="shortcut-btn" id="btn-sc-ac">冷氣健診（$0）</button>' +
          "</div>" +
          "<h4>本次工單作業明細</h4>" +
          '<div class="sw-table-wrap">' +
            '<table class="sw-table">' +
              "<thead><tr><th>品號</th><th>項目名稱</th><th>類別</th><th>數量</th><th>小計</th><th>移除</th></tr></thead>" +
              "<tbody>" +
                v.workItems.map((it, idx) =>
                  "<tr>" +
                    "<td>" + it.code + "</td>" +
                    '<td class="left"><strong>' + it.name + "</strong></td>" +
                    "<td>" + it.cat + "</td>" +
                    "<td>" + it.qty + "</td>" +
                    "<td><strong>" + fmtMoney(it.qty * it.price) + "</strong></td>" +
                    '<td><button class="sw-btn-outline" data-del-item="' + idx + '" style="min-height:30px;padding:0 8px;">✕</button></td>' +
                  "</tr>"
                ).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
          '<div class="total-bar-black"><span>工單金額合計</span><span>' + fmtMoney(total) + "</span></div>" +
          '<div style="margin-top:12px;">' +
            '<div style="font-size:12.5px;font-weight:800;margin-bottom:8px;color:#374151;">您可能喜歡…（商品型錄一鍵加入）</div>' +
            '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
              DATA.CATALOG_ITEMS.slice(0, 3).map((c) =>
                '<div style="border:1px solid #E5E7EB;border-radius:8px;padding:10px;background:#F9FAFB;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">' +
                  '<div style="font-weight:800;font-size:12.5px;">' + c.name + "</div>" +
                  '<div style="font-size:12px;color:#6B7280;">' + fmtMoney(c.price) + "</div>" +
                  '<button class="sw-btn-outline" data-add-cat="' + c.code + '" style="min-height:34px;font-size:12px;">🛒 加入工單</button>' +
                "</div>"
              ).join("") +
            "</div>" +
          "</div>" +
        "</div>" +

        // Right: 專員內部小抄
        '<div class="cheat-card internal-only">' +
          '<span class="cheat-tag">★ 專員內部小抄｜' + profile.name + "</span>" +
          '<h4 style="margin:0 0 8px;">白話類比話術（對應本車機會）</h4>' +
          '<div style="font-size:13px;line-height:1.6;margin-bottom:10px;"><strong>🛞 輪胎說法：</strong>' + profile.cheatAnalogies.tire + "</div>" +
          '<div style="font-size:13px;line-height:1.6;margin-bottom:10px;"><strong>🔋 電瓶說法：</strong>' + profile.cheatAnalogies.battery + "</div>" +
          '<div style="font-size:13px;line-height:1.6;margin-bottom:12px;"><strong>🧪 化學品說法：</strong>' + profile.cheatAnalogies.chem + "</div>" +
          '<button class="sw-btn-emerald" id="btn-order-to-cost" style="width:100%;">前往 ③ 費用說明（給車主看視覺圖）→</button>' +
        "</div>" +
      "</div>";

    function addItemOnce(item) {
      if (v.workItems.some((x) => x.code === item.code)) {
        showToast("工單內已有「" + item.name + "」（避免重複索引鍵）");
        return;
      }
      v.workItems.push({ id: "w-" + Date.now(), code: item.code, name: item.name, cat: item.cat, qty: 1, price: item.price });
      showToast("已加入工單：" + item.name);
      renderWoOrder(body, v);
    }

    $("btn-sc-auto").addEventListener("click", () => addItemOnce(DATA.CATALOG_ITEMS[5]));
    $("btn-sc-chem").addEventListener("click", () => addItemOnce(DATA.CATALOG_ITEMS[1]));
    $("btn-sc-safety").addEventListener("click", () => addItemOnce({ code: "CHK-SAFE", name: "20 項行車安全健診", cat: "一般／其他", price: 0 }));
    $("btn-sc-ac").addEventListener("click", () => addItemOnce({ code: "CHK-AC", name: "冷氣系統免費健診", cat: "一般／其他", price: 0 }));
    body.querySelectorAll("[data-add-cat]").forEach((b) => b.addEventListener("click", () => {
      const c = DATA.CATALOG_ITEMS.find((x) => x.code === b.getAttribute("data-add-cat"));
      if (c) addItemOnce(c);
    }));
    body.querySelectorAll("[data-del-item]").forEach((b) => b.addEventListener("click", () => {
      v.workItems.splice(Number(b.getAttribute("data-del-item")), 1);
      renderWoOrder(body, v);
    }));
    const nextBtn = $("btn-order-to-cost");
    if (nextBtn) nextBtn.addEventListener("click", () => { state.activeWoTab = "cost"; renderWorkOrder($("sw-main")); });
  }

  // Visual Comparison Diagrams (Tire Tread / Battery CCA / Brake Pad)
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
  function renderWoCost(body, v) {
    const zInfo = DATA.ZONE_DETAILS[state.activeZone] || DATA.ZONE_DETAILS.tire;
    const total = v.workItems.reduce((s, it) => s + it.qty * it.price, 0);

    body.innerHTML =
      '<div class="wo-grid-2">' +
        '<div class="zone-stage">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<h4 style="margin:0;">點擊車輛分區出示檢查項目與視覺對照圖</h4>' +
            '<span style="font-size:12px;color:#6B7280;">建議點「輪胎」「引擎室」「底盤和車身」試看！</span>' +
          "</div>" +
          '<div class="zone-row-top">' +
            zoneBtn("engine", "引擎室", "9項目", true) +
            zoneBtn("cabin", "駕駛室", "9項目", false) +
            zoneBtn("trunk", "車廂", "3項目", false) +
            zoneBtn("chassis", "底盤和車身", "6項目", true) +
          "</div>" +
          '<div class="car-svg-wrap">' +
            '<svg viewBox="0 0 520 185" width="100%" style="max-width:480px;height:165px;">' +
              // Stylized transparent cutaway car silhouette
              '<ellipse cx="260" cy="158" rx="215" ry="14" fill="#CBD5E1" opacity="0.55"/>' +
              '<path d="M55 128 C58 98 85 84 135 80 L195 45 C235 38 305 38 355 52 L420 82 C455 86 472 102 472 128 L462 142 L64 142 Z" fill="rgba(15,43,38,0.08)" stroke="#1F2937" stroke-width="2.5"/>' +
              '<path d="M180 82 L210 53 L332 53 L382 82 Z" fill="rgba(255,255,255,0.75)" stroke="#64748B" stroke-width="1.5"/>' +
              // Interactive clickable hotspots on car
              '<g style="cursor:pointer" data-zone="engine"><rect x="78" y="92" width="68" height="34" rx="6" fill="' + (state.activeZone === "engine" ? "#DC2626" : "#F59E0B") + '" opacity="0.85"/><text x="112" y="113" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">引擎室</text></g>' +
              '<g style="cursor:pointer" data-zone="cabin"><rect x="215" y="58" width="90" height="24" rx="5" fill="' + (state.activeZone === "cabin" ? "#0F2B26" : "#64748B") + '" opacity="0.8"/><text x="260" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">駕駛室</text></g>' +
              '<g style="cursor:pointer" data-zone="chassis"><rect x="195" y="112" width="130" height="22" rx="5" fill="' + (state.activeZone === "chassis" ? "#D97706" : "#475569") + '" opacity="0.85"/><text x="260" y="127" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">底盤與煞車</text></g>' +
              // Front & Rear Tires (clickable)
              '<g style="cursor:pointer" data-zone="tire"><circle cx="132" cy="140" r="28" fill="#111827" stroke="' + (state.activeZone === "tire" ? "#DC2626" : "#9CA3AF") + '" stroke-width="4"/><circle cx="132" cy="140" r="13" fill="#E5E7EB"/></g>' +
              '<g style="cursor:pointer" data-zone="tire"><circle cx="388" cy="140" r="28" fill="#111827" stroke="' + (state.activeZone === "tire" ? "#DC2626" : "#9CA3AF") + '" stroke-width="4"/><circle cx="388" cy="140" r="13" fill="#E5E7EB"/><text x="388" y="104" text-anchor="middle" font-size="11.5" font-weight="800" fill="#DC2626">▼ 後輪 2.2mm</text></g>' +
            "</svg>" +
          "</div>" +
          '<div class="zone-row-bot">' +
            zoneBtn("light", "燈光", "8項目", false) +
            zoneBtn("tire", "輪胎", "4項目", true) +
            zoneBtn("other", "其他", "0項目", false) +
          "</div>" +
          renderVisualDiagramSvg(zInfo.visualType) +
          '<div style="margin-top:10px;padding:10px 12px;background:#F9FAFB;border-radius:8px;border:1px solid #E5E7EB;">' +
            '<div style="font-weight:800;font-size:13px;margin-bottom:6px;">' + zInfo.title + " 檢查項目：</div>" +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              zInfo.items.map((x) => '<span style="background:#fff;border:1px solid #D1D5DB;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600;">✓ ' + x + "</span>").join("") +
            "</div>" +
          "</div>" +
        "</div>" +

        // Right: Clean Customer Quote
        '<div class="card-box">' +
          '<h3 style="margin-bottom:10px;">本次作業費用明細（透明報價）</h3>' +
          '<div class="sw-table-wrap">' +
            '<table class="sw-table">' +
              "<thead><tr><th>作業與零件項目</th><th>數量</th><th>金額</th></tr></thead>" +
              "<tbody>" +
                v.workItems.map((it) => '<tr><td class="left">' + it.name + "</td><td>" + it.qty + "</td><td><strong>" + fmtMoney(it.qty * it.price) + "</strong></td></tr>").join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
          '<div class="total-bar-black"><span>本次預估總金額</span><span>' + fmtMoney(total) + "</span></div>" +
          '<p style="font-size:12px;color:#6B7280;margin:10px 0 14px;">* 定保檢查項目遵循原廠車主手冊制定，實際追加項目將於施工前先向您確認報價。</p>' +
          '<button class="sw-btn-emerald" id="btn-cost-to-confirm" style="width:100%;">確認費用，前往 ④ 工單確認簽名 →</button>' +
        "</div>" +
      "</div>";

    body.querySelectorAll("[data-zone]").forEach((el) => el.addEventListener("click", () => {
      state.activeZone = el.getAttribute("data-zone");
      renderWoCost(body, v);
    }));
    $("btn-cost-to-confirm").addEventListener("click", () => {
      state.activeWoTab = "confirm";
      renderWorkOrder($("sw-main"));
    });
  }

  function zoneBtn(key, title, cnt, hasAlert) {
    return (
      '<button class="zone-btn' + (state.activeZone === key ? " active" : "") + (hasAlert ? " has-alert" : "") + '" data-zone="' + key + '">' +
        "<span>" + title + (hasAlert ? " ●" : "") + "</span>" +
        '<span class="z-cnt">' + cnt + "</span>" +
      "</button>"
    );
  }

  // ④ 工單確認 (Working HTML5 Signature Pad + Dispatches to Yellow 保修)
  function renderWoConfirm(body, v) {
    const total = v.workItems.reduce((s, it) => s + it.qty * it.price, 0);

    body.innerHTML =
      '<div class="wo-grid-2">' +
        '<div class="card-box">' +
          "<h3>工單確認與派工設定</h3>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">' +
            '<div><label style="font-size:12px;color:#6B7280;display:block;margin-bottom:4px;">預交日期</label><input type="text" value="2026-12-29" readonly style="width:100%;height:38px;padding:0 10px;border:1px solid #D1D5DB;border-radius:6px;background:#F9FAFB;"/></div>' +
            '<div><label style="font-size:12px;color:#6B7280;display:block;margin-bottom:4px;">預交時間</label><input id="confirm-eta" type="text" value="' + v.etaTime + '" style="width:100%;height:38px;padding:0 10px;border:1px solid #D1D5DB;border-radius:6px;font-weight:700;"/></div>' +
          "</div>" +
          '<div style="background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;padding:10px 12px;margin-bottom:14px;font-size:13px;">' +
            "<div><strong>車號：</strong>" + v.plate + "｜<strong>車主：</strong>" + v.ownerName + "</div>" +
            '<div style="margin-top:4px;"><strong>本次確認項目：</strong>' + v.workItems.length + " 項｜<strong>預估金額：</strong>" + fmtMoney(total) + "</div>" +
          "</div>" +
          '<div style="font-size:13px;font-weight:800;margin-bottom:6px;">顧客確認簽名區（支援手指觸控或滑鼠直接簽名）</div>' +
          '<div class="sig-canvas-wrap"><canvas id="sig-canvas" width="520" height="170"></canvas></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px;">' +
            '<button class="sw-btn-outline" id="btn-sig-clear">清除簽名</button>' +
            '<button class="sw-btn-danger" id="btn-sig-submit" style="min-height:44px;padding:0 20px;">✎ 顧客簽名確認並派工</button>' +
          "</div>" +
        "</div>" +

        // Mini Bay Schedule Preview (1:1 p-37.png)
        '<div class="card-box">' +
          "<h3>廠內車位排程預覽</h3>" +
          '<div style="font-size:12.5px;color:#6B7280;margin-bottom:10px;">確認簽名後會同步發送取車憑證至車主 My Toyota APP，並於看板轉為黃色「保修中」。</div>' +
          '<div class="sw-table-wrap">' +
            '<table class="sw-table">' +
              "<thead><tr><th>技師／車位</th><th>14:00</th><th>15:00</th><th>16:00</th></tr></thead>" +
              "<tbody>" +
                '<tr><td><strong>車位 1｜技師廖世傑</strong></td><td colspan="2" style="background:#DBEAFE;color:#1D4ED8;font-weight:800;">' + v.plate + '（排定）</td><td>空檔</td></tr>' +
                '<tr><td><strong>車位 2｜技師張俊傑</strong></td><td colspan="2" style="background:#CCF5D3;color:#15803D;font-weight:800;">AKF-1316（中報）</td><td>空檔</td></tr>' +
                '<tr><td><strong>車位 3｜技師林振豪</strong></td><td>空檔</td><td colspan="2" style="background:#FEF9C3;color:#92400E;font-weight:800;">BEH-3737</td></tr>' +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</div>" +
      "</div>";

    // Init HTML5 Signature Pad
    const canvas = $("sig-canvas");
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111827";
    let drawing = false;
    let hasSigned = v.signed;

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches ? e.touches[0] : e;
      return {
        x: ((touch.clientX - rect.left) / rect.width) * canvas.width,
        y: ((touch.clientY - rect.top) / rect.height) * canvas.height
      };
    }
    const startDraw = (e) => { drawing = true; hasSigned = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const moveDraw = (e) => { if (!drawing) return; e.preventDefault(); const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const endDraw = () => { drawing = false; };

    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", moveDraw);
    window.addEventListener("mouseup", endDraw);
    canvas.addEventListener("touchstart", startDraw, { passive: false });
    canvas.addEventListener("touchmove", moveDraw, { passive: false });
    canvas.addEventListener("touchend", endDraw);

    $("btn-sig-clear").addEventListener("click", () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      hasSigned = false;
    });
    $("btn-sig-submit").addEventListener("click", () => {
      v.etaTime = $("confirm-eta").value || v.etaTime;
      v.signed = true;
      v.stage = "service";
      if (v.cardColor !== "green") v.cardColor = "yellow";
      showToast(v.plate + " 顧客已簽名確認！看板已轉為黃色「保修中」");
      state.activeNav = "kanban";
      render();
    });
  }

  // ⑤ 中間報告 (Green-card add-on actions updating War Room Funnel live!)
  function renderWoMidReport(body, v) {
    const sa = getActiveSa();
    const profile = getProfile(sa.personality);
    const pending = v.midAddons.filter((a) => a.status === "pending");
    const addonTotal = pending.reduce((s, a) => s + a.price * a.qty, 0);
    const baseTotal = v.workItems.reduce((s, it) => s + it.price * it.qty, 0);

    body.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px;">' +
        '<div class="seg-group internal-only">' +
          '<button class="seg-btn' + (state.midReportView === "cheat" ? " active" : "") + '" id="btn-mid-cheat">★ 專員小抄視角</button>' +
          '<button class="seg-btn' + (state.midReportView === "customer" ? " active" : "") + '" id="btn-mid-cust">👁 給客人看視覺圖</button>' +
        "</div>" +
        '<span style="font-size:12.5px;color:#0F2B26;font-weight:700;">點「同意追加／轉待修／刪除」會即時更新「專員戰情室」三層漏斗與看板卡片！</span>' +
      "</div>" +

      (pending.length === 0
        ? '<div class="card-box" style="text-align:center;padding:28px;">' +
            '<h3 style="color:#16A34A;">✓ 本車目前無待處理的技師追加項目</h3>' +
            '<p style="color:#6B7280;">若想體驗綠色卡片中報連動，可切回看板點 <strong>AKF-1316</strong> 或 <strong>BKN-2185</strong>，或按右上角「重設模擬」。</p>' +
            '<div style="display:flex;gap:10px;justify-content:center;margin-top:12px;">' +
              '<button class="sw-btn-forest" id="btn-mid-to-wr">去看戰情室漏斗更新 →</button>' +
              '<button class="sw-btn-emerald" id="btn-mid-to-deliv">前往 ⑥ 交車說明 →</button>' +
            "</div>" +
          "</div>"
        : pending.map((a) =>
            '<div class="card-box" style="margin-bottom:14px;border:2px solid #16A34A;">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">' +
                "<div>" +
                  '<span style="background:#DCFCE7;color:#166534;font-size:11.5px;font-weight:800;padding:3px 8px;border-radius:999px;">技師追加項目｜' + a.cat + "</span>" +
                  '<h3 style="margin:6px 0 4px;">' + a.name + "（" + fmtMoney(a.price * a.qty) + "）</h3>" +
                  '<div style="font-size:13px;color:#374151;">技師實測紀錄：<strong>' + a.techNote + "</strong></div>" +
                "</div>" +
                '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                  '<button class="sw-btn-emerald" data-mid-act="accept" data-aid="' + a.id + '">✓ 同意追加（入工單＋算成交）</button>' +
                  '<button class="sw-btn-dark" data-mid-act="defer" data-aid="' + a.id + '">轉待修（帶入交車提醒）</button>' +
                  '<button class="sw-btn-outline" data-mid-act="delete" data-aid="' + a.id + '">刪除</button>' +
                "</div>" +
              "</div>" +
              (state.midReportView === "customer" || state.customerCleanMode
                ? renderVisualDiagramSvg(a.zone === "tire" ? "tire" : "battery")
                : '<div class="cheat-card internal-only" style="margin-top:12px;">' +
                    '<span class="cheat-tag">內部小抄｜' + profile.name + "</span>" +
                    '<div style="font-size:13.5px;font-weight:700;">' + (a.zone === "tire" ? profile.cheatAnalogies.tire : profile.cheatAnalogies.battery) + "</div>" +
                  "</div>") +
            "</div>"
          ).join("")) +

      '<div class="total-bar-dark"><span>本次追加項目小計</span><span>' + fmtMoney(addonTotal) + "</span></div>" +
      '<div class="total-bar-dark" style="margin-top:6px;"><span>原工單金額小計</span><span>' + fmtMoney(baseTotal) + "</span></div>" +
      '<div class="total-bar-black"><span>金額合計</span><span>' + fmtMoney(addonTotal + baseTotal) + "</span></div>";

    const btnCheat = $("btn-mid-cheat");
    const btnCust = $("btn-mid-cust");
    if (btnCheat) btnCheat.addEventListener("click", () => { state.midReportView = "cheat"; renderWoMidReport(body, v); });
    if (btnCust) btnCust.addEventListener("click", () => { state.midReportView = "customer"; renderWoMidReport(body, v); });

    const toWr = $("btn-mid-to-wr");
    if (toWr) toWr.addEventListener("click", () => { state.activeNav = "warroom"; state.warRoomTab = "radar"; render(); });
    const toDeliv = $("btn-mid-to-deliv");
    if (toDeliv) toDeliv.addEventListener("click", () => { state.activeWoTab = "delivery"; renderWorkOrder($("sw-main")); });

    body.querySelectorAll("[data-mid-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-mid-act");
        const aid = btn.getAttribute("data-aid");
        const item = v.midAddons.find((x) => x.id === aid);
        if (!item) return;

        sa.funnel.opportunities += 1;
        if (act === "accept") {
          item.status = "accepted";
          v.workItems.push({ id: "w-" + Date.now(), code: "ADD-01", name: item.name, cat: item.cat, qty: item.qty, price: item.price });
          sa.funnel.pitched += 1;
          sa.funnel.closed += 1;
          if (sa.scores[item.cat] !== undefined) sa.scores[item.cat] = Math.min(100, sa.scores[item.cat] + 4);
          showToast("✓ 已同意追加！加入工單並同步更新「專員戰情室」成交率");
        } else if (act === "defer") {
          item.status = "deferred";
          sa.funnel.pitched += 1;
          v.deliveryDeferred.push({
            name: item.cat,
            riskLevel: item.riskLevel,
            lineTiming: item.lineTiming,
            phenomenon: item.phenomenon,
            impact: item.impact
          });
          showToast("已轉待修！已自動寫入 ⑥ 交車說明高風險待修建議");
        } else {
          item.status = "deleted";
          showToast("已移除該追加項目，並同步記錄至戰情室漏斗");
        }

        // If no more pending add-ons, switch card to 白底綠字 (完成中報)!
        if (!v.midAddons.some((x) => x.status === "pending")) {
          v.cardColor = "green-outline";
        }
        syncChrome();
        renderWoMidReport(body, v);
      });
    });
  }

  // ⑥ 交車說明 (Final bill + Official 高風險待修建議 + 完成交車)
  function renderWoDelivery(body, v) {
    const total = v.workItems.reduce((s, it) => s + it.qty * it.price, 0);

    body.innerHTML =
      '<div class="wo-grid-2">' +
        '<div class="card-box">' +
          "<h3>本次交車結帳明細</h3>" +
          '<div class="sw-table-wrap">' +
            '<table class="sw-table">' +
              "<thead><tr><th>作業與零件項目</th><th>數量</th><th>金額</th></tr></thead>" +
              "<tbody>" +
                v.workItems.map((it) => '<tr><td class="left">' + it.name + "</td><td>" + it.qty + "</td><td><strong>" + fmtMoney(it.qty * it.price) + "</strong></td></tr>").join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
          '<div class="total-bar-black"><span>應收總金額</span><span>' + fmtMoney(total) + "</span></div>" +
          '<div style="margin-top:14px;display:flex;justify-content:flex-end;">' +
            '<button class="sw-btn-emerald" id="btn-finish-delivery" style="min-height:46px;padding:0 24px;">🔑 完成交車說明（看板轉「待交」）</button>' +
          "</div>" +
        "</div>" +

        '<div class="card-box">' +
          "<h3>高風險待修建議與 LINE 推播時機（官方標準）</h3>" +
          (v.deliveryDeferred.length === 0
            ? '<p style="color:#6B7280;font-size:13px;">本車目前無轉待修項目（若於 ⑤ 中間報告點「轉待修」，會自動帶入這裡並排定 LINE 推播）。</p>'
            : '<div class="sw-table-wrap"><table class="sw-table">' +
                "<thead><tr><th>分級</th><th>推播時程</th><th>項目／現象</th><th>影響性說明</th></tr></thead>" +
                "<tbody>" +
                  v.deliveryDeferred.map((d) =>
                    "<tr>" +
                      '<td><span class="tl-badge ' + (d.riskLevel === "優先處理" ? "tl-red" : "tl-green") + '">' + d.riskLevel + "</span></td>" +
                      "<td><strong>" + d.lineTiming + "</strong></td>" +
                      "<td><strong>" + d.name + "</strong><br/>" + d.phenomenon + "</td>" +
                      '<td class="left" style="font-size:12.5px;">' + d.impact + "</td>" +
                    "</tr>"
                  ).join("") +
                "</tbody>" +
              "</table></div>") +
          '<div style="margin-top:12px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;padding:10px 12px;font-size:12px;color:#4B5563;">' +
            "<strong>和泰官方推播規則：</strong>優先處理（輪胎、電瓶、煞車來令片、煞車油等）＝<strong>離廠 7 天後 LINE 推播</strong>；建議處理（避震器、皮帶、傳動軸）＝<strong>離廠 2 個月後 LINE 推播</strong>。" +
          "</div>" +
        "</div>" +
      "</div>";

    $("btn-finish-delivery").addEventListener("click", () => {
      v.stage = "ready";
      v.cardColor = "white";
      showToast(v.plate + " 已完成交車說明！看板已移至「待交」");
      state.activeNav = "kanban";
      render();
    });
  }

  // ===== Global Event Wiring =====
  function initEvents() {
    // Brand / Home click
    const goHome = () => { state.activeNav = "kanban"; state.drawerVehicleId = null; render(); };
    $("btn-home-brand").addEventListener("click", goHome);
    $("brand-title-click").addEventListener("click", goHome);

    // Scope toggle (自有預約 / 全廠預約)
    const setScope = (sc) => {
      state.scope = sc;
      showToast(sc === "all" ? "已切換為「全廠預約」（看板顯示全廠車輛＋開放廠長看板）" : "已切換為「自有預約」");
      render();
    };
    $("scope-mine").addEventListener("click", () => setScope("mine"));
    $("scope-all").addEventListener("click", () => setScope("all"));
    $("scope-switch-track").addEventListener("click", () => setScope(state.scope === "mine" ? "all" : "mine"));

    // SA switcher
    $("sa-switcher").addEventListener("change", (e) => {
      state.activeSaId = e.target.value;
      const sa = getActiveSa();
      showToast("已切換登入專員：" + sa.name + "（" + getProfile(sa.personality).name + "）");
      render();
    });

    // Reset simulation
    $("btn-reset-sim").addEventListener("click", () => {
      state = DATA.getInitialState();
      simQuantities = { maint: 1, tire: 0, battery: 0, chem: 0 };
      showToast("已重設所有模擬資料與看板狀態！");
      render();
    });

    // Refresh
    $("btn-refresh").addEventListener("click", () => {
      showToast("已同步最新車辨與看板狀態");
      render();
    });

    // Notification popover
    $("btn-notify").addEventListener("click", () => {
      const pop = $("notify-popover");
      if (!pop.classList.contains("hidden")) {
        pop.classList.add("hidden");
        return;
      }
      const greens = state.vehicles.filter((v) => v.cardColor === "green" && v.midAddons.some((a) => a.status === "pending"));
      pop.innerHTML =
        '<div style="font-weight:800;margin-bottom:8px;display:flex;justify-content:space-between;"><span>技師追加與待辦通知</span><button id="close-pop" style="border:none;background:none;font-weight:800;">✕</button></div>' +
        (greens.length === 0
          ? '<div style="font-size:13px;color:#6B7280;">目前無未處理的綠色卡片追加通知。</div>'
          : greens.map((g) =>
              '<div style="padding:8px;background:#F0FDF4;border:1px solid #86EFAC;border-radius:8px;margin-bottom:6px;font-size:13px;">' +
                "<strong>⚡ " + g.plate + "</strong> 技師送出 " + g.midAddons.filter((a) => a.status === "pending").length + " 項追加需求" +
                '<div style="margin-top:6px;"><button class="sw-btn-emerald" data-pop-mid="' + g.id + '" style="min-height:32px;padding:0 10px;font-size:12px;">立即前往中間報告</button></div>' +
              "</div>"
            ).join(""));
      pop.classList.remove("hidden");
      $("close-pop").addEventListener("click", () => pop.classList.add("hidden"));
      pop.querySelectorAll("[data-pop-mid]").forEach((b) => b.addEventListener("click", () => {
        pop.classList.add("hidden");
        openWorkOrder(b.getAttribute("data-pop-mid"), "midreport");
      }));
    });

    // Exit customer clean mode
    $("btn-exit-customer-mode").addEventListener("click", () => {
      state.customerCleanMode = false;
      render();
    });

    // Left 7+1 sidebar navigation
    document.querySelectorAll(".side-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeNav = btn.getAttribute("data-nav");
        state.drawerVehicleId = null;
        render();
      });
    });

    // Drawer backdrop close
    $("drawer-backdrop").addEventListener("click", closeDrawer);

    // Live clock updater
    setInterval(() => {
      const el = $("live-clock-time");
      if (el) el.textContent = formatClock().time;
    }, 30000);
  }

  initEvents();
  render();
})();
