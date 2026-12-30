// Smart Workshop iPad 模擬版｜示意資料（對齊 2026.7 官方手冊 × SW 專員戰情室 v15）
window.SW_DATA = (function () {
  // 1-1 銷售個性四型（對齊 v15 簡報 p7：主動／被動 × 重關係／重專業）
  const PERSONALITY_PROFILES = {
    driver: {
      key: "driver",
      name: "熱情推進型",
      shortName: "熱情推進",
      quadrant: "主動 × 重關係",
      axisActive: "主動推薦",
      axisFocus: "重關係",
      shortRule: "先聊用車再建議",
      axisHint: "主動開啟話題，從車主日常用車與家人安全切入，順勢提出建議。",
      openingStyle: "先聊用車情境與同行家人，再順勢帶出建議。",
      tireLine: "常載家人出遊，換安全感更足的胎。",
      coachLines: {
        "輪胎": "「您平常都會載家人出遊，這組後輪磨耗偏淺了，今天順手幫您換上安全感更足的胎，開起來最安心。」",
        "電瓶": "「最近天氣變化大，電瓶耗損快，今天剛好進廠一起幫您檢查確認，需要就現場處理，省得之後出門臨時發不動。」",
        "機油": "「您平常用車頻率高，這次保養搭配適合的機油，開起來順又省心。」",
        "濾網": "「常載家人出門，車內空氣品質很重要，今天順便把濾網換新，吹冷氣更清新。」",
        "化學品": "「趁今天進廠保養一併做油路清潔，跑起來更順、油門輕盈，開長途很有感。」",
        "其他": "「今天剛好車子進廠，幫您把到期項目一次整理好，省得之後再多跑一趟。」"
      },
      tacticalScript: "「看您常載家人出門，上次紀錄後輪胎紋已剩 2.2mm，今天先幫您量測確認，有需要就順手一次換好，雨天開起來更安心。」",
      tacticalAnalogy: "「胎紋磨平就像雨天穿磨平的鞋出門，載家人出遊換組抓地力好的胎最安心。」"
    },
    advisor: {
      key: "advisor",
      name: "專業顧問型",
      shortName: "專業顧問",
      quadrant: "主動 × 重專業",
      axisActive: "主動推薦",
      axisFocus: "重專業",
      shortRule: "先講數據再建議",
      axisHint: "主動提出建議，先講量測數據、法規標準與風險，再給明確建議。",
      openingStyle: "先講量測數據與風險，再說明建議做法。",
      tireLine: "胎紋剩 2mm 近紅線，雨天煞車拉長。",
      coachLines: {
        "輪胎": "「上次紀錄後輪胎紋接近 2mm，已接近 1.6mm 法定安全線，雨天排水力下降、煞車距離拉長，今天先幫您量測數據參考。」",
        "電瓶": "「電瓶壽命與蓄電表現可以直接量測，等一下技師測完我把實測數據給您看，再一起確認是否更換。」",
        "機油": "「依這台車的里程與引擎條件，這次定保我幫您對照規格，說明不同機油的保護重點。」",
        "濾網": "「濾網阻塞會影響冷氣風量與車內空氣品質，拆下來給您對照髒污狀況再決定。」",
        "化學品": "「累積到這個里程容易產生積碳，定期清潔能維持燃燒效率，我把保養週期和效果說明給您參考。」",
        "其他": "「我先依 6 萬定保檢查數據整理出重點項目，逐項跟您說明風險與處理順序。」"
      },
      tacticalScript: "「上次紀錄後輪胎紋接近 2mm，雨天煞車距離拉長，今天先幫您量測數據參考。」",
      tacticalAnalogy: "「胎紋磨平就像鞋底沒紋路，雨天抓地力會明顯變差。」"
    },
    guardian: {
      key: "guardian",
      name: "貼心守護型",
      shortName: "貼心守護",
      quadrant: "被動 × 重關係",
      axisActive: "被動回應",
      axisFocus: "重關係",
      shortRule: "先問在意不急推",
      axisHint: "先關心車主最近用車感受與在意的地方，不急著推，讓車主安心決定。",
      openingStyle: "先問最近開車順不順、有沒有在意的地方，再溫和提醒。",
      tireLine: "最近開起來還順嗎？這條胎建議留意。",
      coachLines: {
        "輪胎": "「最近雨天開起來還順嗎？上次紀錄後輪胎紋偏淺，今天先幫您量完給您看圖，換不換都照您的安排。」",
        "電瓶": "「最近早上發動還順利嗎？電瓶上次有提醒留意，今天幫您檢查完再跟您回報，不急著決定。」",
        "機油": "「這次保養先照您的需求處理，若對油品有疑問我再慢慢跟您說明。」",
        "濾網": "「最近吹冷氣有沒有覺得有味道或風量變小？等一下檢查濾網狀況再跟您說，讓您看需不需要換。」",
        "化學品": "「這項是保養引擎清潔用，如果您這次預算想先留給輪胎，我們也可以先註記，之後有需要再做。」",
        "其他": "「今天先以您在意的項目為主，檢查完有需要注意的地方我再拍照跟您說明。」"
      },
      tacticalScript: "「最近雨天開起來還順嗎？上次紀錄後輪胎紋剩 2.2mm，今天先幫您量測並用圖解給您看，這條胎建議留意，再看您怎麼安排。」",
      tacticalAnalogy: "「先讓您看圖了解磨耗狀況，不急著決定，主要是下雨天載家人行車安全比較放心。」"
    },
    steady: {
      key: "steady",
      name: "穩健執行型",
      shortName: "穩健執行",
      quadrant: "被動 × 重專業",
      axisActive: "被動回應",
      axisFocus: "重專業",
      shortRule: "照點檢逐項說明",
      axisHint: "依照原廠點檢表與量測結果逐項說明，提供規格與參考方案。",
      openingStyle: "照點檢流程逐項核對，條列實測結果與規格參考。",
      tireLine: "點檢顯示後輪偏磨，先備兩款規格參考。",
      coachLines: {
        "輪胎": "「點檢紀錄顯示後輪胎紋 2.2mm 且偏磨，已先準備兩款適用規格與報價供您核對參考。」",
        "電瓶": "「依 6 萬定保點檢流程，今天會逐項檢測電瓶狀態，結果出來後一併列在說明表給您確認。」",
        "機油": "「今天依標準定保清單作業，機油部分已註記自備機油，其餘項目按表逐一確認。」",
        "濾網": "「依里程點檢表檢查冷氣與空氣濾網，若有達更換狀況再列出規格與費用供您確認。」",
        "化學品": "「此項為定期保養建議清潔項目，依點檢表一併列出明細供您評估是否施作。」",
        "其他": "「所有檢查與費用都依標準清單逐項列明，確認後再安排施工。」"
      },
      tacticalScript: "「依 6 萬定保點檢紀錄，後輪胎紋目前剩 2.2mm、接近 1.6mm 法定安全線，今天先量測確認並備好兩款規格供您參考。」",
      tacticalAnalogy: "「我把量測數據和對應規格整理在同一張表上，方便您直接對照確認。」"
    }
  };

  // 六類實績（對齊 v15 簡報 p9 / p11）
  const CATEGORIES = ["輪胎", "電瓶", "機油", "濾網", "化學品", "其他"];

  // 3-1 戰術儀表板範例（對齊 v15 簡報 p12）
  const TACTICAL_CASE = {
    time: "09:30",
    plate: "TST-1001",
    title: "RAV4 6 萬定保（示意案例）",
    mileage: "60,800 km",
    customerNote: "自備機油（免推機油升級）",
    historyPoints: [
      "6 萬公里定保，距上次進廠 6 個月",
      "上次反映：雨天行駛後輪略感打滑"
    ],
    deferredAdvice: [
      "上次點檢待修：後輪胎紋剩 2.2mm",
      "已接近 1.6mm 法定安全線",
      "雨天排水力下降、煞車距離拉長"
    ],
    todayAdvice: [
      "優先建議：更換後輪（胎紋 2.2mm）",
      "接待時主動確認量測數據並展示圖解"
    ]
  };

  // 3-2 顧客圖解範例（對齊 v15 簡報 p13）
  const TIRE_VISUAL_CASE = {
    current: {
      fl: 5.2,
      fr: 5.1,
      rl: 2.2,
      rr: 2.2
    },
    future2027: {
      fl: [5.4, 5.2, 5.1],
      fr: [5.2, 5.1, 5.0],
      rl: [2.4, 2.2, 1.9],
      rr: [2.5, 2.2, 2.0]
    },
    steps: [
      "1 量測胎紋",
      "2 數值輸入系統",
      "3 帶出檢查表",
      "4 依數值顯示對應話術"
    ],
    customerScript: "「您看這張胎紋圖，各位置都有數據與顏色標示，偏淺處雨天抓地力會下降，建議提前更換。」"
  };

  // 2-3 講師結果看板四種情況（對齊 v15 簡報 p11）
  const INSTRUCTOR_CASES = [
    {
      label: "維持",
      badgeCls: "case-maintain",
      examRule: "通過（≥ 80 分）",
      perfRule: "皆達標（≥ 70%）",
      action: "SW 操作與實績皆達標，維持現有做法"
    },
    {
      label: "話術練習",
      badgeCls: "case-script",
      examRule: "通過（≥ 80 分）",
      perfRule: "有類別 < 70%",
      action: "SW 系統操作已熟，依實績用 AI Coach 2.0 依銷售個性練習話術"
    },
    {
      label: "操作補強",
      badgeCls: "case-op",
      examRule: "未過（< 80 分）",
      perfRule: "皆達標（≥ 70%）",
      action: "依 SW 操作檢核回饋只重練漏做的 SW 步驟（對照手冊頁碼），重測過關"
    },
    {
      label: "先補操作再練話術",
      badgeCls: "case-both",
      examRule: "未過（< 80 分）",
      perfRule: "有類別 < 70%",
      action: "先補齊 SW 基本操作並重測過關，再依低於 70% 實績項目練話術"
    }
  ];

  function getInitialState() {
    return {
      scope: "mine", // "mine" | "all"
      activeSaId: "sa-a",
      activeNav: "kanban", // kanban | history | performance | simulator | booking | knowledge | cs | aidict | warroom | workorder
      readyFilter: "today", // today | all
      searchPlate: "",
      customerCleanMode: false,
      activeVehicleId: null,
      drawerVehicleId: null,
      activeWoTab: "intake", // intake | order | cost | confirm | midreport | delivery
      activeZone: "tire", // engine | cabin | trunk | chassis | light | tire | other
      midReportView: "cheat", // cheat | customer
      warRoomTab: "overview", // overview | s1_style | s1_exam | s2_radar | s2_coach | s2_instructor | s3_tactical | s3_visual
      instructorOnlyRed: false,
      visualTireInput: { fl: 5.2, fr: 5.1, rl: 2.2, rr: 2.2 },
      perfTab: "ops", // ops | keyparts | periodic | em
      knowledgeTab: "tire", // tire | battery | chem | periodic
      historyPlate: "TST-1001",
      quizAnswers: { q1: null, q2: null, q3: null, q4: null },
      aiMessages: [
        {
          role: "bot",
          text: "您好，我是 SW 內建「AI智典」。專門協助查詢內部規範、車輛技術與維修知識（個人課前實績、銷售個性與課堂對練請至「專員戰情室」）。請輸入問題或點下方快速提問！"
        }
      ],
      sas: [
        {
          id: "sa-a",
          name: "服務專員陳培愷",
          shortName: "服務專員陳培愷",
          personality: "advisor",
          examScore: 86,
          scores: { "輪胎": 52, "電瓶": 58, "機油": 88, "濾網": 78, "化學品": 82, "其他": 92 }
        },
        {
          id: "sa-b",
          name: "服務專員沈詩涵",
          shortName: "服務專員沈詩涵",
          personality: "driver",
          examScore: 72,
          scores: { "輪胎": 86, "電瓶": 64, "機油": 91, "濾網": 76, "化學品": 83, "其他": 73 }
        },
        {
          id: "sa-c",
          name: "服務專員江承恩",
          shortName: "服務專員江承恩",
          personality: "guardian",
          examScore: 88,
          scores: { "輪胎": 72, "電瓶": 84, "機油": 89, "濾網": 58, "化學品": 75, "其他": 81 }
        }
      ],
      vehicles: [
        {
          id: "v-01",
          plate: "TST-1001",
          woNo: "SIM1001",
          model: "COROLLA CROSS 1.8 油電",
          year: "2023",
          mileage: 60420,
          ownerName: "車主柯文安",
          phone: "09XX-XXX-001",
          saId: "sa-a",
          saLabel: "",
          techName: "技師傅威廷",
          serviceType: "定期保養（6萬公里）",
          stage: "booked", // noshow | booked | waiting | service | ready
          cardColor: "white", // white | yellow | green | green-outline | red | purple
          isBooked: true,
          isInShop: true,
          isEM: false,
          hasFIR: false,
          timeLabel: "14:30",
          etaTime: "16:30",
          anprIn: true,
          oilLevel: "1/2",
          stayType: "在廠",
          checkTags: ["FIR"],
          customerRequest: "6萬定保，最近雨天跑國道覺得後輪有點滑，請幫忙檢查。",
          lastWoRequest: "上次 5 萬定保反映雨刷微跳動、已換雨刷膠條。",
          deferredAdvice: "後輪胎紋 2.6mm（建議下次定保評估更換）、電瓶健康度偏低",
          customerNote: "預約車已入廠、洗車、舊品確認（偏好看實測數據）",
          notesChecked: ["預約車已入廠", "原廠踏墊", "洗車", "舊品確認"],
          primaryFocus: "tire",
          signed: false,
          workItems: [
            { id: "w1", code: "HSWL01", name: "T60定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1480 },
            { id: "w2", code: "111T0W16", name: "豐田 0W16 全合成機油", cat: "機油", qty: 4, price: 520 },
            { id: "w3", code: "90915-YZZ", name: "機油濾清器＋放油塞墊片", cat: "濾網", qty: 1, price: 320 }
          ],
          midAddons: [
            {
              id: "m-01-1",
              name: "普利司通 215/60R17 後輪 2 條（含定位平衡）",
              cat: "輪胎",
              zone: "tire",
              qty: 2,
              price: 4200,
              techNote: "實測左後 2.2mm、右後 2.3mm，已接近 1.6mm 法定安全線",
              status: "pending", // pending | accepted | deferred | deleted
              riskLevel: "優先處理",
              lineTiming: "離廠 7 天後 LINE 推播",
              phenomenon: "胎紋深度不足",
              impact: "濕滑路面排水性降低，易造成車輛打滑，並影響煞車距離與抓地力。"
            }
          ],
          deliveryDeferred: []
        },
        {
          id: "v-02",
          plate: "TST-1002",
          woNo: "SIM1002",
          model: "RAV4 2.5 Hybrid 旗艦",
          year: "2022",
          mileage: 61200,
          ownerName: "車主何柏宇",
          phone: "09XX-XXX-002",
          saId: "sa-a",
          saLabel: "",
          techName: "技師阮冠霖",
          serviceType: "定期保養（6萬公里）",
          stage: "service",
          cardColor: "green", // 綠色卡片：技師送出追加需求！
          isBooked: true,
          isInShop: true,
          isEM: false,
          hasFIR: true,
          timeLabel: "13:18 - 16:00",
          etaTime: "16:00",
          anprIn: true,
          oilLevel: "3/4",
          stayType: "在廠",
          checkTags: ["FIR"],
          customerRequest: "6萬公里定期保養，冷氣剛開有點異味，請檢查看看。",
          lastWoRequest: "5萬定保反映早上發車稍微慢半拍。",
          deferredAdvice: "後輪胎紋偏淺、電瓶已使用 32 個月建議追蹤",
          customerNote: "預約車已入廠、車內吸塵、剩油帶回",
          notesChecked: ["預約車已入廠", "原廠踏墊", "洗車", "車內吸塵"],
          primaryFocus: "tire",
          signed: true,
          workItems: [
            { id: "w10", code: "HSWL01", name: "T60定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1850 },
            { id: "w11", code: "111T0W16", name: "豐田 0W16 全合成機油", cat: "機油", qty: 4, price: 520 },
            { id: "w12", code: "87139-580", name: "原廠活性碳空調濾網", cat: "濾網", qty: 1, price: 980 }
          ],
          midAddons: [
            {
              id: "m-02-1",
              name: "橫濱 225/60R18 後輪 2 條（含安裝平衡）",
              cat: "輪胎",
              zone: "tire",
              qty: 2,
              price: 4850,
              techNote: "技師實測後輪胎紋 2.2mm，外側偏磨且已有細微龜裂",
              status: "pending",
              riskLevel: "優先處理",
              lineTiming: "離廠 7 天後 LINE 推播",
              phenomenon: "胎紋深度不足",
              impact: "濕滑路面排水性降低，易造成車輛打滑，並影響煞車距離與抓地力。"
            },
            {
              id: "m-02-2",
              name: "TOYOTA 原廠輔助電瓶（含電腦重設）",
              cat: "電瓶",
              zone: "engine",
              qty: 1,
              price: 3680,
              techNote: "實測健康度 38%（CCA 225 / 標準 480），寒流易無法啟動",
              status: "pending",
              riskLevel: "優先處理",
              lineTiming: "離廠 7 天後 LINE 推播",
              phenomenon: "老化",
              impact: "可能造成車輛啟動困難或無法啟動。"
            }
          ],
          deliveryDeferred: []
        },
        {
          id: "v-03",
          plate: "TST-1003",
          woNo: "SIM1003",
          model: "YARIS CROSS 酷動版",
          year: "2024",
          mileage: 30150,
          ownerName: "車主羅宇辰",
          phone: "09XX-XXX-003",
          saId: "sa-a",
          saLabel: "",
          techName: "技師梁立群",
          serviceType: "定期保養（3萬公里）",
          stage: "waiting",
          cardColor: "white",
          isBooked: false, // 白底自來車
          isInShop: true,
          isEM: false,
          hasFIR: false,
          timeLabel: "14:05",
          etaTime: "15:40",
          anprIn: true,
          oilLevel: "1/4",
          stayType: "在廠",
          checkTags: [],
          customerRequest: "臨時順路進廠做 3 萬保養，機油我自己帶了 4 瓶。",
          lastWoRequest: "2 萬定保無異常，僅反映車室隔音。",
          deferredAdvice: "引擎內部清洗劑（達 3 萬公里週期）、前煞車來令片 3.5mm 追蹤",
          customerNote: "自備機油、剩油帶回、洗車",
          notesChecked: ["自備機油", "剩油帶回", "洗車"],
          primaryFocus: "battery",
          signed: false,
          workItems: [
            { id: "w20", code: "HSWL01", name: "T30定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 980 },
            { id: "w21", code: "90915-YZZ", name: "機油濾清器＋墊片", cat: "濾網", qty: 1, price: 320 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-04",
          plate: "TST-1004",
          woNo: "SIM1004",
          model: "SIENTA 1.8 七人座",
          year: "2021",
          mileage: 95400,
          ownerName: "車主戴美慧",
          phone: "09XX-XXX-004",
          saId: "sa-a",
          saLabel: "",
          techName: "技師孫柏翰",
          serviceType: "定期保養＋煞車檢診",
          stage: "waiting",
          cardColor: "white",
          isBooked: true,
          isInShop: true,
          isEM: false,
          hasFIR: false,
          timeLabel: "14:07",
          etaTime: "16:10",
          anprIn: false,
          oilLevel: "1/2",
          stayType: "在廠",
          checkTags: ["檢診"],
          customerRequest: "踩煞車偶爾有尖銳聲，順便做定保。",
          lastWoRequest: "上次保養提醒前煞車來令片剩 3.2mm。",
          deferredAdvice: "前煞車來令片厚度不足（建議本次更換）、煞車油達更換週期",
          customerNote: "預約車已入廠、載小孩重視安全",
          notesChecked: ["預約車已入廠", "原廠踏墊", "洗車"],
          primaryFocus: "tire",
          signed: false,
          workItems: [
            { id: "w30", code: "HSWL01", name: "T95定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1580 },
            { id: "w31", code: "111T5W30", name: "豐田 5W30 全合成機油", cat: "機油", qty: 4, price: 476 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-05",
          plate: "TST-1005",
          woNo: "SIM1005",
          model: "COROLLA ALTIS 1.8",
          year: "2022",
          mileage: 50800,
          ownerName: "車主康志遠",
          phone: "09XX-XXX-005",
          saId: "sa-a",
          saLabel: "",
          techName: "技師姚子晴",
          serviceType: "EM 快速保養",
          stage: "service",
          cardColor: "purple", // 紫卡 EM 對象
          isBooked: true,
          isInShop: true,
          isEM: true,
          hasFIR: false,
          timeLabel: "13:35 - 14:45",
          etaTime: "14:45",
          anprIn: false,
          oilLevel: "3/4",
          stayType: "在廠",
          checkTags: [],
          customerRequest: "EM 45 分鐘快速保養，趕 15:00 開會。",
          lastWoRequest: "4 萬定保正常。",
          deferredAdvice: "無高風險待修",
          customerNote: "預約車已入廠、趕時間不洗車",
          notesChecked: ["預約車已入廠"],
          primaryFocus: "default",
          signed: true,
          workItems: [
            { id: "w40", code: "HSWL01", name: "T50定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 2980 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-06",
          plate: "TST-1006",
          woNo: "SIM1006",
          model: "CAMRY 2.5 Hybrid",
          year: "2021",
          mileage: 100500,
          ownerName: "車主彭紹元",
          phone: "09XX-XXX-006",
          saId: "sa-a",
          saLabel: "",
          techName: "技師范景翔",
          serviceType: "10 萬公里大保養",
          stage: "service",
          cardColor: "green-outline", // 白底綠字：技師完成中報
          isBooked: false,
          isInShop: false,
          isEM: false,
          hasFIR: true,
          timeLabel: "13:18 - 17:30",
          etaTime: "17:30",
          anprIn: false,
          oilLevel: "1/2",
          stayType: "離廠",
          checkTags: ["FIR"],
          customerRequest: "10 萬大保，車先放廠裡，下午 5 點半來牽。",
          lastWoRequest: "9 萬定保已換變速箱油。",
          deferredAdvice: "皮帶細微龜裂（已轉建議處理，2 個月後推播）",
          customerNote: "離廠、舊品確認",
          notesChecked: ["洗車", "舊品確認"],
          primaryFocus: "default",
          signed: true,
          workItems: [
            { id: "w50", code: "HSWL01", name: "T100定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 2450 },
            { id: "w51", code: "111T0W16", name: "豐田 0W16 全合成機油", cat: "機油", qty: 4, price: 520 },
            { id: "w52", code: "CHEM-02", name: "AIR CARE 蒸發器清潔套餐", cat: "化學品", qty: 1, price: 2540 }
          ],
          midAddons: [],
          deliveryDeferred: [
            {
              name: "發電機冷氣皮帶",
              riskLevel: "建議處理",
              lineTiming: "離廠 2 個月後 LINE 推播",
              phenomenon: "老化、龜裂",
              impact: "可能會有皮帶斷裂的風險，影響發電機、水泵等運作。"
            }
          ]
        },
        {
          id: "v-07",
          plate: "TST-1007",
          woNo: "SIM1007",
          model: "COROLLA SPORT",
          year: "2022",
          mileage: 45200,
          ownerName: "車主杜浩然",
          phone: "09XX-XXX-007",
          saId: "sa-a",
          saLabel: "",
          techName: "技師宋澤宇",
          serviceType: "定期保養＋冷氣健診",
          stage: "ready",
          cardColor: "red", // 紅卡：超過預交時間
          isBooked: true,
          isInShop: true,
          isEM: false,
          hasFIR: false,
          timeLabel: "13:30（逾時）",
          etaTime: "13:30",
          anprIn: false,
          oilLevel: "3/4",
          stayType: "在廠",
          checkTags: [],
          customerRequest: "定保加冷氣健診。",
          lastWoRequest: "3.5 萬定保正常。",
          deferredAdvice: "煞車油含水量偏高（建議 7 天後 LINE 提醒）",
          customerNote: "預約車已入廠、已超預交請優先交車致歉",
          notesChecked: ["預約車已入廠", "洗車"],
          primaryFocus: "default",
          signed: true,
          workItems: [
            { id: "w60", code: "HSWL01", name: "T45定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1280 },
            { id: "w61", code: "111T0W20", name: "豐田 0W20 全合成機油", cat: "機油", qty: 4, price: 490 }
          ],
          midAddons: [],
          deliveryDeferred: [
            {
              name: "煞車油",
              riskLevel: "優先處理",
              lineTiming: "離廠 7 天後 LINE 推播",
              phenomenon: "更換週期已到、含水量高",
              impact: "影響煞車性能，可能導致煞車力道減弱、煞車距離變長。"
            }
          ]
        },
        {
          id: "v-08",
          plate: "TST-1008",
          woNo: "SIM1008",
          model: "RAV4 2.0 尊爵",
          year: "2023",
          mileage: 20100,
          ownerName: "車主方若晴",
          phone: "09XX-XXX-008",
          saId: "sa-a",
          saLabel: "",
          techName: "技師程彥廷",
          serviceType: "2 萬公里定保",
          stage: "ready",
          cardColor: "white",
          isBooked: true,
          isInShop: false,
          isEM: false,
          hasFIR: false,
          timeLabel: "15:00",
          etaTime: "15:00",
          anprIn: false,
          oilLevel: "F",
          stayType: "離廠",
          checkTags: [],
          customerRequest: "2 萬定保，完工傳訊息通知即可。",
          lastWoRequest: "1 萬定保正常。",
          deferredAdvice: "無待修項目",
          customerNote: "預約車已入廠、洗車",
          notesChecked: ["預約車已入廠", "洗車"],
          primaryFocus: "default",
          signed: true,
          workItems: [
            { id: "w70", code: "HSWL01", name: "T20定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1180 },
            { id: "w71", code: "111T0W20", name: "豐田 0W20 全合成機油", cat: "機油", qty: 4, price: 490 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-09",
          plate: "TST-1009",
          woNo: "SIM1009",
          model: "VIOS 1.5 經典",
          year: "2020",
          mileage: 72000,
          ownerName: "車主紀明哲",
          phone: "09XX-XXX-009",
          saId: "sa-a",
          saLabel: "",
          techName: "待派工",
          serviceType: "定期保養",
          stage: "noshow",
          cardColor: "white",
          isBooked: true,
          isInShop: false,
          isEM: false,
          hasFIR: false,
          timeLabel: "13:30",
          etaTime: "15:30",
          anprIn: false,
          oilLevel: "E",
          stayType: "在廠",
          checkTags: [],
          customerRequest: "定保（逾預約時間 15 分鐘未入廠，待電話確認）。",
          lastWoRequest: "6 萬定保已換空氣濾清器。",
          deferredAdvice: "電瓶偏弱",
          customerNote: "需電話確認是否改期",
          notesChecked: [],
          primaryFocus: "battery",
          signed: false,
          workItems: [
            { id: "w80", code: "HSWL01", name: "T70定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1280 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        // 全廠預約 extra vehicles (owned by SA B / SA C)
        {
          id: "v-10",
          plate: "TST-1010",
          woNo: "SIM1010",
          model: "TOWN ACE 廂型",
          year: "2024",
          mileage: 40300,
          ownerName: "車主溫永祥",
          phone: "09XX-XXX-010",
          saId: "sa-b",
          saLabel: "服務專員沈詩涵",
          techName: "技師童安",
          serviceType: "4 萬公里定保",
          stage: "service",
          cardColor: "yellow",
          isBooked: true,
          isInShop: true,
          isEM: false,
          hasFIR: false,
          timeLabel: "13:45 - 15:30",
          etaTime: "15:30",
          anprIn: false,
          oilLevel: "1/2",
          stayType: "在廠",
          checkTags: [],
          customerRequest: "商用車 4 萬保養，順便看後輪載重磨耗。",
          lastWoRequest: "3 萬定保正常。",
          deferredAdvice: "商用胎磨耗追蹤",
          customerNote: "公司車需開統編",
          notesChecked: ["預約車已入廠"],
          primaryFocus: "tire",
          signed: true,
          workItems: [
            { id: "w90", code: "HSWL01", name: "T40定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1450 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-11",
          plate: "TST-1011",
          woNo: "SIM1011",
          model: "ALTIS HYBRID",
          year: "2021",
          mileage: 68900,
          ownerName: "車主邱家豪",
          phone: "09XX-XXX-011",
          saId: "sa-c",
          saLabel: "服務專員江承恩",
          techName: "技師鍾睿哲",
          serviceType: "定期保養",
          stage: "booked",
          cardColor: "white",
          isBooked: true,
          isInShop: false,
          isEM: false,
          hasFIR: false,
          timeLabel: "15:30",
          etaTime: "17:00",
          anprIn: false,
          oilLevel: "1/2",
          stayType: "在廠",
          checkTags: [],
          customerRequest: "定期保養，雨刷刷不乾淨。",
          lastWoRequest: "6 萬定保完成。",
          deferredAdvice: "雨刷膠條、冷氣濾網",
          customerNote: "預約車待入廠",
          notesChecked: [],
          primaryFocus: "default",
          signed: false,
          workItems: [
            { id: "w95", code: "HSWL01", name: "T70定保作業(含保養檢查工資)", cat: "一般／其他", qty: 1, price: 1280 }
          ],
          midAddons: [],
          deliveryDeferred: []
        }
      ],
      bookings: [
        { plate: "TST-1001", woNo: "SIM1001", time: "14:30", type: "定保", sa: "服務專員陳培愷", contact: "車主柯文安", phone: "09XX-XXX-001", source: "電話預約", status: "已確認", checkedIn: false, needConfirm: false, appBooking: false, reason: "6萬公里定期保養，反映右前雨刷微跳動" },
        { plate: "TST-1011", woNo: "SIM1011", time: "15:30", type: "定保", sa: "服務專員江承恩", contact: "車主邱家豪", phone: "09XX-XXX-011", source: "App預約", status: "請選擇", checkedIn: false, needConfirm: true, appBooking: true, reason: "定期保養，雨刷刷不乾淨，需檢查空調濾網" },
        { plate: "TST-1009", woNo: "SIM1009", time: "13:30", type: "定保", sa: "服務專員陳培愷", contact: "車主紀明哲", phone: "09XX-XXX-009", source: "電話預約", status: "請選擇", checkedIn: false, needConfirm: true, appBooking: false, reason: "定期保養，不洗車不吸塵（逾預約15分未入廠）" },
        { plate: "TST-1002", woNo: "SIM1002", time: "13:15", type: "定保", sa: "服務專員陳培愷", contact: "車主何柏宇", phone: "09XX-XXX-002", source: "App預約", status: "已確認", checkedIn: true, needConfirm: false, appBooking: true, reason: "6萬公里定期保養，偶發冷車發動略慢" },
        { plate: "TST-1004", woNo: "SIM1004", time: "14:07", type: "定保", sa: "服務專員陳培愷", contact: "車主戴美慧", phone: "09XX-XXX-012", source: "網路預約", status: "已確認", checkedIn: true, needConfirm: false, appBooking: true, reason: "5萬公里定保＋檢查後輪胎紋" }
      ]
    };
  }

  // 16 Periodic parts matching p-20.png 1:1 (2 rows x 8 columns)
  const PERIODIC_PARTS_MAP = {
    "TST-1001": [
      { name: "機油", icon: "oil", date: "20260618", km: "50210 KM" },
      { name: "機油濾清器", icon: "oilfilter", date: "20260618", km: "50210 KM" },
      { name: "空氣濾清器", icon: "airfilter", date: "20251204", km: "40120 KM" },
      { name: "燃油濾清器", icon: "fuelfilter", date: "", km: "" },
      { name: "發電機冷氣皮帶", icon: "belt", date: "", km: "" },
      { name: "煞車油", icon: "brakefluid", date: "20251204", km: "40120 KM" },
      { name: "LLC", icon: "llc", date: "", km: "" },
      { name: "自動變速箱油", icon: "atf", date: "", km: "" },
      { name: "電瓶", icon: "battery", date: "20231110", km: "12400 KM", alert: true },
      { name: "輪胎", icon: "tire", date: "20230315", km: "0 KM", alert: true },
      { name: "前剎車來令片", icon: "brakepad", date: "", km: "" },
      { name: "後剎車來令片", icon: "brakepad", date: "", km: "" },
      { name: "火星塞", icon: "spark", date: "", km: "" },
      { name: "正時皮帶", icon: "timingbelt", date: "", km: "" },
      { name: "空調濾網", icon: "acfilter", date: "20260618", km: "50210 KM" },
      { name: "雨刷橡皮", icon: "wiper", date: "20260618", km: "50210 KM" }
    ],
    "TST-1002": [
      { name: "機油", icon: "oil", date: "20260702", km: "50900 KM" },
      { name: "機油濾清器", icon: "oilfilter", date: "20260702", km: "50900 KM" },
      { name: "空氣濾清器", icon: "airfilter", date: "20260115", km: "40300 KM" },
      { name: "燃油濾清器", icon: "fuelfilter", date: "", km: "" },
      { name: "發電機冷氣皮帶", icon: "belt", date: "", km: "" },
      { name: "煞車油", icon: "brakefluid", date: "20260115", km: "40300 KM" },
      { name: "LLC", icon: "llc", date: "", km: "" },
      { name: "自動變速箱油", icon: "atf", date: "20250520", km: "30100 KM" },
      { name: "電瓶", icon: "battery", date: "20240312", km: "28200 KM", alert: true },
      { name: "輪胎", icon: "tire", date: "20240108", km: "25000 KM", alert: true },
      { name: "前剎車來令片", icon: "brakepad", date: "20260115", km: "40300 KM" },
      { name: "後剎車來令片", icon: "brakepad", date: "", km: "" },
      { name: "火星塞", icon: "spark", date: "", km: "" },
      { name: "正時皮帶", icon: "timingbelt", date: "", km: "" },
      { name: "空調濾網", icon: "acfilter", date: "20260115", km: "40300 KM" },
      { name: "雨刷橡皮", icon: "wiper", date: "20260702", km: "50900 KM" }
    ]
  };

  const DEFAULT_PERIODIC_PARTS = [
    { name: "機油", icon: "oil", date: "20260710", km: "20100 KM" },
    { name: "機油濾清器", icon: "oilfilter", date: "20260710", km: "20100 KM" },
    { name: "空氣濾清器", icon: "airfilter", date: "20260120", km: "10200 KM" },
    { name: "燃油濾清器", icon: "fuelfilter", date: "", km: "" },
    { name: "發電機冷氣皮帶", icon: "belt", date: "", km: "" },
    { name: "煞車油", icon: "brakefluid", date: "", km: "" },
    { name: "LLC", icon: "llc", date: "", km: "" },
    { name: "自動變速箱油", icon: "atf", date: "", km: "" },
    { name: "電瓶", icon: "battery", date: "20240815", km: "5000 KM" },
    { name: "輪胎", icon: "tire", date: "20240501", km: "0 KM" },
    { name: "前剎車來令片", icon: "brakepad", date: "", km: "" },
    { name: "後剎車來令片", icon: "brakepad", date: "", km: "" },
    { name: "火星塞", icon: "spark", date: "", km: "" },
    { name: "正時皮帶", icon: "timingbelt", date: "", km: "" },
    { name: "空調濾網", icon: "acfilter", date: "20260710", km: "20100 KM" },
    { name: "雨刷橡皮", icon: "wiper", date: "20260710", km: "20100 KM" }
  ];

  // MBIS 營運業績 2 stacked tables matching p-12.png 1:1
  const MBIS_OPS_TABLES = {
    table1: {
      groups: ["有費定保台數", "一般有費台數", "一般有費收入"],
      rows: [
        { label: "當日", vals: ["30", "600", "40", "800", "300,000", "6,000,000"] },
        { label: "當月", vals: ["800", "16,000", "1,200", "24,000", "8,000,000", "160,000,000"] },
        { label: "目標", vals: ["1,000", "20,000", "1,500", "30,000", "10,000,000", "200,000,000"] },
        { label: "推進率", vals: ["80%", "80%", "80%", "80%", "80%", "80%"] }
      ]
    },
    table2: {
      groups: ["板噴有費台數", "板噴有費收入", "總有費台數", "總有費收入"],
      rows: [
        { label: "當日", vals: ["10", "100", "200,000", "3,000,000", "80", "1,500", "500,000", "9,000,000"] },
        { label: "當月", vals: ["200", "3,000", "4,000,000", "60,000,000", "2,200", "43,000", "12,000,000", "220,000,000"] },
        { label: "目標", vals: ["250", "4,000", "5,000,000", "75,000,000", "2,750", "54,000", "15,000,000", "275,000,000"] },
        { label: "推進率", vals: ["80%", "75%", "80%", "80%", "80%", "79.6%", "80%", "80%"] }
      ]
    }
  };

  // Service Packages matching p-33.png (服務項目)
  const SERVICE_PACKAGES = [
    {
      code: "SET104",
      name: "玻璃清潔套餐(玻璃清潔液+油膜去除劑)",
      price: 259,
      parts: [
        { cat: "N", partNo: "0881300820", name: "玻璃油膜去除劑", stock: 12 },
        { cat: "N", partNo: "0881300830", name: "雨刷精濃縮液", stock: 24 }
      ],
      labor: { code: "HSG104", desc: "前檔玻璃油膜清潔作業", hrs: 0.2 }
    },
    {
      code: "SET201",
      name: "玻璃三寶套餐(雨刷橡皮+玻璃清潔液+油膜去除劑)",
      price: 1055,
      parts: [
        { cat: "A", partNo: "8521402340", name: "前雨刷橡皮（左＋右）", stock: 8 },
        { cat: "N", partNo: "0881300820", name: "玻璃油膜去除劑", stock: 12 }
      ],
      labor: { code: "HSG201", desc: "玻璃清潔暨雨刷更換", hrs: 0.3 }
    },
    {
      code: "SET203",
      name: "動力升級套餐(銥合金火星塞、燃燒室清洗)",
      price: 3200,
      parts: [
        { cat: "A", partNo: "9091901275", name: "原廠銥合金火星塞 (4顆)", stock: 6 },
        { cat: "N", partNo: "0881380019", name: "燃油系積碳清洗劑", stock: 15 }
      ],
      labor: { code: "HSE203", desc: "火星塞更換暨燃燒室清洗", hrs: 0.8 }
    },
    {
      code: "SET303",
      name: "前擋風玻璃覆膜與雨刷套餐",
      price: 1980,
      parts: [
        { cat: "N", partNo: "0881380090", name: "前擋撥水覆膜劑組", stock: 5 },
        { cat: "A", partNo: "8521402340", name: "原廠雨刷膠條", stock: 8 }
      ],
      labor: { code: "BHS303", desc: "前擋玻璃除油膜暨撥水覆膜", hrs: 0.5 }
    },
    {
      code: "SET805",
      name: "四門窗膠條保養套餐",
      price: 560,
      parts: [
        { cat: "N", partNo: "0888780109", name: "原廠橡膠保護潤滑劑", stock: 18 }
      ],
      labor: { code: "HSB805", desc: "四門窗膠條清潔保養", hrs: 0.2 }
    }
  ];

  // Add-on catalog for 工單開立 (您可能喜歡 + 商品型錄 p-30 & p-35) & 模擬功能
  const CATALOG_ITEMS = [
    { code: "SET801", name: "前擋玻璃覆膜套餐(N)", cat: "車身", partPrice: 660, laborPrice: 670, price: 1330, desc: "雨天高速撥水清晰，視野更安全，附原廠施工保固。" },
    { code: "08813", name: "引擎內部清洗劑添加", cat: "引擎室", partPrice: 460, laborPrice: 0, price: 460, desc: "清除油泥積碳，保持引擎運轉順暢與油耗表現。" },
    { code: "SET812", name: "AIR CARE 蒸發器清潔套餐", cat: "車身", partPrice: 2000, laborPrice: 540, price: 2540, desc: "深層去除冷氣蒸發器霉味，改善車室空氣品質。" },
    { code: "SET805", name: "四門窗膠條保養套餐", cat: "車身", partPrice: 360, laborPrice: 200, price: 560, desc: "降低車窗升降異音，延緩橡膠日曬硬化。" },
    { code: "SET809", name: "TOYOTA燃油系清淨劑", cat: "引擎室", partPrice: 379, laborPrice: 0, price: 379, desc: "每 1 萬公里添加，預防噴油嘴積碳。" },
    { code: "TIRE-02", name: "原廠認證輪胎 2 條（含平衡）", cat: "TPMS", partPrice: 7800, laborPrice: 600, price: 8400, desc: "近期新鮮胎、含原廠氣嘴與四輪扭力標準鎖附。" },
    { code: "BATT-01", name: "TOYOTA 原廠電瓶（含電腦重設）", cat: "引擎室", partPrice: 3680, laborPrice: 0, price: 3680, desc: "穩定供電，避免寒流或久停突然無法發動。" },
    { code: "FILT-01", name: "原廠活性碳空調濾網", cat: "車美仕", partPrice: 980, laborPrice: 0, price: 980, desc: "有效過濾 PM2.5 與車外廢氣異味。" }
  ];

  // Bay Schedule matching p-37.png (工單確認下方車位排程)
  const BAY_SCHEDULE = [
    { tech: "技師童安", bay: "車位1", blocks: [{ start: 13.0, dur: 0.7, plate: "", color: "yellow" }, { start: 14.3, dur: 1.1, plate: "TST-1002", color: "blue", booked: true, inShop: true }] },
    { tech: "技師范景翔", bay: "召修", blocks: [{ start: 13.8, dur: 1.1, plate: "TST-1006", color: "blue", booked: true, inShop: true }] },
    { tech: "技師程彥廷", bay: "車位2", blocks: [{ start: 13.0, dur: 2.8, plate: "", color: "yellow" }] },
    { tech: "技師鍾睿哲", bay: "車位3", blocks: [{ start: 13.8, dur: 1.6, plate: "TST-1005", color: "blue", booked: true, inShop: true }, { start: 16.0, dur: 1.0, plate: "TST-1001", color: "blue", booked: true, inShop: false }] },
    { tech: "技師宋澤宇", bay: "車位4", blocks: [{ start: 13.0, dur: 3.5, plate: "", color: "yellow" }] },
    { tech: "技師孫柏翰", bay: "車位5 FIR", blocks: [{ start: 14.0, dur: 1.2, plate: "TST-1004", color: "blue", booked: true, inShop: true }] }
  ];

  // 4 Real Service-Shop DISC 2-Axis SJT Questions
  const QUIZ_QUESTIONS = [
    {
      id: "q1",
      scene: "場景 1｜定保接待開場",
      prompt: "車主預約 6 萬定保進廠，系統跳出後輪胎紋上次剩 2.6mm，但車主一坐下就說「今天只要換機油就好」。你第一句會怎麼說？",
      options: [
        { label: "A. 先拿出上次紀錄數字，說明後輪胎紋已接近 1.6mm 法定安全線、雨天排水會變差，建議今天順便量測確認。", dx: 1, dy: 1 },
        { label: "B. 笑著說沒問題，但趁今天車要頂起來，順手幫他一起看輪胎省得再跑一趟。", dx: -1, dy: 1 },
        { label: "C. 先順著車主說好，關心最近雨天開車安不安全，強調檢查免費、換不換由他決定。", dx: -1, dy: -1 },
        { label: "D. 按原廠 6 萬定保檢查表逐項核對，把輪胎量測列在標準檢查項目中再回報。", dx: 1, dy: -1 }
      ]
    },
    {
      id: "q2",
      scene: "場景 2｜輪胎價格異議",
      prompt: "車主看了報價單說：「輪胎外面換好像比較便宜，我再想想好了。」你的直覺回應是？",
      options: [
        { label: "A. 馬上對照原廠胎生產週期、保固條款與四輪定位數據，算給他看長期更划算。", dx: 1, dy: 1 },
        { label: "B. 直接幫他爭取當月輪胎專案優惠，強調現在現場有貨，今天換好馬上安心開回家。", dx: -1, dy: 1 },
        { label: "C. 先同理預算考量，把實測胎紋圖留給他，提醒雨天放慢車速，等想換再隨時聯絡。", dx: -1, dy: -1 },
        { label: "D. 把原廠輪胎規格表與檢驗項目條列清楚，讓車主帶回去跟外面仔細比較。", dx: 1, dy: -1 }
      ]
    },
    {
      id: "q3",
      scene: "場景 3｜中間報告綠卡追加",
      prompt: "看板跳出綠色卡片：技師回報電瓶健康度剩 38%。你走向客休室說明時，會怎麼切入？",
      options: [
        { label: "A. 直接帶平板秀出 CCA 實測數字與 50% 安全標準線，建議當場更換避免顧路。", dx: 1, dy: 1 },
        { label: "B. 熱情提醒最近早晚變冷最常發不動，現場 15 分鐘就能換完不耽誤預交時間。", dx: -1, dy: 1 },
        { label: "C. 先問最近發車有沒有覺得吃力，擔心他停在地下室會緊張，看他想今天換或先觀察。", dx: -1, dy: -1 },
        { label: "D. 依照檢驗表順序說明電瓶已滿 30 個月且數值低於標準，請車主確認是否加入工單。", dx: 1, dy: -1 }
      ]
    },
    {
      id: "q4",
      scene: "場景 4｜交車高風險待修提醒",
      prompt: "車主這次決定先不換來令片，要準備交車了。你最後會怎麼收尾？",
      options: [
        { label: "A. 把剩餘厚度 2.8mm 與碟盤磨損風險寫清楚，約好 7 天後 LINE 提醒回廠。", dx: 1, dy: 1 },
        { label: "B. 幫他先看下個月有空的時段，笑著說先幫他留位子，到時候直接進廠免等。", dx: -1, dy: 1 },
        { label: "C. 叮嚀這幾天載家人注意煞車距離，告知 7 天後會傳 LINE 關心，有異音馬上打來。", dx: -1, dy: -1 },
        { label: "D. 依高風險待修表逐條請車主簽認，系統設定 7 天後自動發送 LINE 推播提醒。", dx: 1, dy: -1 }
      ]
    }
  ];

  // 商品知識專區 matching p-15.png 1:1
  const PRODUCT_KNOWLEDGE = {
    tire: {
      label: "輪胎商品知識專區(6)",
      items: [
        { type: "folder", title: "輪胎規格 (5)", body: "涵蓋 Corolla Cross (215/60R17、225/50R18)、RAV4 (225/60R18)、Altis (205/55R16) 與 TOWN ACE 商用載重胎規格對照。" },
        { type: "folder", title: "輪胎安全DM (6)", body: "新胎約 8.0mm，原廠建議 2.5mm 準備更換，法定底線 1.6mm。低於 2.5mm 時雨天排水速度大幅下降，高速易打滑。" },
        { type: "folder", title: "橫濱輪胎規格花紋明細表 (1)", body: "橫濱 BluEarth 系列兼顧濕地抓地與靜音節能，適用國產與進口 TOYOTA 主力房車與休旅車。" },
        { type: "folder", title: "OE輪胎明細表 (1)", body: "原廠認證 OE 胎保證近期出廠新鮮胎、附原廠氣嘴與扭力鎖附標準，並留存完整車歷保固。" },
        { type: "doc", title: "輪胎對應話術", body: "車主說『外面比較便宜』時：說明原廠胎保證近期新鮮出廠、含原廠氣嘴與標準扭力鎖附，完整留存車歷，避免買到庫存胎或鋁圈刮傷。" },
        { type: "doc", title: "TOWN ACE輪胎對應話術", body: "商用車常滿載貨物，後輪胎壓與偏磨速度比一般房車快，每 1 萬公里建議前後對調並量測胎紋，避免載貨途中爆胎影響生意。" }
      ]
    },
    battery: {
      label: "電瓶商品知識專區(8)",
      items: [
        { type: "folder", title: "電瓶規格對照表 (3)", body: "含一般車型、怠速熄火 EFB 與油電車 (Hybrid) 輔助電瓶專用料號與保固規範。" },
        { type: "folder", title: "電瓶安全DM (3)", body: "健康度 (CCA) 低於 50% 時，遇到寒流或停放兩天以上即可能突然無法啟動。" },
        { type: "doc", title: "電瓶健康度白話說明話術", body: "別只說『CCA 不夠』，改說『像手機電池健康度剩 38%，平常看起來能用，遇到寒流或停兩天就容易突然發不動』。" },
        { type: "doc", title: "油電車輔助電瓶特性說明", body: "油電車小電瓶不負責帶動引擎啟動，沒電前幾乎沒有『發動無力』前兆，一掉電就會直接亮燈無法進入 READY。" }
      ]
    },
    chem: {
      label: "化學品專區(1)",
      items: [
        { type: "folder", title: "化學品保養套餐說明 (1)", body: "AIR CARE 蒸發器清潔去除冷氣霉味；引擎內部清洗劑建議每 2–3 萬公里換油前添加，清除油泥維持省油與安靜度。" }
      ]
    },
    periodic: {
      label: "週期性零件專區(5)",
      items: [
        { type: "folder", title: "煞車油更換週期與安全說明 (2)", body: "每 2 年或 4 萬公里更換；含水量高時長下坡急煞易產生氣阻、煞車變軟，屬優先處理項目（離廠 7 天後 LINE 提醒）。" },
        { type: "folder", title: "皮帶與底盤耗材檢視標準 (2)", body: "發電機／冷氣皮帶老化龜裂建議 2 個月內更換，避免斷裂影響充電與水泵運作。" },
        { type: "doc", title: "自備機油車主週期零件說明技巧", body: "尊重車主自備機油，改從車主平常看不到的煞車來令片厚度、電瓶實測與胎紋深度切入，建立專業信任。" }
      ]
    }
  };

  // CS 圖書館 matching p-16.png 1:1 (6 exact tabs)
  const CS_LIBRARY_TABS = [
    {
      id: "t1",
      label: "1. 重大抱怨案件處理原則(6)",
      items: [
        { title: "1. 定義與九大分類 (1)", body: "明確界定重大抱怨案件範圍與九大分類，協助服務廠第一時間正確判別案件等級。" },
        { title: "2. 宣告時機及通報作法 (1)", body: "遇重大爭議或安全疑慮時，須於規定時限內完成廠內通報與主管回報，避免延誤處置。" },
        { title: "3. 受理流程及處理通則 (2)", body: "先傾聽同理、完整記錄車主訴求，再由專責窗口確認事實與回覆時程，切忌現場爭辯。" },
        { title: "4. 重大案件對應原則 (3)", body: "統一對外窗口、保存環車檢查與工單簽名紀錄，確保處理過程公開透明。" },
        { title: "5. 重大案件處理步驟 (12)", body: "依受理→查證→對策→追蹤四階段執行，結案前須再次確認車主滿意度。" },
        { title: "6. 跨經銷商品質爭議處理原則 (1)", body: "涉及跨經銷商施工或保固爭議時，依循原廠協調窗口機制處理，不互相推諉。" }
      ]
    },
    {
      id: "t2",
      label: "2. 品質常見案例及對應原則(4)",
      items: [
        { title: "1. 異音查修與路試確認原則 (1)", body: "接待時先請車主描述發生時速、路面與冷熱車條件，必要時邀請車主共同路試確認。" },
        { title: "2. 逾時交車（紅卡）致歉標準步驟 (1)", body: "超過預交前 15 分鐘主動到客休室告知新完工時間並誠懇致歉，不等車主來問。" },
        { title: "3. 零件無庫存調料溝通話術 (1)", body: "立即說明到貨時間與安全評估，優先幫車主預約回廠時段。" },
        { title: "4. 環車檢查傷痕爭議預防 (1)", body: "入廠接待時完成環車檢查並拍照留存，確認儲存回傳系統即可避免交車爭議。" }
      ]
    },
    {
      id: "t3",
      label: "3. 非品質案例及對應作法(2)",
      items: [
        { title: "1. 車主反映推銷壓力大對應法 (1)", body: "先講檢查正常項目，只挑 1–2 項最關鍵安全項目切換給客人看圖示說明，最後把決定權交給車主。" },
        { title: "2. 費用認知落差處理步驟 (1)", body: "派工前務必於費用說明頁逐項核對並完成顧客簽名，追加項目經中間報告確認後才施工。" }
      ]
    },
    {
      id: "t4",
      label: "4. 法務資訊(4)",
      items: [
        { title: "1. 個資授權與車主資料保護須知 (2)", body: "交車核對使用人資料時注意隱私遮蔽，嚴禁翻拍或外流車主聯絡資訊。" },
        { title: "2. 定型化契約與委修簽名效力 (2)", body: "工單確認與交車說明的顧客簽名均具委修確認效力，請確實完成。" }
      ]
    },
    {
      id: "t5",
      label: "5. 人員表揚案例(4)",
      items: [
        { title: "1. 主動檢出高風險輪胎龜裂獲車主致謝 (2)", body: "服務專員用胎紋對照圖耐心說明，幫車主避開連假高速公路爆胎風險。" },
        { title: "2. 銀髮車主貼心解說優良案例 (2)", body: "放慢語速搭配實測照片說明，讓車主安心了解每一次保養項目。" }
      ]
    },
    {
      id: "t6",
      label: "6. 樂在TOYOTA季刊(3)",
      items: [
        { title: "1. 2026 夏季號：聰明用車與冷氣健診特輯 (1)", body: "收錄夏季高溫電瓶與冷氣系統保養重點，可於客休室與車主分享。" },
        { title: "2. 2026 秋季號：雨季輪胎與煞車安全指南 (2)", body: "圖解胎紋排水原理與雨刷更換時機。" }
      ]
    }
  ];

  // AI智典 dual-column answers matching p-18.png (內部售後知識回答區 + AI 外部知識回答區)
  const AIDICT_ANSWERS = [
    {
      keywords: ["自備", "機油", "保固"],
      internal: "一、作業規範說明\n1. 車主自備機油入廠時，請於「入廠接待」勾選『自備機油』與『剩油帶回』註記。\n2. 核對機油瓶身標示是否符合車主手冊黏度與等級（如 0W-20、API SP / ILSAC GF-6）。\n3. 溫馨提醒車主：自備油品本身不在原廠零件保固範圍內，工單請確實留存紀錄。",
      external: "【提問意圖摘要】您想確認車主自備機油時的接待流程與保固提醒重點。\n\n結論先行：尊重車主自備意願，同時做好『等級核對』與『工單註記』即可兼顧滿意度與風險控管。建議話術重點放在「幫您確認黏度符合原廠規範，保護愛車引擎」。"
    },
    {
      keywords: ["中報", "綠卡", "轉待修", "刪除"],
      internal: "一、SW 中間報告操作規範\n1. SA 看板出現「綠色卡片」代表技師送出追加需求（系統自動置頂）。\n2. 點選卡片→進入「中間報告」向車主說明。\n3. 車主同意的項目留在追加清單中，顧客簽名後儲存，即加入工單，卡片自動回歸黃色（開工中）。\n4. 車主本次不修：勾選該項目，按右上角『轉待修』（帶入交車高風險建議），或於追加項目中左滑刪除。",
      external: "【提問意圖摘要】您想了解技師送出追加項目（綠卡）後的標準處理流程。\n\n結論先行：重點在於先用實測數據或對照圖跟車主講清楚安全影響；若車主暫不施作，建議優先選『轉待修』而非直接刪除，方便系統依風險等級於離廠 7 天或 2 個月後以 LINE 提醒車主。"
    },
    {
      keywords: ["油電", "電瓶", "Hybrid", "啟動"],
      internal: "一、TOYOTA 油電車（Hybrid）12V 輔助電瓶技術說明\n1. Corolla Cross Hybrid、RAV4 Hybrid 等油電車之 12V 電瓶主要供電給行車電腦與系統繼電器，不負責帶動引擎啟動。\n2. 因此沒電前幾乎無傳統啟動馬達重拖前兆。\n3. 建議每半年定保以檢測儀量測健康度，低於 50% 即主動向車主說明預警。",
      external: "【提問意圖摘要】您想了解油電車輔助電瓶的特性與向車主說明的方式。\n\n結論先行：油電車小電瓶一旦電壓不足會直接無法進入 READY 模式。向車主說明時可用『手機電池健康度』比喻，更容易理解為何外觀正常仍需預防性更換。"
    },
    {
      keywords: ["截斷", "轉圈", "Wi-Fi", "網路"],
      internal: "一、iPad 常見異常排除步驟\n1. 系統一直轉圈：確認右上角 Wi-Fi 連線為內網「公司內部 Wi-Fi」，忘記「訪客 Wi-Fi」，並關閉「專用 Wi-Fi 位址」。\n2. 出現「字串或二進位被截斷」錯誤：代表顧客需求或檢診註記字數超過系統欄位上限，精簡字數後重新儲存即可。",
      external: "【提問意圖摘要】您想快速排除 SW 平板轉圈與儲存錯誤訊息。\n\n結論先行：90% 轉圈問題來自平板自動跳回訪客 Wi-Fi；欄位截斷則建議使用條列短句記錄車主重點需求，避免超過字元限制。"
    }
  ];

  const ZONE_DETAILS = {
    engine: {
      title: "引擎室",
      count: "9項目",
      items: ["機油液面與油質", "輔助電瓶健康度（CCA）", "冷卻水箱液面", "煞車油含水量", "空氣濾清器", "發電機／冷氣皮帶張力與龜裂", "冷卻管路滲漏", "雨刷水液面", "引擎室線路檢視"],
      visualType: "battery"
    },
    cabin: {
      title: "駕駛室",
      count: "9項目",
      items: ["儀表警示燈檢視", "空調出風溫度與異味", "空調活性碳濾網", "方向盤間隙", "煞車踏板行程", "駐煞車作動", "雨刷刷拭與噴水", "喇叭與開關作動", "原廠腳踏墊固定確認"],
      visualType: "none"
    },
    trunk: {
      title: "車廂",
      count: "3項目",
      items: ["備胎胎壓／補胎劑效期", "隨車工具組與千斤頂", "行李廂尾門撐桿"],
      visualType: "none"
    },
    chassis: {
      title: "底盤和車身",
      count: "6項目",
      items: ["前／後煞車來令片厚度", "煞車碟盤磨耗", "避震器漏油檢視", "傳動軸防塵套", "底盤油管與排氣管路", "底盤螺絲扭力確認"],
      visualType: "brake"
    },
    light: {
      title: "燈光",
      count: "8項目",
      items: ["頭燈遠近光", "前／後方向燈", "警示燈", "煞車燈", "第三煞車燈", "倒車燈", "牌照燈", "前後霧燈"],
      visualType: "none"
    },
    tire: {
      title: "輪胎",
      count: "4項目",
      items: ["四輪胎紋深度量測", "胎壓調整（含備胎）", "胎面偏磨與異物檢查", "胎壁龜裂與年份確認"],
      visualType: "tire"
    },
    other: {
      title: "其他",
      count: "0項目",
      items: ["特殊加裝配件與車主自訂檢查需求"],
      visualType: "none"
    }
  };

  return {
    PERSONALITY_PROFILES,
    CATEGORIES,
    getInitialState,
    createInitialState: getInitialState,
    PERIODIC_PARTS_MAP,
    DEFAULT_PERIODIC_PARTS,
    MBIS_OPS_TABLES,
    TACTICAL_CASE,
    TIRE_VISUAL_CASE,
    INSTRUCTOR_CASES,
    SERVICE_PACKAGES,
    CATALOG_ITEMS,
    BAY_SCHEDULE,
    QUIZ_QUESTIONS,
    PRODUCT_KNOWLEDGE,
    CS_LIBRARY_TABS,
    AIDICT_ANSWERS,
    ZONE_DETAILS
  };
})();
