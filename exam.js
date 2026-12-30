/* Smart Workshop SW 操作檢核模組（SW 專員版操作測驗＋軌跡紀錄） */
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

  function flags(s, key) {
    return (s._examFlags && s._examFlags[key]) || [];
  }
  function hasItem(v, code) {
    return !!(v && v.workItems.some(function (i) { return i.code === code; }));
  }
  function addonStatus(v, id) {
    const ad = v && v.midAddons.find(function (x) { return x.id === id; });
    return ad ? ad.status : "";
  }
  function midDone(v) {
    return !!(v && v._midSigned && v._midSaved);
  }

  const TASKS = [
    {
      id: "t1",
      num: 1,
      title: "開工前查看車輛狀況",
      points: 20,
      intro: "早上開工前，技師剛送來一台車的追加需求。請找出那台車，打開它的詳細資料看看。這時 TST-1001 的車主也打來電話。",
      outro: "",
      scenario: "早上開工前，技師剛送來一台車的追加需求。請找出那台車，打開它的詳細資料看看。這時 TST-1001 的車主也打來電話。 你好，我是 TST-1001 的車主。我想知道之前保養時換過哪些零件。另外，也請幫我核對一下你那邊登記的車主資料、車身號碼和引擎號碼。",
      voices: [{"who": "TST-1001 車主柯文安", "speech": "你好，我是 TST-1001 的車主。我想知道之前保養時換過哪些零件。另外，也請幫我核對一下你那邊登記的車主資料、車身號碼和引擎號碼。", "tts": "你好，我是 T S T，一、零、零、一的車主。我想知道之前保養時換過哪些零件。另外，也請幫我核對一下你那邊登記的車主資料、車身號碼和引擎號碼。", "audio": "assets/audio/task-1-1.mp3", "gender": "male"}],
      checks: [
        {
          id: "c1_green_card",
          title: "找出技師送出追加需求的車輛並開啟詳細資料",
          points: 6,
          manualPage: "手冊 p.8、p.38",
          howToFix: "在 SA 管理看板中，綠色卡片代表技師送出追加需求（本題為 TST-1002）。點選該卡片查看詳細資料。",
          test: function (s) { return flags(s, "drawerOpened").includes("TST-1002"); }
        },
        {
          id: "c1_hist_view",
          title: "查詢 TST-1001 過去更換的零件",
          points: 7,
          manualPage: "手冊 p.9、p.19",
          howToFix: "從左側「車輛歷史」或車牌查詢進入 TST-1001 的車歷頁面，查看週期零件更換紀錄與全部車歷。",
          test: function (s) { return flags(s, "historyViewed").includes("TST-1001"); }
        },
        {
          id: "c1_hist_basic",
          title: "核對 TST-1001 車主、車身號碼與引擎號碼",
          points: 7,
          manualPage: "手冊 p.19",
          howToFix: "在 TST-1001 車輛歷史頁面上方展開「基本資料」，核對車主、車身號碼與引擎號碼。",
          test: function (s) { return flags(s, "historyBasicOpened").includes("TST-1001"); }
        },
      ]
    },
    {
      id: "t2",
      num: 2,
      title: "接待到廠的預約車主",
      points: 20,
      intro: "TST-1001 的車主柯文安請家人先把車送來做定期保養。請接待這台車，記下對方交代的事。",
      outro: "今天網路不太穩，別讓剛登記的資料遺失。",
      scenario: "TST-1001 的車主柯文安請家人先把車送來做定期保養。請接待這台車，記下對方交代的事。 你好，我有預約，車號 TST-1001，現在到廠了。現在里程是 60800 公里。下雨天開車，後面兩個輪子感覺有點滑，請幫我檢查，也幫我記下這個問題。車子幫我洗一下，換下來的舊零件要先給我看。 今天網路不太穩，別讓剛登記的資料遺失。",
      voices: [{"who": "代柯文安送車的家人", "speech": "你好，我有預約，車號 TST-1001，現在到廠了。現在里程是 60800 公里。下雨天開車，後面兩個輪子感覺有點滑，請幫我檢查，也幫我記下這個問題。車子幫我洗一下，換下來的舊零件要先給我看。", "tts": "你好，我有預約，車號 T S T，一、零、零、一，現在到廠了。現在里程是六萬零八百公里。下雨天開車，後面兩個輪子感覺有點滑，請幫我檢查，也幫我記下這個問題。車子幫我洗一下，換下來的舊零件要先給我看。", "audio": "assets/audio/task-2-1.mp3", "gender": "female"}],
      checks: [
        {
          id: "c2_open_intake",
          title: "開啟 TST-1001「入廠接待」頁籤",
          points: 3,
          manualPage: "手冊 p.23",
          howToFix: "點選 TST-1001 卡片，進入「入廠接待」頁籤登記。",
          test: function (s) { return flags(s, "intakeVisited").includes("TST-1001"); }
        },
        {
          id: "c2_booked_in",
          title: "登記 TST-1001 預約車已到廠",
          points: 5,
          manualPage: "手冊 p.24",
          howToFix: "預約車到廠時，在「入廠接待」勾選「預約車已入廠」。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && v.notesChecked.includes("預約車已入廠")); }
        },
        {
          id: "c2_notes",
          title: "記錄洗車及舊零件先給顧客看",
          points: 4,
          manualPage: "手冊 p.24",
          howToFix: "在「入廠接待」的顧客註記勾選「洗車」與「舊品確認」。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && v.notesChecked.includes("洗車") && v.notesChecked.includes("舊品確認")); }
        },
        {
          id: "c2_mileage_req",
          title: "記錄目前里程與顧客反映的問題",
          points: 4,
          manualPage: "手冊 p.24",
          howToFix: "在「入廠接待」將里程數改為 60800，並在「顧客需求」寫下雨天後輪會滑、需要檢查輪胎。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && Number(v.mileage) === 60800 && /胎|輪/.test(v.customerRequest || "")); }
        },
        {
          id: "c2_save_intake",
          title: "避免網路不穩時遺失入廠接待資料",
          points: 4,
          manualPage: "手冊 p.24",
          howToFix: "網路不穩時，在「入廠接待」登記完成後按左下角「暫存資料」，避免資料遺失。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && v._intakeSaved); }
        },
      ]
    },
    {
      id: "t3",
      num: 3,
      title: "準備本次保養項目",
      points: 20,
      intro: "TST-1001 這次要做 6 萬公里定期保養，工單目前還沒有項目。請用最快的方式，一次帶入定保套餐和週期性零件，再加上車主想做的項目。",
      outro: "",
      scenario: "TST-1001 這次要做 6 萬公里定期保養，工單目前還沒有項目。請用最快的方式，一次帶入定保套餐和週期性零件，再加上車主想做的項目。 除了這次的定期保養，我還想加做「AIR CARE 蒸發器清潔套餐」，最近冷氣有點味道。也幫我加一個免費的安全健診吧。",
      voices: [{"who": "TST-1001 車主柯文安", "speech": "除了這次的定期保養，我還想加做「AIR CARE 蒸發器清潔套餐」，最近冷氣有點味道。也幫我加一個免費的安全健診吧。", "tts": "除了這次的定期保養，我還想加做 AIR CARE 蒸發器清潔套餐，最近冷氣有點味道。也幫我加一個免費的安全健診吧。", "audio": "assets/audio/task-3-1.mp3", "gender": "male"}],
      checks: [
        {
          id: "c3_auto_rec",
          title: "一次帶入定保套餐與週期性零件",
          points: 7,
          manualPage: "手冊 p.29",
          howToFix: "在 TST-1001「工單開立」上方按「自動推薦」，一次帶入定保套餐與週期性零件，並保留這些項目。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && v._autoRecommended && ["HSWL01","111T0W16","90915-YZZ","08823-80012"].every(function (c) { return hasItem(v, c); })); }
        },
        {
          id: "c3_import_extra",
          title: "將 AIR CARE 蒸發器清潔套餐加入工單",
          points: 7,
          manualPage: "手冊 p.34",
          howToFix: "在 TST-1001「工單開立」開啟「商品型錄」，加入「AIR CARE 蒸發器清潔套餐」，再按「匯出到工單」。",
          test: function (s) { return hasItem(findVehicle(s, "TST-1001"), "SET812"); }
        },
        {
          id: "c3_safety",
          title: "將免費安全健診加入工單",
          points: 6,
          manualPage: "手冊 p.29",
          howToFix: "在 TST-1001「工單開立」上方按「安全健診」，即可加入免費安全健診。",
          test: function (s) { return hasItem(findVehicle(s, "TST-1001"), "HTE031"); }
        },
      ]
    },
    {
      id: "t4",
      num: 4,
      title: "說明保養費用並確認內容",
      points: 20,
      intro: "TST-1001 這次要做的保養項目都已列出。請向車主說明，並完成開工前的工單確認。",
      outro: "",
      scenario: "TST-1001 這次要做的保養項目都已列出。請向車主說明，並完成開工前的工單確認。 請跟我說一下這次的費用，我想看看輪胎會檢查哪些地方。我下午 17:00 來取車。內容沒問題，這張保養單就可以定下來了。",
      voices: [{"who": "TST-1001 車主柯文安", "speech": "請跟我說一下這次的費用，我想看看輪胎會檢查哪些地方。我下午 17:00 來取車。內容沒問題，這張保養單就可以定下來了。", "tts": "請跟我說一下這次的費用，我想看看輪胎會檢查哪些地方。我下午五點來取車。內容沒問題，這張保養單就可以定下來了。", "audio": "assets/audio/task-4-1.mp3", "gender": "male"}],
      checks: [
        {
          id: "c4_cost_zone",
          title: "向顧客說明輪胎檢查項目",
          points: 5,
          manualPage: "手冊 p.35",
          howToFix: "在 TST-1001「費用說明」點選輪胎分區，出示輪胎的檢查項目。",
          test: function (s) { var clicked = s._examFlags && s._examFlags.costZonesClicked && s._examFlags.costZonesClicked["TST-1001"]; return !!(clicked && clicked.includes("tire")); }
        },
        {
          id: "c4_eta",
          title: "設定取車時間為 17:00",
          points: 5,
          manualPage: "手冊 p.36",
          howToFix: "在「工單確認」將預交時間設定為 17:00。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && v.etaTime === "17:00"); }
        },
        {
          id: "c4_sign",
          title: "取得顧客同意保養內容的簽名",
          points: 5,
          manualPage: "手冊 p.36",
          howToFix: "在「工單確認」按「顧客簽名」，請顧客簽名後按「確認簽名」。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && v.signed); }
        },
        {
          id: "c4_dispatch",
          title: "儲存已確認的工單",
          points: 5,
          manualPage: "手冊 p.36",
          howToFix: "設定取車時間並請顧客簽名後，另按「工單確認」的「儲存」。",
          test: function (s) { var v = findVehicle(s, "TST-1001"); return !!(v && v._confirmSaved && v._confirmSnapshot && v._confirmSnapshot.signed && v._confirmSnapshot.etaTime === v.etaTime); }
        },
      ]
    },
    {
      id: "t5",
      num: 5,
      title: "追加項目與交車",
      points: 20,
      intro: "TST-1002 正在保修，技師建議更換後輪輪胎和輔助電瓶。請依車主的決定處理，讓技師收到結果。另外，TST-1008 已經完工，車主來取車了。",
      outro: "",
      scenario: "TST-1002 正在保修，技師建議更換後輪輪胎和輔助電瓶。請依車主的決定處理，讓技師收到結果。另外，TST-1008 已經完工，車主來取車了。 我是 TST-1002 的車主，後輪的兩條輪胎今天一起換吧。輔助電瓶這次先不換，下次回來再處理，請幫我留下這個項目的紀錄。 你好，我是 TST-1008 的車主，我來取車了。請跟我說明今天做了哪些保養，說明完我就要在這裡結帳。",
      voices: [{"who": "TST-1002 車主何柏宇", "speech": "我是 TST-1002 的車主，後輪的兩條輪胎今天一起換吧。輔助電瓶這次先不換，下次回來再處理，請幫我留下這個項目的紀錄。", "tts": "我是 T S T，一、零、零、二的車主，後輪的兩條輪胎今天一起換吧。輔助電瓶這次先不換，下次回來再處理，請幫我留下這個項目的紀錄。", "audio": "assets/audio/task-5-1.mp3", "gender": "male"}, {"who": "TST-1008 車主方若晴", "speech": "你好，我是 TST-1008 的車主，我來取車了。請跟我說明今天做了哪些保養，說明完我就要在這裡結帳。", "tts": "你好，我是 T S T，一、零、零、八的車主，我來取車了。請跟我說明今天做了哪些保養，說明完我就要在這裡結帳。", "audio": "assets/audio/task-5-2.mp3", "gender": "female"}],
      checks: [
        {
          id: "c5_mid_approve",
          title: "TST-1002 將顧客同意的後輪輪胎加入工單",
          points: 4,
          manualPage: "手冊 p.39",
          howToFix: "在 TST-1002「中間報告」勾選後輪輪胎，按右上角「確認」。",
          test: function (s) { var v = findVehicle(s, "TST-1002"); return !!(addonStatus(v, "m-02-1") === "accepted"); }
        },
        {
          id: "c5_mid_defer",
          title: "TST-1002 保留輔助電瓶，留待下次處理",
          points: 4,
          manualPage: "手冊 p.39",
          howToFix: "在 TST-1002「中間報告」勾選輔助電瓶，按右上角「轉待修」。",
          test: function (s) { var v = findVehicle(s, "TST-1002"); return !!(addonStatus(v, "m-02-2") === "deferred"); }
        },
        {
          id: "c5_mid_save",
          title: "TST-1002 中間報告取得顧客簽名並儲存",
          points: 4,
          manualPage: "手冊 p.39",
          howToFix: "在 TST-1002「中間報告」確認追加與待修項目後，請顧客簽名並按「儲存」。",
          test: function (s) { var v = findVehicle(s, "TST-1002"); return !!midDone(v); }
        },
        {
          id: "c5_deliv_sign",
          title: "向 TST-1008 車主說明保養內容並取得簽名",
          points: 4,
          manualPage: "手冊 p.42",
          howToFix: "在 TST-1008「交車說明」向顧客說明本次作業，再按紅色金額列上的「顧客簽名」。",
          test: function (s) { return !!(s.deliverySignDone && s.deliverySignDone["v-08"]); }
        },
        {
          id: "c5_deliv_lock",
          title: "TST-1008 顧客簽名後進行桌邊結帳",
          points: 4,
          manualPage: "手冊 p.42",
          howToFix: "顧客完成交車說明的簽名後，按右下角「桌邊結帳鎖定」。",
          test: function (s) { var v = findVehicle(s, "TST-1008"); return !!(v && v._deliveryLocked && s.deliverySignDone && s.deliverySignDone["v-08"]); }
        },
      ]
    },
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
    storageWarning: false,
    retryMode: false,
    retryTaskIndices: null,
    retryPassedIds: null,
    retryTargetIds: null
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
    const elapsedMs = exam.pausedAt ? Math.max(0, exam.pausedAt - exam.startedAt) : now - exam.startedAt;
    const trailNow = exam.pausedAt || now;
    const deltaMs = exam.lastTrailAt ? Math.max(0, trailNow - exam.lastTrailAt) : 0;
    exam.lastTrailAt = trailNow;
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
      const lbl = target.getAttribute("data-note-cb") || target.getAttribute("aria-label") || target.getAttribute("data-pkg") || describeElement(target.closest("label")) || "核取方塊";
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
      pushTrail("完成 " + detail.plate + " 工單確認顧客簽名", "milestone");
    } else if (type === "confirm_save") {
      pushTrail("儲存 " + detail.plate + " 工單", "milestone");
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
            checkId: c.id,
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

    const elapsedSec = Math.max(1, Math.round(elapsedMs() / 1000));
    return {
      id: "rec_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      trainee: exam.trainee,
      finishedAt: new Date().toISOString(),
      elapsedSec: elapsedSec,
      score: totalScore,
      passed: totalScore >= PASS_SCORE,
      unitScores: unitScores,
      missed: missed,
      isRetry: !!exam.retryMode,
      trail: exam.trail.slice()
    };
  }

  // ===== 考核流程控制 =====
  function startExam(traineeName) {
    stopVoice();
    exam.trainee = traineeName.trim();
    exam.mode = "running";
    exam.retryMode = false;
    exam.retryTaskIndices = null;
    exam.retryPassedIds = null;
    exam.retryTargetIds = null;
    exam.taskIdx = 0;
    exam.dockCollapsed = false;
    exam.pausedAt = 0;
    exam.scenarioOpen = false;
    exam.startedAt = Date.now();
    exam.lastTrailAt = exam.startedAt;
    exam.trail = [];
    exam.viewingRecord = null;
    lastNavKey = "";

    document.body.classList.add("exam-active");
    const oldToast = document.getElementById("toast");
    if (oldToast) oldToast.classList.add("hidden");

    window.SW_APP.resetStateForExam(function (s) {
      const v1 = findVehicle(s, "TST-1001");
      if (v1) {
        v1.notesChecked = [];
        v1._recommendedItems = v1.workItems.map(function (it) { return Object.assign({}, it); });
        v1.workItems = [];
        v1.mileage = 60000;
        v1.customerRequest = "";
        v1.etaTime = "16:30";
        v1.signed = false;
        v1.stage = "booked";
      }
      s.historyBasicOpen = false;
      s.historyPlate = "TST-1003";
    });

    pushTrail("開始 SW 操作檢核（學員：" + exam.trainee + "）", "milestone", "SA 管理看板");
    startTimer();
    openScenario(false);
  }


  function startRetryMissed(baseRecord) {
    if (!baseRecord || !baseRecord.missed || !baseRecord.missed.length) {
      startExam((baseRecord && baseRecord.trainee) || exam.trainee || "學員");
      return;
    }
    stopVoice();
    const missedIds = new Set(baseRecord.missed.map(function (m) { return m.checkId; }).filter(Boolean));
    const passedIds = new Set();
    const taskIndexSet = new Set();
    TASKS.forEach(function (t, ti) {
      t.checks.forEach(function (c) {
        const isMissed = missedIds.size
          ? missedIds.has(c.id)
          : baseRecord.missed.some(function (m) { return m.taskNum === t.num && m.title === c.title; });
        if (isMissed) {
          taskIndexSet.add(ti);
        } else {
          passedIds.add(c.id);
        }
      });
    });
    const activeIndices = Array.from(taskIndexSet).sort(function (a, b) { return a - b; });
    if (!activeIndices.length) {
      startExam(baseRecord.trainee || exam.trainee || "學員");
      return;
    }

    exam.trainee = (baseRecord.trainee || exam.trainee || "學員").trim();
    exam.mode = "running";
    exam.retryMode = true;
    exam.retryTaskIndices = activeIndices;
    exam.retryPassedIds = passedIds;
    exam.retryTargetIds = new Set(
      TASKS.reduce(function (acc, t) {
        t.checks.forEach(function (c) { if (!passedIds.has(c.id)) acc.push(c.id); });
        return acc;
      }, [])
    );
    exam.taskIdx = activeIndices[0];
    exam.dockCollapsed = false;
    exam.pausedAt = 0;
    exam.scenarioOpen = false;
    exam.startedAt = Date.now();
    exam.lastTrailAt = exam.startedAt;
    exam.trail = [];
    exam.viewingRecord = null;
    lastNavKey = "";

    document.body.classList.add("exam-active");
    const oldToast = document.getElementById("toast");
    if (oldToast) oldToast.classList.add("hidden");

    window.SW_APP.resetStateForExam(function (s) {
      const v1 = findVehicle(s, "TST-1001");
      if (v1) {
        v1.notesChecked = [];
        v1._recommendedItems = v1.workItems.map(function (it) { return Object.assign({}, it); });
        v1.workItems = [];
        v1.mileage = 60000;
        v1.customerRequest = "";
        v1.etaTime = "16:30";
        v1.signed = false;
        v1.stage = "booked";
      }
      s.historyBasicOpen = false;
      s.historyPlate = "TST-1003";
    });

    pushTrail("開始重練漏做步驟（學員：" + exam.trainee + "，共 " + exam.retryTargetIds.size + " 項）", "milestone", "SA 管理看板");
    startTimer();
    openScenario(false);
  }

  function startTimer() {
    stopTimer();
    exam.timerId = setInterval(function () {
      const el = document.getElementById("exam-timer-val");
      if (el && exam.mode === "running") {
        el.textContent = fmtDuration(elapsedMs() / 1000);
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
    stopVoice();
    resumeTimer();
    exam.scenarioOpen = false;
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
    stopVoice();
    exam.scenarioOpen = false;
    exam.pausedAt = 0;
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
        r.passed ? "通過" : "未過",
        r.elapsedSec,
        (r.missed || []).length,
        missedTxt || "無"
      ].map(csvCell).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SW操作檢核成績紀錄.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ===== 情境彈窗與顧客語音 =====
  let speechToken = 0;
  let currentAudio = null;
  let speechUtterances = [];

  function elapsedMs() {
    if (!exam.startedAt) return 0;
    const end = exam.pausedAt || Date.now();
    return Math.max(0, end - exam.startedAt);
  }

  function voiceStatus(msg) {
    const el = document.getElementById("exam-voice-status");
    if (el) el.textContent = msg;
    const play = document.getElementById("exam-voice-play");
    if (play && exam.voicePlayed) play.textContent = "▶ 重播";
  }

  function stopVoice() {
    speechToken += 1;
    if (currentAudio) {
      try {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (_) {}
    }
    if ("speechSynthesis" in window) {
      try {
        speechUtterances.forEach(function (u) { u.onend = null; u.onerror = null; });
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending || speechUtterances.length) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
    speechUtterances = [];
    voiceStatus("");
  }

  function playVoice() {
    stopVoice();
    if (!exam.scenarioOpen || exam.mode !== "running") return;
    const token = speechToken;
    const list = TASKS[exam.taskIdx].voices;
    exam.voicePlayed = true;

    function active() {
      return token === speechToken && exam.scenarioOpen && exam.mode === "running";
    }
    function done() {
      if (!active()) return;
      voiceStatus("");
    }
    function play(index) {
      if (!active()) return;
      if (index >= list.length) { done(); return; }
      const item = list[index];
      let usedFallback = false;
      let advanced = false;

      function next() {
        if (!active() || advanced) return;
        advanced = true;
        play(index + 1);
      }

      function fallback() {
        if (!active() || usedFallback || advanced) return;
        usedFallback = true;
        if (currentAudio) {
          currentAudio.onended = null;
          currentAudio.onerror = null;
          try { currentAudio.pause(); } catch (_) {}
        }
        if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
          voiceStatus("這台裝置無法播放語音，請直接閱讀情境文字。");
          return;
        }
        try {
          const u = new window.SpeechSynthesisUtterance(item.tts || item.speech);
          u.lang = "zh-TW";
          const voices = window.speechSynthesis.getVoices() || [];
          const tw = voices.filter(function (v) {
            return String(v.lang || "").replace("_", "-").toLowerCase() === "zh-tw";
          });
          const wantFemale = item.gender === "female";
          const chosen = tw.find(function (v) {
            const female = /female|mei-?jia|hsiao|美佳|yating|婷/i.test(v.name);
            return tw.length > 1 && female === wantFemale;
          }) || tw[0];
          if (chosen) u.voice = chosen;
          u.pitch = wantFemale ? 1.1 : 0.9;
          u.onend = next;
          u.onerror = function () {
            if (active()) voiceStatus("語音無法播放，請直接閱讀情境文字。");
          };
          speechUtterances.push(u);
          voiceStatus("正在播放：" + item.who);
          window.speechSynthesis.speak(u);
        } catch (_) {
          voiceStatus("語音無法播放，請直接閱讀情境文字。");
        }
      }

      if (!item.audio || typeof window.Audio !== "function") {
        fallback();
        return;
      }
      try {
        if (!currentAudio) currentAudio = new window.Audio();
        const audio = currentAudio;
        const embedded = window.SW_EXAM_AUDIO;
        const src = embedded ? embedded[item.audio] : item.audio;
        if (!src) { fallback(); return; }
        audio.src = src;
        audio.onended = next;
        audio.onerror = fallback;
        voiceStatus("正在播放：" + item.who);
        const promise = audio.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function (err) {
            if (!active()) return;
            if (err && err.name === "NotAllowedError") {
              // Autoplay can be blocked by the browser; native speech may still work.
              fallback();
            } else {
              fallback();
            }
          });
        }
      } catch (_) {
        fallback();
      }
    }
    play(0);
  }

  function openScenario(reopen) {
    stopVoice();
    if (!exam.pausedAt) exam.pausedAt = Date.now();
    exam.scenarioOpen = true;
    exam.voicePlayed = false;
    if (reopen) pushTrail("重看第 " + (exam.taskIdx + 1) + " 題情境", "nav");
    renderExamUi();
    const start = document.getElementById("exam-scenario-start");
    if (start) start.focus({ preventScroll: true });
    playVoice();
  }

  function resumeTimer() {
    if (exam.pausedAt) {
      const paused = Date.now() - exam.pausedAt;
      // Shift the start point so all recorded times exclude paused reading time.
      exam.startedAt += paused;
      exam.lastTrailAt += paused;
      exam.pausedAt = 0;
    }
  }

  function closeScenario() {
    stopVoice();
    resumeTimer();
    exam.scenarioOpen = false;
    renderExamUi();
    const replay = document.getElementById("exam-review-scenario");
    if (replay) replay.focus({ preventScroll: true });
  }

  function getActiveTaskList() {
    if (exam.retryMode && exam.retryTaskIndices && exam.retryTaskIndices.length) {
      return exam.retryTaskIndices;
    }
    return TASKS.map(function (_, i) { return i; });
  }

  function goToTask(idx) {
    const list = getActiveTaskList();
    if (!list.includes(idx) || idx === exam.taskIdx) return;
    exam.taskIdx = idx;
    pushTrail("切換題目至第 " + (exam.taskIdx + 1) + " 題", "nav");
    openScenario(false);
  }

  function scenarioHtml(t) {
    if (!exam.scenarioOpen || exam.mode !== "running") return "";
    return '<div class="exam-overlay exam-scenario-overlay" id="exam-scenario-overlay">' +
      '<div class="exam-scenario" role="dialog" aria-modal="true" aria-labelledby="exam-scenario-title">' +
        '<div class="exam-scenario-num">' + (exam.retryMode ? '重練漏做步驟｜' : '') + '第 ' + t.num + ' / ' + TASKS.length + ' 題・' + t.points + ' 分</div>' +
        '<h2 id="exam-scenario-title">' + esc(t.title) + '</h2>' +
        '<p class="exam-scenario-intro">' + esc(t.intro) + '</p>' +
        t.voices.map(function (v) {
          return '<div class="exam-customer"><div class="exam-customer-who">' + esc(v.who) + '</div>' +
            '<div class="exam-customer-speech">「' + esc(v.speech) + '」</div></div>';
        }).join("") +
        (t.outro ? '<p class="exam-scenario-intro">' + esc(t.outro) + '</p>' : "") +
        '<div class="exam-voice-controls">' +
          '<button class="exam-btn" id="exam-voice-play">▶ 播放</button>' +
          '<button class="exam-btn" id="exam-voice-stop">■ 停止</button>' +
          '<span id="exam-voice-status" role="status"></span>' +
          '<span class="exam-pause-note">計時暫停中</span>' +
        '</div>' +
        '<div class="exam-scenario-footer"><button class="exam-btn is-primary" id="exam-scenario-start">開始操作</button></div>' +
      '</div>' +
    '</div>';
  }

  document.addEventListener("keydown", function (e) {
    if (!exam.scenarioOpen || exam.mode !== "running") return;
    const modal = document.getElementById("exam-scenario-overlay");
    if (!modal || e.key !== "Tab") return;
    const buttons = Array.from(modal.querySelectorAll("button:not([disabled])"));
    if (!buttons.length) return;
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
      e.preventDefault(); first.focus();
    }
  });

  window.addEventListener("pagehide", stopVoice);

  // ===== UI 繪製 =====
  function renderExamUi() {
    const appEl = document.getElementById("app");
    if (appEl) appEl.inert = !!(exam.scenarioOpen && exam.mode === "running");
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
            '<h2>SW 操作檢核｜SW 系統操作測驗</h2>' +
            '<p class="exam-sub">請扮演服務專員，依課堂所學處理顧客的需求。交卷後會顯示分數和沒做到的地方。</p>' +
            '<div class="exam-rule-box">' +
              '<strong>測驗說明</strong>' +
              '<ul>' +
                '<li>僅檢核 SW 系統操作（不檢核話術）。共 5 題 × 20 分、20 個標準檢核點，80 分過關，全程無按鈕提示。</li><li>每題開始會跳出情境並播放顧客語音。作答中可按「重看情境」再看一次，此時會暫停計時。</li>' +
                '<li>未過只需重練漏做步驟（顯示正確做法與 SW 手冊頁碼）；開始檢核時會重設練習資料。</li>' +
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
              '<button class="exam-btn is-primary" id="exam-btn-begin">開始檢核</button>' +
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
      const elapsed = fmtDuration(elapsedMs() / 1000);
      const activeList = getActiveTaskList();
      const activePos = activeList.indexOf(exam.taskIdx);
      const hasPrev = activePos > 0;
      const hasNext = activePos >= 0 && activePos < activeList.length - 1;
      const dockHtml =
        '<div class="exam-dock" id="exam-dock">' +
          '<div class="exam-dock-title">' +
            '<span class="exam-task-heading">' + (exam.retryMode ? '重練漏做｜' : '') + '第 ' + t.num + '/' + TASKS.length + ' 題：' + esc(t.title) + '</span>' +
            '<span class="exam-dock-timer" id="exam-timer-val">' + elapsed + '</span>' +
          '</div>' +
          '<div class="exam-dock-actions">' +
            '<button class="exam-btn" id="exam-prev-task"' + (!hasPrev ? " disabled" : "") + '>上一題</button>' +
            '<button class="exam-btn is-review" id="exam-review-scenario">重看情境</button>' +
            '<button class="exam-btn" id="exam-next-task"' + (!hasNext ? " disabled" : "") + '>下一題</button>' +
            '<button class="exam-btn is-danger" id="exam-submit-btn">交卷</button>' +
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

      root.innerHTML = dockHtml + confirmHtml + scenarioHtml(t);

      document.getElementById("exam-prev-task").onclick = function () { if (hasPrev) goToTask(activeList[activePos - 1]); };
      document.getElementById("exam-next-task").onclick = function () { if (hasNext) goToTask(activeList[activePos + 1]); };
      document.getElementById("exam-review-scenario").onclick = function () { openScenario(true); };
      document.getElementById("exam-submit-btn").onclick = function () {
        stopVoice();
        exam.mode = "confirmSubmit";
        renderExamUi();
      };
      if (exam.scenarioOpen && exam.mode === "running") {
        document.getElementById("exam-scenario-start").onclick = closeScenario;
        document.getElementById("exam-voice-play").onclick = function () {
          pushTrail(exam.voicePlayed ? "重播顧客語音" : "播放顧客語音", "click");
          playVoice();
        };
        document.getElementById("exam-voice-stop").onclick = function () {
          stopVoice();
          voiceStatus("已停止播放");
        };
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
        ? '<div style="font-size:15px;font-weight:700;color:#047857;">恭喜！本次 SW 操作檢核全數正確完成。</div>'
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
                  '<span class="exam-pass-badge ' + (isPass ? "is-pass" : "is-fail") + '">' + (isPass ? "通過" : "未過") + '</span>' +
                '</div>' +
                '<div class="exam-meta-line">' +
                  '學員：<strong>' + esc(r.trainee) + '</strong>　｜　完成時間：' + esc(fmtDateTime(r.finishedAt)) +
                  '　｜　作答耗時：<strong>' + fmtDuration(r.elapsedSec) + '</strong>　｜　過關門檻：' + PASS_SCORE + ' 分' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button class="exam-btn" id="exam-res-records">成績紀錄</button>' +
                (missed.length > 0 ? '<button class="exam-btn is-primary" id="exam-res-retry-missed">只重練漏做步驟（' + missed.length + ' 項）</button>' : '') +
                '<button class="exam-btn' + (missed.length === 0 ? ' is-primary' : '') + '" id="exam-res-retry">重新完整檢核</button>' +
                '<button class="exam-btn" id="exam-res-exit">返回模擬器</button>' +
              '</div>' +
            '</div>' +
            (exam.storageWarning ? '<div class="exam-notice" style="color:#b91c1c;background:#fef2f2;">提醒：此瀏覽器目前無法寫入本機儲存空間，本次紀錄未能持久保存。</div>' : '') +
            '<div class="exam-section exam-missed-section ' + (missed.length === 0 ? "is-perfect" : "") + '">' +
              '<h3>' + (missed.length === 0 ? "漏做步驟：無（全部完成！）" : "漏做步驟（共 " + missed.length + " 項，合計扣 " + (100 - r.score) + " 分）") + '</h3>' +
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
      var retryMissedBtn = document.getElementById("exam-res-retry-missed");
      if (retryMissedBtn) retryMissedBtn.onclick = function () { startRetryMissed(r); };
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
        ? '<div style="padding:24px;text-align:center;color:#64748b;font-size:14.5px;">目前還沒有檢核紀錄，點右上角「開始新測驗」即可開始。</div>'
        : '<table class="exam-table" style="margin-top:0;">' +
            '<thead><tr><th>學員姓名／編號</th><th>完成時間</th><th>分數</th><th>結果</th><th>耗時</th><th>沒做到</th><th style="width:150px;">操作</th></tr></thead>' +
            '<tbody>' + records.map(function (rec) {
              return (
                '<tr>' +
                  '<td><strong>' + esc(rec.trainee) + '</strong></td>' +
                  '<td>' + esc(fmtDateTime(rec.finishedAt)) + '</td>' +
                  '<td><strong>' + rec.score + '</strong> / 100</td>' +
                  '<td style="font-weight:800;color:' + (rec.passed ? "#059669" : "#dc2626") + ';">' + (rec.passed ? "通過" : "未過") + '</td>' +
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
              '<h2 style="margin:0;">SW 操作檢核｜成績紀錄</h2>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button class="exam-btn" id="exam-rec-csv"' + (count === 0 ? " disabled" : "") + '>匯出 CSV</button>' +
                '<button class="exam-btn is-danger" id="exam-rec-clear"' + (count === 0 ? " disabled" : "") + '>清除全部</button>' +
                '<button class="exam-btn is-primary" id="exam-rec-new">開始新測驗</button>' +
                '<button class="exam-btn" id="exam-rec-close">關閉</button>' +
              '</div>' +
            '</div>' +
            '<div class="exam-notice">說明：所有檢核紀錄均儲存在此裝置的瀏覽器內（獨立系統留存，不連接正式 SW）（不會上傳外部伺服器）；若清除瀏覽器資料，紀錄會一併移除。</div>' +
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
        if (window.confirm("確定要刪除所有本機檢核紀錄嗎？此動作無法復原。")) {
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

  // ===== 頂部「SW 操作檢核」入口按鈕 =====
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
    openStart: function (prefillName) {
      if (prefillName) exam.trainee = String(prefillName);
      exam.mode = "start";
      renderExamUi();
    },
    openRecords: function () {
      exam.mode = "records";
      renderExamUi();
    },
    startRetryRecord: function (rec) {
      startRetryMissed(rec);
    },
    getRecords: function () {
      return loadRecords();
    },
    getLatestRecord: function (traineeName) {
      var list = loadRecords();
      if (!traineeName) return list[0] || null;
      return list.find(function (r) { return r.trainee === traineeName; }) || null;
    },
    onEvent: onAppEvent,
    isRunning: function () { return exam.mode === "running"; },
    getTasks: function () { return TASKS; }
  };
})();
