/* Smart Workshop 課後考核模組（SW 專員版操作測驗＋軌跡紀錄） */
(function () {
  "use strict";

  const STORAGE_KEY = "sw_exam_records_v1";
  const PASS_SCORE = 80;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function fmtDuration(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return pad2(m) + ":" + pad2(r);
  }

  function fmtDelta(ms) {
    const s = Math.max(0, Math.round((ms || 0) / 100) / 10);
    return "+" + s.toFixed(1) + " 秒";
  }

  function nowClock() {
    const d = new Date();
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }

  function fmtDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso || "");
    return (
      d.getFullYear() + "/" + pad2(d.getMonth() + 1) + "/" + pad2(d.getDate()) +
      " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes())
    );
  }

  function findVehicle(state, plate) {
    return ((state && state.vehicles) || []).find(function (v) { return v.plate === plate; });
  }

  // ===== 5 大關卡、20 個檢查點（共 100 分，80 分及格）=====
  const TASKS = [
    {
      id: "t1",
      num: 1,
      title: "看板判讀與車歷查詢",
      points: 20,
      scenario:
        "早上準備接待前，請先在「SA 管理看板」找出技師已送出追加需求的車輛並點開查看詳細資料；另外，請查詢預約車 TST-1001 的「車輛歷史」，並展開「基本資料」確認車主與車身資訊。",
      checks: [
        {
          id: "c1_green_card",
          title: "找出技師送出追加需求的車輛並開啟詳細資料",
          points: 6,
          manualPage: "手冊 p.8、p.38",
          howToFix: "在 SA 管理看板中，綠色卡片代表技師送出追加需求（本題為 TST-1002），點選該卡片即可查看詳細資料。",
          test: function (s) { return ((s._examFlags && s._examFlags.drawerOpened) || []).includes("TST-1002"); }
        },
        {
          id: "c1_hist_view",
          title: "查詢預約車 TST-1001 的車輛歷史",
          points: 7,
          manualPage: "手冊 p.9、p.19",
          howToFix: "從左側「車輛歷史」或車牌查詢進入 TST-1001 的車歷頁面，查看週期零件與過往保養紀錄。",
          test: function (s) { return ((s._examFlags && s._examFlags.historyViewed) || []).includes("TST-1001"); }
        },
        {
          id: "c1_hist_basic",
          title: "在 TST-1001 車輛歷史展開「基本資料」",
          points: 7,
          manualPage: "手冊 p.19",
          howToFix: "在 TST-1001 車輛歷史頁面上方點選「基本資料」列展開，確認車主、電話、車身與引擎號碼。",
          test: function (s) { return ((s._examFlags && s._examFlags.historyBasicOpened) || []).includes("TST-1001"); }
        }
      ]
    },
    {
      id: "t2",
      num: 2,
      title: "入廠接待登記",
      points: 20,
      scenario:
        "預約車 TST-1001（車主柯文安）已進廠。請幫他完成入廠接待：勾選「預約車已入廠」，依車主需求勾選「洗車」與「舊品確認」，將里程數更新為 60800，顧客需求填寫包含「胎紋」或「後輪」的檢查說明，最後記得暫存資料。",
      checks: [
        {
          id: "c2_open_intake",
          title: "開啟 TST-1001「入廠接待」頁籤",
          points: 3,
          manualPage: "手冊 p.23",
          howToFix: "點選 TST-1001 卡片進入「入廠接待」頁籤進行進廠登記。",
          test: function (s) { return ((s._examFlags && s._examFlags.intakeVisited) || []).includes("TST-1001"); }
        },
        {
          id: "c2_booked_in",
          title: "勾選「預約車已入廠」",
          points: 5,
          manualPage: "手冊 p.24",
          howToFix: "預約車進廠接待時，務必勾選顧客註記中的「預約車已入廠」。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v.notesChecked.includes("預約車已入廠"));
          }
        },
        {
          id: "c2_notes",
          title: "依情境勾選「洗車」與「舊品確認」",
          points: 4,
          manualPage: "手冊 p.24",
          howToFix: "在入廠接待的顧客註記區，將車主交代的「洗車」與「舊品確認」兩項都打勾。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v.notesChecked.includes("洗車") && v.notesChecked.includes("舊品確認"));
          }
        },
        {
          id: "c2_mileage_req",
          title: "更新里程為 60800 並記錄後輪胎紋檢查需求",
          points: 4,
          manualPage: "手冊 p.24",
          howToFix: "將里程數欄位改為 60800，並在顧客需求欄位填入包含「胎紋」或「後輪」的檢查說明。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && Number(v.mileage) === 60800 && /胎紋|後輪/.test(v.customerRequest || ""));
          }
        },
        {
          id: "c2_save_intake",
          title: "暫存入廠接待資料",
          points: 4,
          manualPage: "手冊 p.24",
          howToFix: "登記完成後點選左下角「暫存資料」，避免資料遺失並更新車輛狀態。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v._intakeSaved);
          }
        }
      ]
    },
    {
      id: "t3",
      num: 3,
      title: "工單開立與商品加入",
      points: 20,
      scenario:
        "接著維護 TST-1001 的工單：請在「工單開立」帶出定保週期的自動推薦項目，並透過「商品型錄」或「服務項目」再匯入至少 1 項額外商品／套餐到工單，最後暫存工單內容（注意不可誤刪主定保項目）。",
      checks: [
        {
          id: "c3_auto_rec",
          title: "使用「自動推薦」帶入定保週期項目",
          points: 7,
          manualPage: "手冊 p.29",
          howToFix: "在工單開立快捷鍵區點選「自動推薦」，一鍵帶出定保週期性零件項目。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v._autoRecommended && v.workItems.some(function (i) { return i.code === "AUTO-01"; }));
          }
        },
        {
          id: "c3_import_extra",
          title: "從「商品型錄」或「服務項目」匯入至少 1 項商品至工單",
          points: 7,
          manualPage: "手冊 p.32、p.34",
          howToFix: "點選工單右上角「商品型錄」或「服務項目」，勾選／加入商品後按「匯出到工單」或「匯入」。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            const baseCodes = ["HSWL01", "111T0W16", "90915-YZZ", "AUTO-01"];
            return !!(v && v._extraItemImported && v.workItems.some(function (i) { return !baseCodes.includes(i.code); }));
          }
        },
        {
          id: "c3_save_order",
          title: "保留主定保項目並暫存工單內容",
          points: 6,
          manualPage: "手冊 p.28–29",
          howToFix: "確認 T60 定保主項目 (HSWL01) 仍在工單中，並點選右下角「暫存資料」。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v._orderSaved && v.workItems.some(function (i) { return i.code === "HSWL01"; }));
          }
        }
      ]
    },
    {
      id: "t4",
      num: 4,
      title: "費用說明與工單確認派工",
      points: 20,
      scenario:
        "工單維護完成後，請在 TST-1001 的「費用說明」點選至少 1 個檢查分區向顧客說明檢查項目；接著切換到「工單確認」，將預交時間設定為 17:00，完成「顧客簽名」並「儲存」派工。",
      checks: [
        {
          id: "c4_cost_zone",
          title: "在「費用說明」點選任一檢查分區出示檢查項目",
          points: 5,
          manualPage: "手冊 p.35",
          howToFix: "切換至「費用說明」頁籤，點選車圖周圍任一分區方塊（如輪胎、引擎室等）向顧客說明檢查項目。",
          test: function (s) {
            const clicked = s._examFlags && s._examFlags.costZonesClicked && s._examFlags.costZonesClicked["TST-1001"];
            return !!(clicked && clicked.length > 0);
          }
        },
        {
          id: "c4_eta",
          title: "在「工單確認」將預交時間設定為 17:00",
          points: 5,
          manualPage: "手冊 p.36",
          howToFix: "在「工單確認」頁籤的預交時間欄位將時間調整為 17:00。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v.etaTime === "17:00");
          }
        },
        {
          id: "c4_sign",
          title: "完成「工單確認」顧客簽名",
          points: 5,
          manualPage: "手冊 p.36",
          howToFix: "在「工單確認」點選「顧客簽名」，簽名後按「確認簽名並派工」。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v.signed);
          }
        },
        {
          id: "c4_dispatch",
          title: "完成工單儲存與派工（車輛進度轉為保修）",
          points: 5,
          manualPage: "手冊 p.8、p.36",
          howToFix: "簽名完成並按「儲存」或「確認簽名並派工」，讓車輛從等候接待轉入保修階段。",
          test: function (s) {
            const v = findVehicle(s, "TST-1001");
            return !!(v && v._confirmSaved && v.stage === "service");
          }
        }
      ]
    },
    {
      id: "t5",
      num: 5,
      title: "中間報告追加與交車說明",
      points: 20,
      scenario:
        "保修中的 TST-1002 有 2 項技師追加需求：顧客同意更換「後輪輪胎」，但「輔助電瓶」本次先不換、請改為「轉待修」，確認後完成中間報告「顧客簽名」並「儲存」。最後，請開啟待交車 TST-1008 的「交車說明」，完成「顧客簽名」並按「桌邊結帳鎖定」。",
      checks: [
        {
          id: "c5_mid_approve",
          title: "TST-1002 中間報告將「後輪輪胎」按「同意追加」",
          points: 4,
          manualPage: "手冊 p.38–39",
          howToFix: "進入 TST-1002「中間報告」，針對後輪輪胎追加項目點選「同意追加」。",
          test: function (s) {
            const v = findVehicle(s, "TST-1002");
            const tire = v && v.midAddons.find(function (a) { return a.id === "m-02-1"; });
            return !!(tire && tire.status === "accepted");
          }
        },
        {
          id: "c5_mid_defer",
          title: "TST-1002 中間報告將「輔助電瓶」按「轉待修」",
          points: 4,
          manualPage: "手冊 p.39",
          howToFix: "顧客本次不施作的輔助電瓶應按「轉待修」（不要直接刪除），以便後續 LINE 追蹤提醒。",
          test: function (s) {
            const v = findVehicle(s, "TST-1002");
            const bat = v && v.midAddons.find(function (a) { return a.id === "m-02-2"; });
            return !!(bat && bat.status === "deferred");
          }
        },
        {
          id: "c5_mid_sign_save",
          title: "TST-1002 中間報告完成「顧客簽名」並「儲存」",
          points: 4,
          manualPage: "手冊 p.39",
          howToFix: "確認追加與總金額後，點選中間報告下方「顧客簽名」並按「儲存」回傳技師。",
          test: function (s) {
            const v = findVehicle(s, "TST-1002");
            return !!(v && v._midSigned && v._midSaved);
          }
        },
        {
          id: "c5_deliv_sign",
          title: "待交車 TST-1008「交車說明」完成「顧客簽名」",
          points: 4,
          manualPage: "手冊 p.41–42",
          howToFix: "從看板待交區點選 TST-1008 進入「交車說明」，點選下方紅色列「顧客簽名」。",
          test: function (s) { return !!(s.deliverySignDone && s.deliverySignDone["v-08"]); }
        },
        {
          id: "c5_deliv_lock",
          title: "待交車 TST-1008「交車說明」按下「桌邊結帳鎖定」",
          points: 4,
          manualPage: "手冊 p.42–44",
          howToFix: "完成交車說明與簽名後，點選右下角「桌邊結帳鎖定」進入結帳程序。",
          test: function (s) {
            const v = findVehicle(s, "TST-1008");
            return !!(v && v._deliveryLocked);
          }
        }
      ]
    }
  ];

  // ===== 成績紀錄 localStorage（安全 try/catch）=====
  function loadRecords() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveRecords(records) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      return true;
    } catch (_) {
      return false;
    }
  }

  // ===== 考核執行狀態 =====
  const exam = {
    mode: "idle", // idle | start | running | confirmSubmit | result | records
    trainee: "",
    taskIdx: 0,
    dockCollapsed: false,
    startedAt: 0,
    lastTrailAt: 0,
    timerId: null,
    trail: [],
    viewingRecord: null,
    storageWarning: false
  };

  const NAV_LABELS = {
    kanban: "SA 管理看板",
    history: "車輛歷史",
    performance: "實績管理",
    simulator: "模擬功能",
    booking: "預約確認",
    knowledge: "商品知識",
    cs: "CS 圖書館",
    aidict: "AI智典",
    warroom: "專員戰情室",
    workorder: "工單畫面"
  };

  const TAB_LABELS = {
    intake: "入廠接待",
    order: "工單開立",
    cost: "費用說明",
    confirm: "工單確認",
    midreport: "中間報告",
    delivery: "交車說明"
  };

  const SUB_LABELS = {
    walkaround: "環車檢查",
    services: "服務項目",
    catalog: "商品型錄"
  };

  function currentScreenLabel() {
    const app = window.SW_APP;
    if (!app) return "主畫面";
    const s = app.getState();
    if (s.activeNav === "workorder") {
      const v = (s.vehicles || []).find(function (x) { return x.id === s.activeWoId; });
      const plate = v ? v.plate : "";
      const sub = s.activeWoSub ? (SUB_LABELS[s.activeWoSub] || s.activeWoSub) : (TAB_LABELS[s.activeWoTab] || s.activeWoTab);
      return (plate ? plate + "｜" : "") + sub;
    }
    if (s.activeNav === "history") {
      return "車輛歷史｜" + (s.historyPlate || "");
    }
    return NAV_LABELS[s.activeNav] || s.activeNav;
  }

  function pushTrail(action, kind, screenOverride) {
    if (exam.mode !== "running") return;
    const now = Date.now();
    const elapsedMs = now - exam.startedAt;
    const deltaMs = exam.lastTrailAt ? now - exam.lastTrailAt : 0;
    exam.lastTrailAt = now;
    const entry = {
      elapsedMs: elapsedMs,
      deltaMs: deltaMs,
      ts: nowClock(),
      taskNum: exam.taskIdx + 1,
      screen: screenOverride || currentScreenLabel(),
      action: String(action || "").slice(0, 140),
      kind: kind || "click"
    };
    const prev = exam.trail[exam.trail.length - 1];
    if (prev && prev.action === entry.action && prev.screen === entry.screen && entry.deltaMs < 250) {
      return;
    }
    exam.trail.push(entry);
  }

  // ===== 全域操作軌跡監聽（僅在考核進行中生效）=====
  const inputTimers = new WeakMap();

  function describeElement(el) {
    if (!el) return "";
    const txt = (el.getAttribute("aria-label") || el.innerText || el.value || el.getAttribute("title") || "").replace(/\s+/g, " ").trim();
    return txt.slice(0, 40);
  }

  document.addEventListener("click", function (e) {
    if (exam.mode !== "running") return;
    const target = e.target;
    if (!target || target.closest("#exam-root") || target.closest("#btn-open-exam")) return;
    if (target.tagName === "CANVAS") return;
    const btn = target.closest("button, [data-wo-tab], [data-wotab], [data-zkey], [data-mid-ok], [data-mid-defer], [data-mid-del], [data-sc], [data-psd-open], .kb-card, .anpr-pill, .delivery-sign-cell, #hist-basic-toggle, #wo-open-walkaround");
    if (!btn) return;
    const label = describeElement(btn);
    if (label) pushTrail("點選「" + label + "」", "click");
  }, true);

  document.addEventListener("change", function (e) {
    if (exam.mode !== "running") return;
    const target = e.target;
    if (!target || target.closest("#exam-root")) return;
    if (target.type === "checkbox") {
      const lbl = target.getAttribute("data-note-cb") || target.getAttribute("data-pkg") || describeElement(target.closest("label")) || "核取方塊";
      pushTrail((target.checked ? "勾選" : "取消勾選") + "「" + lbl + "」", "input");
    } else if (target.tagName === "SELECT") {
      const field = target.closest(".sra-field");
      const k = field && field.querySelector("label") ? field.querySelector("label").textContent.trim() : "選單";
      pushTrail("選擇 " + k + "：" + target.value, "input");
    } else if (target.type === "time") {
      pushTrail("設定預交時間：" + target.value, "input");
    }
  }, true);

  document.addEventListener("input", function (e) {
    if (exam.mode !== "running") return;
    const target = e.target;
    if (!target || target.closest("#exam-root")) return;
    if (target.type === "checkbox" || target.type === "time" || target.tagName === "SELECT") return;
    if (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA") return;
    clearTimeout(inputTimers.get(target));
    const timer = setTimeout(function () {
      const field = target.closest(".sra-field");
      const k = field && field.querySelector("label") ? field.querySelector("label").textContent.trim() : (target.placeholder || "欄位");
      pushTrail("輸入 " + k + "：" + String(target.value || "").slice(0, 40), "input");
    }, 450);
    inputTimers.set(target, timer);
  }, true);

  // ===== 接收 app.js 語意事件 =====
  let lastNavKey = "";
  function onAppEvent(type, detail) {
    if (exam.mode !== "running") return;
    if (type === "nav") {
      const key = [detail.nav, detail.plate, detail.woTab, detail.woSub].join("|");
      if (key === lastNavKey) return;
      lastNavKey = key;
      const scr = currentScreenLabel();
      if (detail.nav === "simulator") {
        pushTrail("進入未納入考核的「模擬功能」頁面", "mistake", scr);
      } else {
        pushTrail("切換畫面至「" + scr + "」", "nav", scr);
      }
    } else if (type === "drawer_open") {
      pushTrail("開啟車輛詳細資料（" + detail.plate + "）", "milestone");
    } else if (type === "history_basic") {
      pushTrail("展開 " + detail.plate + " 基本資料", "milestone");
    } else if (type === "intake_save") {
      pushTrail("暫存 " + detail.plate + " 入廠接待資料", "milestone");
    } else if (type === "order_auto") {
      pushTrail("執行 " + detail.plate + " 自動推薦", "milestone");
    } else if (type === "order_import") {
      pushTrail("從" + detail.source + "匯入 " + detail.count + " 項至 " + detail.plate + " 工單", "milestone");
    } else if (type === "order_save") {
      pushTrail("暫存 " + detail.plate + " 工單內容", "milestone");
    } else if (type === "cost_zone") {
      pushTrail("在費用說明點選檢查分區（" + detail.zone + "）", "milestone");
    } else if (type === "confirm_sign") {
      pushTrail("完成 " + detail.plate + " 工單確認顧客簽名並派工", "milestone");
    } else if (type === "confirm_save") {
      pushTrail("儲存並派工 " + detail.plate + " 工單", "milestone");
    } else if (type === "mid_sign") {
      pushTrail("完成 " + detail.plate + " 中間報告顧客簽名", "milestone");
    } else if (type === "mid_save") {
      pushTrail("儲存 " + detail.plate + " 中間報告", "milestone");
    } else if (type === "delivery_sign") {
      pushTrail("完成 " + detail.plate + " 交車說明顧客簽名", "milestone");
    } else if (type === "delivery_lock") {
      pushTrail("執行 " + detail.plate + " 桌邊結帳鎖定", "milestone");
    } else if (type === "mistake") {
      pushTrail("操作提醒：" + detail.msg, "mistake");
    }
  }

  // ===== 評分引擎（依實際系統狀態評分）=====
  function evaluateExam() {
    const state = window.SW_APP.getState();
    const unitScores = [];
    const missed = [];
    let totalScore = 0;

    TASKS.forEach(function (t) {
      let earned = 0;
      const checkResults = t.checks.map(function (c) {
        let passed = false;
        try { passed = !!c.test(state); } catch (_) { passed = false; }
        if (passed) {
          earned += c.points;
        } else {
          missed.push({
            id: c.id,
            taskNum: t.num,
            unitTitle: t.title,
            title: c.title,
            pointsLost: c.points,
            howToFix: c.howToFix,
            manualPage: c.manualPage
          });
        }
        return { id: c.id, title: c.title, points: c.points, passed: passed };
      });
      totalScore += earned;
      unitScores.push({
        id: t.id,
        num: t.num,
        title: t.title,
        earned: earned,
        max: t.points,
        checks: checkResults
      });
    });

    const elapsedSec = Math.max(1, Math.round((Date.now() - exam.startedAt) / 1000));
    return {
      id: "rec_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      trainee: exam.trainee,
      finishedAt: new Date().toISOString(),
      elapsedSec: elapsedSec,
      score: totalScore,
      passed: totalScore >= PASS_SCORE,
      unitScores: unitScores,
      missed: missed,
      trail: exam.trail.slice()
    };
  }

  // ===== 考核流程控制 =====
  function startExam(traineeName) {
    exam.trainee = traineeName.trim();
    exam.mode = "running";
    exam.taskIdx = 0;
    exam.dockCollapsed = false;
    exam.startedAt = Date.now();
    exam.lastTrailAt = exam.startedAt;
    exam.trail = [];
    exam.viewingRecord = null;
    lastNavKey = "";

    document.body.classList.add("exam-active");

    window.SW_APP.resetStateForExam(function (s) {
      const v1 = findVehicle(s, "TST-1001");
      if (v1) {
        v1.notesChecked = [];
        v1.mileage = 60000;
        v1.customerRequest = "";
        v1.etaTime = "16:30";
        v1.signed = false;
        v1.stage = "booked";
      }
      s.historyBasicOpen = false;
      s.historyPlate = "TST-1003";
    });

    pushTrail("開始課後考核（學員：" + exam.trainee + "）", "milestone", "SA 管理看板");
    startTimer();
    renderExamUi();
  }

  function startTimer() {
    stopTimer();
    exam.timerId = setInterval(function () {
      const el = document.getElementById("exam-timer-val");
      if (el && exam.mode === "running") {
        el.textContent = fmtDuration((Date.now() - exam.startedAt) / 1000);
      }
    }, 1000);
  }

  function stopTimer() {
    if (exam.timerId) {
      clearInterval(exam.timerId);
      exam.timerId = null;
    }
  }

  function finishExam() {
    stopTimer();
    pushTrail("點選「交卷」結束測驗", "milestone");
    const rec = evaluateExam();
    const list = loadRecords();
    list.unshift(rec);
    exam.storageWarning = !saveRecords(list);
    exam.viewingRecord = rec;
    exam.mode = "result";
    document.body.classList.remove("exam-active");
    renderExamUi();
  }

  function exitToFreePlay() {
    stopTimer();
    exam.mode = "idle";
    exam.viewingRecord = null;
    document.body.classList.remove("exam-active");
    if (window.SW_APP) window.SW_APP.resetFreePlay();
    renderExamUi();
  }

  // ===== CSV 匯出（UTF-8 BOM，防止公式注入）=====
  function csvCell(val) {
    let s = String(val == null ? "" : val);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    const records = loadRecords();
    const header = ["學員姓名/編號", "測驗時間", "總分", "結果", "耗時(秒)", "未完成項數", "沒做到的項目"];
    const lines = [header.map(csvCell).join(",")];
    records.forEach(function (r) {
      const missedTxt = (r.missed || []).map(function (m) { return m.title + "(" + m.manualPage + ")"; }).join("；");
      lines.push([
        r.trainee,
        fmtDateTime(r.finishedAt),
        r.score,
        r.passed ? "及格" : "不及格",
        r.elapsedSec,
        (r.missed || []).length,
        missedTxt || "無"
      ].map(csvCell).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SW課後考核成績紀錄.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ===== UI 繪製 =====
  function renderExamUi() {
    const root = document.getElementById("exam-root");
    if (!root) return;

    if (exam.mode === "idle") {
      root.innerHTML = "";
      return;
    }

    if (exam.mode === "start") {
      const cnt = loadRecords().length;
      root.innerHTML =
        '<div class="exam-overlay" id="exam-start-overlay">' +
          '<div class="exam-modal">' +
            '<h2>課後考核｜SW 專員版操作測驗</h2>' +
            '<p class="exam-sub">請依課堂所學直接操作系統，系統會記錄完整操作軌跡，交卷後自動計分並整理沒做到的步驟。</p>' +
            '<div class="exam-rule-box">' +
              '<strong>測驗說明</strong>' +
              '<ul>' +
                '<li>共 5 個情境關卡、20 個檢查點，滿分 100 分，80 分以上及格。</li>' +
                '<li>考核開始會自動重設為全新工單狀態，並隱藏戰情室與小抄輔助。</li>' +
                '<li>成績與操作紀錄僅儲存在本機瀏覽器。</li>' +
              '</ul>' +
            '</div>' +
            '<div class="exam-input-group">' +
              '<label for="exam-trainee-input">學員姓名或編號</label>' +
              '<input id="exam-trainee-input" type="text" maxlength="40" placeholder="例如：林小明 或 SA012" value="' + esc(exam.trainee) + '" />' +
              '<div id="exam-input-err" class="exam-error-msg"></div>' +
            '</div>' +
            '<div class="exam-modal-footer">' +
              '<button class="exam-btn" id="exam-btn-close">返回模擬</button>' +
              '<button class="exam-btn" id="exam-btn-records">成績紀錄（' + cnt + '）</button>' +
              '<button class="exam-btn is-primary" id="exam-btn-begin">開始考核</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      const input = document.getElementById("exam-trainee-input");
      if (input) input.focus();
      document.getElementById("exam-btn-close").onclick = function () { exam.mode = "idle"; renderExamUi(); };
      document.getElementById("exam-btn-records").onclick = function () { exam.mode = "records"; renderExamUi(); };
      const tryBegin = function () {
        const val = (input.value || "").trim();
        if (!val) {
          document.getElementById("exam-input-err").textContent = "請先輸入姓名或學員編號。";
          input.focus();
          return;
        }
        startExam(val);
      };
      document.getElementById("exam-btn-begin").onclick = tryBegin;
      input.onkeydown = function (e) { if (e.key === "Enter") tryBegin(); };
      return;
    }

    if (exam.mode === "running" || exam.mode === "confirmSubmit") {
      const t = TASKS[exam.taskIdx];
      const elapsed = fmtDuration((Date.now() - exam.startedAt) / 1000);
      const dotsHtml = TASKS.map(function (tk, idx) {
        const cls = idx === exam.taskIdx ? "is-current" : (idx < exam.taskIdx ? "is-past" : "");
        return '<button class="exam-step-dot ' + cls + '" data-jump-task="' + idx + '" title="第 ' + tk.num + ' 題：' + esc(tk.title) + '"></button>';
      }).join("");

      const dockHtml = exam.dockCollapsed
        ? '<div class="exam-dock is-collapsed" id="exam-dock">' +
            '<div class="exam-dock-head">' +
              '<div class="exam-dock-title">' +
                '<span>考核第 ' + t.num + '/' + TASKS.length + ' 題</span>' +
                '<span class="exam-dock-timer" id="exam-timer-val">' + elapsed + '</span>' +
              '</div>' +
              '<button class="exam-dock-toggle" id="exam-dock-toggle">展開題目</button>' +
            '</div>' +
          '</div>'
        : '<div class="exam-dock" id="exam-dock">' +
            '<div class="exam-dock-head">' +
              '<div class="exam-dock-title">' +
                '<span>課後考核｜' + esc(exam.trainee) + '</span>' +
                '<span class="exam-dock-timer" id="exam-timer-val">' + elapsed + '</span>' +
              '</div>' +
              '<button class="exam-dock-toggle" id="exam-dock-toggle">收合</button>' +
            '</div>' +
            '<div class="exam-dock-body">' +
              '<div class="exam-dock-progress">' + dotsHtml + '</div>' +
              '<div class="exam-task-heading">第 ' + t.num + '/' + TASKS.length + ' 題：' + esc(t.title) + '（' + t.points + ' 分）</div>' +
              '<div class="exam-task-desc">' + esc(t.scenario) + '</div>' +
              '<div class="exam-dock-actions">' +
                '<div style="display:flex;gap:6px;">' +
                  '<button class="exam-btn" id="exam-prev-task"' + (exam.taskIdx === 0 ? " disabled" : "") + '>上一題</button>' +
                  '<button class="exam-btn is-primary" id="exam-next-task"' + (exam.taskIdx === TASKS.length - 1 ? " disabled" : "") + '>下一題</button>' +
                '</div>' +
                '<button class="exam-btn is-danger" id="exam-submit-btn">交卷</button>' +
              '</div>' +
            '</div>' +
          '</div>';

      const confirmHtml = exam.mode === "confirmSubmit"
        ? '<div class="exam-overlay" id="exam-confirm-overlay">' +
            '<div class="exam-modal">' +
              '<h2>確定要交卷嗎？</h2>' +
              '<p class="exam-sub">目前作答時間 ' + elapsed + '，交卷後會立刻評分並顯示「沒做到的地方」與完整操作軌跡。</p>' +
              '<div class="exam-modal-footer">' +
                '<button class="exam-btn" id="exam-cancel-submit">繼續作答</button>' +
                '<button class="exam-btn is-danger" id="exam-confirm-submit">確認交卷</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        : "";

      root.innerHTML = dockHtml + confirmHtml;

      document.getElementById("exam-dock-toggle").onclick = function () {
        exam.dockCollapsed = !exam.dockCollapsed;
        renderExamUi();
      };
      if (!exam.dockCollapsed) {
        document.getElementById("exam-prev-task").onclick = function () {
          if (exam.taskIdx > 0) {
            exam.taskIdx -= 1;
            pushTrail("切換題目至第 " + (exam.taskIdx + 1) + " 題", "nav");
            renderExamUi();
          }
        };
        document.getElementById("exam-next-task").onclick = function () {
          if (exam.taskIdx < TASKS.length - 1) {
            exam.taskIdx += 1;
            pushTrail("切換題目至第 " + (exam.taskIdx + 1) + " 題", "nav");
            renderExamUi();
          }
        };
        document.getElementById("exam-submit-btn").onclick = function () {
          exam.mode = "confirmSubmit";
          renderExamUi();
        };
        root.querySelectorAll("[data-jump-task]").forEach(function (btn) {
          btn.onclick = function () {
            exam.taskIdx = Number(btn.getAttribute("data-jump-task"));
            pushTrail("切換題目至第 " + (exam.taskIdx + 1) + " 題", "nav");
            renderExamUi();
          };
        });
      }
      if (exam.mode === "confirmSubmit") {
        document.getElementById("exam-cancel-submit").onclick = function () {
          exam.mode = "running";
          renderExamUi();
        };
        document.getElementById("exam-confirm-submit").onclick = finishExam;
      }
      return;
    }

    if (exam.mode === "result" && exam.viewingRecord) {
      const r = exam.viewingRecord;
      const isPass = !!r.passed;
      const missed = r.missed || [];

      const missedHtml = missed.length === 0
        ? '<div style="font-size:15px;font-weight:700;color:#047857;">恭喜！本次考核 20 個檢查點全數正確完成，流程完全符合手冊規範。</div>'
        : '<div class="exam-missed-list">' + missed.map(function (m) {
            return (
              '<div class="exam-missed-item">' +
                '<div class="exam-missed-top">' +
                  '<div class="exam-missed-title">第 ' + m.taskNum + ' 題（' + esc(m.unitTitle) + '）— ' + esc(m.title) + '</div>' +
                  '<div class="exam-missed-tags">' +
                    '<span class="exam-tag-loss">-' + m.pointsLost + ' 分</span>' +
                    '<span class="exam-tag-page">' + esc(m.manualPage) + '</span>' +
                  '</div>' +
                '</div>' +
                '<div class="exam-missed-fix"><strong>正確做法：</strong>' + esc(m.howToFix) + '</div>' +
              '</div>'
            );
          }).join("") + '</div>';

      const barsHtml = (r.unitScores || []).map(function (u) {
        const pct = u.max ? Math.round((u.earned / u.max) * 100) : 0;
        const cls = pct >= 80 ? "" : (pct >= 50 ? "is-warn" : "is-low");
        return (
          '<div class="exam-bar-row">' +
            '<div class="exam-bar-label">' + u.num + '. ' + esc(u.title) + '</div>' +
            '<div class="exam-bar-track"><div class="exam-bar-fill ' + cls + '" style="width:' + pct + '%;"></div></div>' +
            '<div class="exam-bar-val">' + u.earned + ' / ' + u.max + '</div>' +
          '</div>'
        );
      }).join("");

      const trailRowsHtml = (r.trail || []).map(function (tr) {
        return (
          '<tr>' +
            '<td>' + esc(tr.ts) + '</td>' +
            '<td>' + esc(fmtDelta(tr.deltaMs)) + '</td>' +
            '<td>第 ' + tr.taskNum + ' 題</td>' +
            '<td>' + esc(tr.screen) + '</td>' +
            '<td class="' + (tr.kind === "mistake" ? "exam-kind-mistake" : "") + '">' + esc(tr.action) + '</td>' +
          '</tr>'
        );
      }).join("");

      root.innerHTML =
        '<div class="exam-overlay" id="exam-result-overlay">' +
          '<div class="exam-modal is-wide">' +
            '<div class="exam-result-hero ' + (isPass ? "is-pass" : "is-fail") + '">' +
              '<div>' +
                '<div>' +
                  '<span class="exam-score-big">' + r.score + '</span>' +
                  '<span style="font-size:20px;font-weight:800;color:#475569;"> / 100 分</span>' +
                  '<span class="exam-pass-badge ' + (isPass ? "is-pass" : "is-fail") + '">' + (isPass ? "及格" : "不及格") + '</span>' +
                '</div>' +
                '<div class="exam-meta-line">' +
                  '學員：<strong>' + esc(r.trainee) + '</strong>　｜　完成時間：' + esc(fmtDateTime(r.finishedAt)) +
                  '　｜　作答耗時：<strong>' + fmtDuration(r.elapsedSec) + '</strong>　｜　及格標準：' + PASS_SCORE + ' 分' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button class="exam-btn" id="exam-res-records">成績紀錄</button>' +
                '<button class="exam-btn is-primary" id="exam-res-retry">再考一次</button>' +
                '<button class="exam-btn" id="exam-res-exit">返回模擬器</button>' +
              '</div>' +
            '</div>' +
            (exam.storageWarning ? '<div class="exam-notice" style="color:#b91c1c;background:#fef2f2;">提醒：此瀏覽器目前無法寫入本機儲存空間，本次紀錄未能持久保存。</div>' : '') +
            '<div class="exam-section exam-missed-section ' + (missed.length === 0 ? "is-perfect" : "") + '">' +
              '<h3>' + (missed.length === 0 ? "沒做到的地方：無（全部完成！）" : "沒做到的地方（共 " + missed.length + " 項，合計扣 " + (100 - r.score) + " 分）") + '</h3>' +
              missedHtml +
            '</div>' +
            '<div class="exam-section">' +
              '<h3>各單元得分表現</h3>' +
              '<div class="exam-bar-list">' + barsHtml + '</div>' +
            '</div>' +
            '<div class="exam-section">' +
              '<details class="exam-details">' +
                '<summary>展開完整操作軌跡（共 ' + (r.trail || []).length + ' 筆紀錄）</summary>' +
                '<table class="exam-table">' +
                  '<thead><tr><th style="width:90px;">時間</th><th style="width:90px;">耗時</th><th style="width:72px;">題次</th><th style="width:210px;">所在畫面</th><th>操作內容</th></tr></thead>' +
                  '<tbody>' + trailRowsHtml + '</tbody>' +
                '</table>' +
              '</details>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById("exam-res-records").onclick = function () { exam.mode = "records"; renderExamUi(); };
      document.getElementById("exam-res-retry").onclick = function () { exam.mode = "start"; renderExamUi(); };
      document.getElementById("exam-res-exit").onclick = exitToFreePlay;
      return;
    }

    if (exam.mode === "records") {
      const records = loadRecords();
      const count = records.length;
      const avg = count ? Math.round(records.reduce(function (s, r) { return s + Number(r.score || 0); }, 0) / count) : 0;
      const passCnt = records.filter(function (r) { return r.passed; }).length;
      const passRate = count ? Math.round((passCnt / count) * 100) : 0;

      const missCounts = {};
      records.forEach(function (r) {
        (r.missed || []).forEach(function (m) {
          const key = m.id || m.title;
          if (!missCounts[key]) missCounts[key] = { title: m.title, page: m.manualPage, count: 0 };
          missCounts[key].count += 1;
        });
      });
      const topMissed = Object.values(missCounts).sort(function (a, b) { return b.count - a.count; }).slice(0, 3);

      const topMissedHtml = topMissed.length
        ? '<div class="exam-section" style="background:#fff7ed;border-color:#fed7aa;padding:12px 16px;">' +
            '<strong style="color:#9a3412;font-size:14.5px;">最常漏做的步驟（教學補強重點）：</strong>' +
            '<ul style="margin:6px 0 0 18px;padding:0;font-size:13.5px;color:#334155;line-height:1.6;">' +
              topMissed.map(function (tm) { return '<li>' + esc(tm.title) + '（漏做 ' + tm.count + ' 次｜' + esc(tm.page) + '）</li>'; }).join("") +
            '</ul>' +
          '</div>'
        : "";

      const tableHtml = count === 0
        ? '<div style="padding:24px;text-align:center;color:#64748b;font-size:14.5px;">目前還沒有考核紀錄，點右上角「開始新測驗」即可開始。</div>'
        : '<table class="exam-table" style="margin-top:0;">' +
            '<thead><tr><th>學員姓名／編號</th><th>完成時間</th><th>分數</th><th>結果</th><th>耗時</th><th>沒做到</th><th style="width:150px;">操作</th></tr></thead>' +
            '<tbody>' + records.map(function (rec) {
              return (
                '<tr>' +
                  '<td><strong>' + esc(rec.trainee) + '</strong></td>' +
                  '<td>' + esc(fmtDateTime(rec.finishedAt)) + '</td>' +
                  '<td><strong>' + rec.score + '</strong> / 100</td>' +
                  '<td style="font-weight:800;color:' + (rec.passed ? "#059669" : "#dc2626") + ';">' + (rec.passed ? "及格" : "不及格") + '</td>' +
                  '<td>' + fmtDuration(rec.elapsedSec) + '</td>' +
                  '<td>' + (rec.missed || []).length + ' 項</td>' +
                  '<td>' +
                    '<button class="exam-btn" style="padding:4px 10px;font-size:12.5px;" data-open-rec="' + esc(rec.id) + '">查看報告</button> ' +
                    '<button class="exam-btn" style="padding:4px 8px;font-size:12.5px;color:#dc2626;" data-del-rec="' + esc(rec.id) + '">刪除</button>' +
                  '</td>' +
                '</tr>'
              );
            }).join("") + '</tbody>' +
          '</table>';

      root.innerHTML =
        '<div class="exam-overlay" id="exam-records-overlay">' +
          '<div class="exam-modal is-wide">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">' +
              '<h2 style="margin:0;">課後考核｜成績紀錄</h2>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button class="exam-btn" id="exam-rec-csv"' + (count === 0 ? " disabled" : "") + '>匯出 CSV</button>' +
                '<button class="exam-btn is-danger" id="exam-rec-clear"' + (count === 0 ? " disabled" : "") + '>清除全部</button>' +
                '<button class="exam-btn is-primary" id="exam-rec-new">開始新測驗</button>' +
                '<button class="exam-btn" id="exam-rec-close">關閉</button>' +
              '</div>' +
            '</div>' +
            '<div class="exam-notice">說明：所有考核紀錄均儲存在此裝置的瀏覽器內（不會上傳外部伺服器）；若清除瀏覽器資料，紀錄會一併移除。</div>' +
            '<div class="exam-stats-grid">' +
              '<div class="exam-stat-card"><div class="exam-stat-k">累計測驗人次</div><div class="exam-stat-v">' + count + ' 人次</div></div>' +
              '<div class="exam-stat-card"><div class="exam-stat-k">平均分數</div><div class="exam-stat-v">' + (count ? avg + " 分" : "—") + '</div></div>' +
              '<div class="exam-stat-card"><div class="exam-stat-k">及格率（≥ ' + PASS_SCORE + ' 分）</div><div class="exam-stat-v">' + (count ? passRate + "%" : "—") + '</div></div>' +
            '</div>' +
            topMissedHtml +
            '<div class="exam-section" style="padding:12px 14px;">' + tableHtml + '</div>' +
          '</div>' +
        '</div>';

      document.getElementById("exam-rec-csv").onclick = exportCsv;
      document.getElementById("exam-rec-new").onclick = function () { exam.mode = "start"; renderExamUi(); };
      document.getElementById("exam-rec-close").onclick = function () { exam.mode = "idle"; renderExamUi(); };
      document.getElementById("exam-rec-clear").onclick = function () {
        if (window.confirm("確定要刪除所有本機考核紀錄嗎？此動作無法復原。")) {
          saveRecords([]);
          renderExamUi();
        }
      };
      root.querySelectorAll("[data-open-rec]").forEach(function (btn) {
        btn.onclick = function () {
          const id = btn.getAttribute("data-open-rec");
          const found = loadRecords().find(function (x) { return x.id === id; });
          if (found) {
            exam.viewingRecord = found;
            exam.mode = "result";
            renderExamUi();
          }
        };
      });
      root.querySelectorAll("[data-del-rec]").forEach(function (btn) {
        btn.onclick = function () {
          const id = btn.getAttribute("data-del-rec");
          if (window.confirm("確定要刪除這筆考核紀錄嗎？")) {
            saveRecords(loadRecords().filter(function (x) { return x.id !== id; }));
            renderExamUi();
          }
        };
      });
    }
  }

  // ===== 頂部「課後考核」入口按鈕 =====
  const openBtn = document.getElementById("btn-open-exam");
  if (openBtn) {
    openBtn.onclick = function () {
      if (exam.mode === "running") {
        exam.dockCollapsed = false;
        renderExamUi();
      } else {
        exam.mode = "start";
        renderExamUi();
      }
    };
  }

  window.SW_EXAM = {
    onEvent: onAppEvent,
    isRunning: function () { return exam.mode === "running"; },
    getTasks: function () { return TASKS; }
  };
})();
