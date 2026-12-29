// Smart Workshop iPad 模擬版｜示意資料（對齊 2026.7 官方手冊）
window.SW_DATA = (function () {
  const PERSONALITY_PROFILES = {
    advisor: {
      key: "advisor",
      name: "專業顧問型",
      quadrant: "主動 × 重數據",
      axisHint: "主動提出建議，擅長用數據、實測數值與安全標準說服車主。",
      openingStyle: "先講量測數據與風險，再給兩個明確選項。",
      previsitLines: {
        tire: "林先生您好，看您上次保養就有提醒後輪胎紋快到安全線，今天我們會直接量胎紋深度給您看數字，再一起看要不要順便換。",
        battery: "陳先生您好，這台車電瓶已經用超過兩年半，等一下技師會測健康度數值，低於標準我再帶數據跟您說明。",
        default: "您好，今天定保除了換油，我們會同步把已達更換週期的零件列出來，用數據跟您確認哪些今天先處理最省心。"
      },
      cheatAnalogies: {
        tire: "「新胎 8.0mm、法規底線 1.6mm，您現在 2.2mm 只剩不到 1mm 的排水空間，雨天國道煞車距離會多出快兩個車身。」",
        battery: "「電瓶健康度掉到 38%，就像手機電池健康度剩三成，平常看起來沒事，遇到寒流或停兩天就可能突然發不動。」",
        brake: "「來令片剩 2.8mm，差不多跟一枚十元硬幣一樣薄，再磨下去會傷到煞車碟盤，到時候整組換更花錢。」",
        chem: "「積碳就像家裡抽油煙機濾網，定期洗只要幾百塊，等卡死油耗變高才拆洗就費工。」"
      }
    },
    driver: {
      key: "driver",
      name: "熱情推進型",
      quadrant: "主動 × 重關係",
      axisHint: "節奏明快、親和力高，擅長主動帶出方案並快速幫車主省時間。",
      openingStyle: "先肯定車主時間寶貴，直接給最省事的一站式處理建議。",
      previsitLines: {
        tire: "林大哥早安！今天進廠剛好順手幫您把後輪一起檢查，如果磨平了今天一次弄好，省得您下個月還要再跑一趟！",
        battery: "陳大哥您好！最近天氣轉涼，今天進廠我請技師幫您把電瓶測一下，有需要我們現場直接換好，出門最安心。",
        default: "早安！今天定保我幫您盯進度，有到期該換的項目我一次幫您整理好，省時又省心！"
      },
      cheatAnalogies: {
        tire: "「趁今天車已經頂起來了，一次把兩條後輪換掉，工資省下來也不用再專程請假跑一趟！」",
        battery: "「最近早晚變冷最常遇到顧路，今天現場 15 分鐘就換好，接下來兩三年都不用擔心發不動。」",
        brake: "「煞車關乎全車安全，今天順手換掉來令片，過年載家人出遊踩起來最踏實。」",
        chem: "「加一瓶清積碳只要幾分鐘，跑起來順很多、油門變輕，車主用過都很有感！」"
      }
    },
    guardian: {
      key: "guardian",
      name: "貼心守護型",
      quadrant: "傾聽 × 重關係",
      axisHint: "細心傾聽車主顧慮，從家人安全與預算節奏出發，降低推銷壓力。",
      openingStyle: "先關心最近用車感受，強調「您決定就好，我先把安全風險講清楚」。",
      previsitLines: {
        tire: "林先生您好，最近下雨開車有沒有覺得比較滑？上次有註記後輪胎紋變淺，今天我請技師量完給您看照片，您再看預算決定。",
        battery: "陳先生您好，最近早上發車順不順？電瓶上次有提醒偏弱，今天幫您免費測一下，真的快不行再考慮換就好。",
        default: "您好，今天主要是照您的需求把定保做好，如果有看到影響安全的零件，我會先拍照跟您說明，換不換都尊重您的安排。"
      },
      cheatAnalogies: {
        tire: "「我知道輪胎一筆費用不小，但您常載家人走高速公路，我先把胎紋對照圖給您看，我們可以討論最安全的時間點。」",
        battery: "「怕您改天停在地下室突然發不動會很困擾，今天先幫您把實測數字記下來，如果您想今天安心處理我馬上安排。」",
        brake: "「來令片現在快磨到底了，不是要您多花錢，是怕再撐下去把碟盤磨壞，反而要多花好幾倍。」",
        chem: "「這瓶可以幫引擎維持乾淨，如果您今天預算想先留給輪胎，這項我們先註記下次保養再做就好。」"
      }
    },
    steady: {
      key: "steady",
      name: "穩健執行型",
      quadrant: "傾聽 × 重數據",
      axisHint: "按部就班照原廠手冊與里程表逐項核對，給車主高度透明與信賴感。",
      openingStyle: "照原廠里程表逐項勾選，清楚區分「今天必做」與「下次追蹤」。",
      previsitLines: {
        tire: "林先生您好，依照原廠 6 萬公里檢查表，今天會逐項量測四輪胎紋與煞車厚度，數據出來我再跟您逐條核對。",
        battery: "陳先生您好，系統紀錄您的電瓶已滿 30 個月，今天按標準流程做電瓶負載測試，有異常再列報價給您確認。",
        default: "您好，今天按照原廠定保檢查清單逐項作業，所有費用都會先在費用說明頁列清楚，確認後才施工。"
      },
      cheatAnalogies: {
        tire: "「照原廠標準低於 2.5mm 就建議準備更換，目前量出來是 2.2mm，我把標準與實測列在報價單給您核對。」",
        battery: "「原廠電瓶健康度標準建議 50% 以上，目前實測 38%，我幫您列在追加明細裡，您可以先看過總金額再決定。」",
        brake: "「來令片標準下限是 3.0mm，目前剩 2.8mm，符合原廠建議更換門檻。」",
        chem: "「這項是原廠每 2 萬公里建議週期項目，今天剛好到里程，一併列出供您確認。」"
      }
    }
  };

  const CATEGORIES = ["輪胎", "電瓶", "機油", "濾網", "化學品", "一般／其他"];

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
      warRoomTab: "radar", // radar | quiz | manager
      managerOnlyRed: false,
      perfTab: "ops", // ops | keyparts | periodic | em
      knowledgeTab: "tire", // tire | battery | chem | periodic
      historyPlate: "BKN-2185",
      quizAnswers: { q1: null, q2: null, q3: null, q4: null },
      aiMessages: [
        {
          role: "bot",
          text: "您好，我是 SW 內建「AI智典」。專門協助查詢內部規範、車輛技術與維修知識（個人銷售弱項、人格分析與開口話術請至左側第 8 項「專員戰情室」）。請輸入問題或點下方快速提問！"
        }
      ],
      sas: [
        {
          id: "sa-a",
          name: "服務專員陳培愷",
          shortName: "服務專員陳培愷",
          personality: "advisor",
          scores: { "輪胎": 62, "電瓶": 66, "機油": 92, "濾網": 84, "化學品": 74, "一般／其他": 81 },
          funnel: { opportunities: 40, pitched: 23, closed: 14 },
          aiCoachFocus: "輪胎／電瓶異議處理（數據轉白話對照）"
        },
        {
          id: "sa-b",
          name: "服務專員林雅婷",
          shortName: "服務專員林雅婷",
          personality: "driver",
          scores: { "輪胎": 88, "電瓶": 82, "機油": 95, "濾網": 65, "化學品": 61, "一般／其他": 78 },
          funnel: { opportunities: 38, pitched: 30, closed: 22 },
          aiCoachFocus: "化學品與濾網週期提醒（放慢節奏確認需求）"
        },
        {
          id: "sa-c",
          name: "服務專員王建宏",
          shortName: "服務專員王建宏",
          personality: "guardian",
          scores: { "輪胎": 58, "電瓶": 76, "機油": 89, "濾網": 82, "化學品": 64, "一般／其他": 72 },
          funnel: { opportunities: 36, pitched: 18, closed: 13 },
          aiCoachFocus: "主動開口練習（善用 30 秒戰前卡破冰）"
        }
      ],
      vehicles: [
        {
          id: "v-bkn",
          plate: "BKN-2185",
          woNo: "1561161",
          model: "COROLLA CROSS 1.8 油電",
          year: "2023",
          mileage: 60420,
          ownerName: "車主林志明",
          phone: "0912-345-678",
          saId: "sa-a",
          saLabel: "",
          techName: "技師廖世傑",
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
            { id: "w1", code: "HSWL01", name: "T60 定期保養作業（含檢查工資）", cat: "一般／其他", qty: 1, price: 1480 },
            { id: "w2", code: "111T0W16", name: "豐田 0W16 全合成機油", cat: "機油", qty: 4, price: 520 },
            { id: "w3", code: "90915-YZZ", name: "機油濾清器＋放油塞墊片", cat: "濾網", qty: 1, price: 320 }
          ],
          midAddons: [
            {
              id: "m-bkn-1",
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
          id: "v-akf",
          plate: "AKF-1316",
          woNo: "09B0560",
          model: "RAV4 2.5 Hybrid 旗艦",
          year: "2022",
          mileage: 81200,
          ownerName: "車主陳冠宇",
          phone: "0928-775-875",
          saId: "sa-a",
          saLabel: "",
          techName: "技師張俊傑",
          serviceType: "定期保養（8萬公里）",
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
          customerRequest: "8萬公里大保養，冷氣剛開有點異味，請檢查看看。",
          lastWoRequest: "7萬定保反映早上發車稍微慢半拍。",
          deferredAdvice: "後輪胎紋偏淺、電瓶已使用 32 個月建議追蹤",
          customerNote: "預約車已入廠、車內吸塵、剩油帶回",
          notesChecked: ["預約車已入廠", "原廠踏墊", "洗車", "車內吸塵"],
          primaryFocus: "tire",
          signed: true,
          workItems: [
            { id: "w10", code: "HSWL08", name: "T80 定期保養作業（含檢查工資）", cat: "一般／其他", qty: 1, price: 1850 },
            { id: "w11", code: "111T0W16", name: "豐田 0W16 全合成機油", cat: "機油", qty: 4, price: 520 },
            { id: "w12", code: "87139-580", name: "原廠活性碳空調濾網", cat: "濾網", qty: 1, price: 980 }
          ],
          midAddons: [
            {
              id: "m-akf-1",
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
              id: "m-akf-2",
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
          id: "v-klm",
          plate: "KLM-8821",
          woNo: "1561388",
          model: "YARIS CROSS 酷動版",
          year: "2024",
          mileage: 30150,
          ownerName: "車主周文傑",
          phone: "0932-365-442",
          saId: "sa-a",
          saLabel: "",
          techName: "技師林振豪",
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
            { id: "w20", code: "HSWL03", name: "T30 定期保養檢查工資", cat: "一般／其他", qty: 1, price: 980 },
            { id: "w21", code: "90915-YZZ", name: "機油濾清器＋墊片", cat: "濾網", qty: 1, price: 320 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-0308",
          plate: "0308-GX",
          woNo: "1561321",
          model: "SIENTA 1.8 七人座",
          year: "2021",
          mileage: 95400,
          ownerName: "車主黃美玲",
          phone: "0910-792-092",
          saId: "sa-a",
          saLabel: "",
          techName: "技師許家誠",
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
            { id: "w30", code: "HSWL09", name: "定保作業（含四輪煞車拆檢）", cat: "一般／其他", qty: 1, price: 1580 },
            { id: "w31", code: "111T5W30", name: "豐田 5W30 全合成機油", cat: "機油", qty: 4, price: 476 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-apv",
          plate: "APV-2738",
          woNo: "1561313",
          model: "COROLLA ALTIS 1.8",
          year: "2022",
          mileage: 50800,
          ownerName: "車主吳建忠",
          phone: "0966-377-999",
          saId: "sa-a",
          saLabel: "",
          techName: "技師林宥熏",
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
            { id: "w40", code: "EM-05", name: "EM 5 萬公里快速定保套餐", cat: "一般／其他", qty: 1, price: 2980 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-age",
          plate: "AGE-6591",
          woNo: "1561311",
          model: "CAMRY 2.5 Hybrid",
          year: "2021",
          mileage: 100500,
          ownerName: "車主張宏仁",
          phone: "0955-120-388",
          saId: "sa-a",
          saLabel: "",
          techName: "技師鄭同哲",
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
            { id: "w50", code: "HSWL10", name: "T100 大保養作業", cat: "一般／其他", qty: 1, price: 2450 },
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
          id: "v-0753",
          plate: "0753-J7",
          woNo: "09B0547",
          model: "COROLLA SPORT",
          year: "2022",
          mileage: 45200,
          ownerName: "車主蔡承翰",
          phone: "0972-881-204",
          saId: "sa-a",
          saLabel: "",
          techName: "技師洪裕傑",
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
            { id: "w60", code: "HSWL04", name: "定保作業", cat: "一般／其他", qty: 1, price: 1280 },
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
          id: "v-2009",
          plate: "2009-KC",
          woNo: "09B0350",
          model: "RAV4 2.0 尊爵",
          year: "2023",
          mileage: 20100,
          ownerName: "車主劉怡君",
          phone: "0918-660-112",
          saId: "sa-a",
          saLabel: "",
          techName: "技師葉清富",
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
            { id: "w70", code: "HSWL02", name: "T20 定保作業", cat: "一般／其他", qty: 1, price: 1180 },
            { id: "w71", code: "111T0W20", name: "豐田 0W20 全合成機油", cat: "機油", qty: 4, price: 490 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-bpp",
          plate: "BPP-9519",
          woNo: "1550037",
          model: "VIOS 1.5 經典",
          year: "2020",
          mileage: 72000,
          ownerName: "車主莊先鋒",
          phone: "0966-377-998",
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
            { id: "w80", code: "HSWL07", name: "T70 定保作業", cat: "一般／其他", qty: 1, price: 1280 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        // 全廠預約 extra vehicles (owned by SA B / SA C)
        {
          id: "v-beh",
          plate: "BEH-3737",
          woNo: "09B0666",
          model: "TOWN ACE 廂型",
          year: "2024",
          mileage: 40300,
          ownerName: "車主許志強",
          phone: "0921-405-812",
          saId: "sa-b",
          saLabel: "服務專員林雅婷",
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
            { id: "w90", code: "HSWL04", name: "TOWN ACE 4 萬定保", cat: "一般／其他", qty: 1, price: 1450 }
          ],
          midAddons: [],
          deliveryDeferred: []
        },
        {
          id: "v-9375",
          plate: "9375-RH",
          woNo: "09B1470",
          model: "ALTIS HYBRID",
          year: "2021",
          mileage: 68900,
          ownerName: "車主郭俊宏",
          phone: "0933-811-502",
          saId: "sa-c",
          saLabel: "服務專員王建宏",
          techName: "技師張僑祐",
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
            { id: "w95", code: "HSWL06", name: "定保作業", cat: "一般／其他", qty: 1, price: 1280 }
          ],
          midAddons: [],
          deliveryDeferred: []
        }
      ],
      bookings: [
        { plate: "BKN-2185", woNo: "1561161", time: "14:30", type: "定保", sa: "服務專員陳培愷", contact: "車主林志明", phone: "0912-345-678", status: "已確認", checkedIn: false, needConfirm: false },
        { plate: "9375-RH", woNo: "09B1470", time: "15:30", type: "定保", sa: "服務專員王建宏", contact: "車主郭俊宏", phone: "0933-811-502", status: "待確認", checkedIn: false, needConfirm: true },
        { plate: "BPP-9519", woNo: "1550037", time: "13:30", type: "定保", sa: "服務專員陳培愷", contact: "車主莊先鋒", phone: "0966-377-998", status: "未入廠", checkedIn: false, needConfirm: true },
        { plate: "AKF-1316", woNo: "09B0560", time: "13:15", type: "定保", sa: "服務專員陳培愷", contact: "車主陳冠宇", phone: "0928-775-875", status: "已入廠", checkedIn: true, needConfirm: false }
      ]
    };
  }

  // 16 Periodic parts matching p-20.png 1:1
  const PERIODIC_PARTS_MAP = {
    "BKN-2185": [
      { name: "機油", date: "2026/06/18", km: "50,210 KM" },
      { name: "機油濾清器", date: "2026/06/18", km: "50,210 KM" },
      { name: "空氣濾清器", date: "2025/12/04", km: "40,120 KM" },
      { name: "燃油濾清器", date: "", km: "" },
      { name: "發電機冷氣皮帶", date: "", km: "" },
      { name: "煞車油", date: "2025/12/04", km: "40,120 KM" },
      { name: "LLC 水箱精", date: "", km: "" },
      { name: "自動變速箱油", date: "", km: "" },
      { name: "電瓶", date: "2023/11/10", km: "12,400 KM", alert: true },
      { name: "輪胎", date: "2023/03/15", km: "0 KM", alert: true },
      { name: "前煞車來令片", date: "", km: "" },
      { name: "後煞車來令片", date: "", km: "" },
      { name: "火星塞", date: "", km: "" },
      { name: "正時皮帶", date: "", km: "" },
      { name: "空調濾網", date: "2026/06/18", km: "50,210 KM" },
      { name: "雨刷橡皮", date: "2026/06/18", km: "50,210 KM" }
    ],
    "AKF-1316": [
      { name: "機油", date: "2026/07/02", km: "70,900 KM" },
      { name: "機油濾清器", date: "2026/07/02", km: "70,900 KM" },
      { name: "空氣濾清器", date: "2026/01/15", km: "60,300 KM" },
      { name: "燃油濾清器", date: "", km: "" },
      { name: "發電機冷氣皮帶", date: "", km: "" },
      { name: "煞車油", date: "2026/01/15", km: "60,300 KM" },
      { name: "LLC 水箱精", date: "", km: "" },
      { name: "自動變速箱油", date: "2025/05/20", km: "50,100 KM" },
      { name: "電瓶", date: "2024/03/12", km: "38,200 KM", alert: true },
      { name: "輪胎", date: "2024/01/08", km: "35,000 KM", alert: true },
      { name: "前煞車來令片", date: "2026/01/15", km: "60,300 KM" },
      { name: "後煞車來令片", date: "", km: "" },
      { name: "火星塞", date: "", km: "" },
      { name: "正時皮帶", date: "", km: "" },
      { name: "空調濾網", date: "2026/01/15", km: "60,300 KM" },
      { name: "雨刷橡皮", date: "2026/07/02", km: "70,900 KM" }
    ]
  };

  const DEFAULT_PERIODIC_PARTS = [
    { name: "機油", date: "2026/07/10", km: "20,100 KM" },
    { name: "機油濾清器", date: "2026/07/10", km: "20,100 KM" },
    { name: "空氣濾清器", date: "2026/01/20", km: "10,200 KM" },
    { name: "燃油濾清器", date: "", km: "" },
    { name: "發電機冷氣皮帶", date: "", km: "" },
    { name: "煞車油", date: "", km: "" },
    { name: "LLC 水箱精", date: "", km: "" },
    { name: "自動變速箱油", date: "", km: "" },
    { name: "電瓶", date: "2024/08/15", km: "5,000 KM" },
    { name: "輪胎", date: "2024/05/01", km: "0 KM" },
    { name: "前煞車來令片", date: "", km: "" },
    { name: "後煞車來令片", date: "", km: "" },
    { name: "火星塞", date: "", km: "" },
    { name: "正時皮帶", date: "", km: "" },
    { name: "空調濾網", date: "2026/07/10", km: "20,100 KM" },
    { name: "雨刷橡皮", date: "2026/07/10", km: "20,100 KM" }
  ];

  // Add-on catalog for 工單開立 & 模擬功能
  const CATALOG_ITEMS = [
    { code: "CHEM-01", name: "前擋玻璃覆膜套餐", cat: "化學品", price: 1330, desc: "雨天高速撥水清晰，視野更安全" },
    { code: "CHEM-02", name: "引擎內部清洗劑添加", cat: "化學品", price: 460, desc: "清除油泥積碳，保持引擎運轉順暢" },
    { code: "CHEM-03", name: "AIR CARE 蒸發器清潔套餐", cat: "化學品", price: 2540, desc: "深層去除冷氣霉味，改善車室空氣" },
    { code: "TIRE-02", name: "原廠認證輪胎 2 條（含平衡）", cat: "輪胎", price: 8400, desc: "雨天抓地力與排水表現最佳" },
    { code: "BATT-01", name: "TOYOTA 原廠電瓶（含電腦重設）", cat: "電瓶", price: 3680, desc: "穩定供電，避免寒流突然無法發動" },
    { code: "FILT-01", name: "原廠活性碳空調濾網", cat: "濾網", price: 980, desc: "過濾 PM2.5 與車外廢氣異味" }
  ];

  // 4 Real Service-Shop DISC 2-Axis SJT Questions
  const QUIZ_QUESTIONS = [
    {
      id: "q1",
      scene: "場景 1｜定保接待開場",
      prompt: "車主預約 6 萬定保進廠，系統跳出後輪胎紋上次剩 2.6mm，但車主一坐下就說「今天只要換機油就好」。你第一句會怎麼說？",
      options: [
        { label: "A. 先拿出上次紀錄數字，說明低於 2.5mm 雨天排水會變差，建議今天順便量測確認。", dx: 1, dy: 1 },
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

  const PRODUCT_KNOWLEDGE = {
    tire: [
      { title: "輪胎安全深度標準（白話版）", body: "新胎約 8.0mm，原廠建議 2.5mm 準備更換，法定底線 1.6mm。低於 2.5mm 時雨天排水速度大幅下降，高速易打滑。" },
      { title: "輪胎對應話術：車主說『外面比較便宜』", body: "原廠胎保證近期出廠新鮮胎、含原廠氣嘴與扭力鎖附標準，並留存完整車歷保固，不用擔心買到庫存胎或鋁圈刮傷。" },
      { title: "TOWN ACE 商用胎提醒重點", body: "商用車常滿載貨物，後輪胎壓與偏磨速度比一般房車快，每 1 萬公里建議前後對調並量測胎紋。" }
    ],
    battery: [
      { title: "電瓶健康度（CCA）怎麼跟車主講", body: "別只說『CCA 不夠』，改說『像手機電池健康度剩 38%，平常看起來能用，遇到寒流或停兩天就容易突然發不動』。" },
      { title: "油電車（Hybrid）輔助電瓶特性", body: "油電車小電瓶不負責帶動引擎啟動，沒電前幾乎沒有『發動無力』前兆，一掉電就會直接亮燈無法進入 READY。" }
    ],
    chem: [
      { title: "AIR CARE 蒸發器清潔套餐", body: "冷氣一開有霉味，只換濾網治標不治本，深層清潔蒸發器才能把潮濕霉菌清掉，車內有小孩或過敏體質特別有感。" },
      { title: "引擎內部清洗劑（每 2–3 萬公里）", body: "市區走走停停容易累積油泥，換機油前加一瓶清洗，就像定期幫引擎洗澡，維持省油與安靜度。" }
    ],
    periodic: [
      { title: "煞車油（每 2 年或 4 萬公里）", body: "煞車油會吸收空氣水分，含水量高時長下坡急煞容易產生氣阻、煞車變軟，屬高風險優先處理項目。" },
      { title: "發電機／冷氣皮帶（建議處理）", body: "橡膠久了會硬化龜裂，若行駛中斷裂會導致發電機無法充電與方向盤變重，發現龜裂建議 2 個月內安排更換。" }
    ]
  };

  const CS_LIBRARY = [
    { tag: "異議處理", title: "車主覺得『一直推銷很煩』怎麼解？", body: "1. 先講檢查正常的項目（建立信任）→ 2. 只挑 1–2 項最關鍵的安全項目，轉向「給客人看」純淨模式秀對照圖 → 3. 結尾把決定權交給車主（今天換或轉待修都幫您記好）。" },
    { tag: "逾時致歉", title: "紅卡（超過預交時間）標準處理三步驟", body: "1. 超過預交前 15 分鐘主動到客休室告知新完工時間，不等客人來問 → 2. 誠懇致歉並說明目前技師進度 → 3. 交車時再次致謝並確認無其他需求。" },
    { tag: "優良案例", title: "自備機油車主如何自然帶出週期零件？", body: "不推機油，尊重車主自備；改從「車主自己看不到」的底盤煞車、電瓶實測與胎紋深度切入，反而更容易獲得信任成交。" }
  ];

  const AIDICT_ANSWERS = [
    {
      keywords: ["自備", "機油", "保固"],
      answer: "【AI智典｜內部規範】車主自備機油時，請於「入廠接待」勾選『自備機油』與『剩油帶回』註記，並確認機油符合原廠手冊規範黏度與等級（如 API SP / ILSAC GF-6），提醒車主自備油品本身不在原廠零件保固範圍內。"
    },
    {
      keywords: ["中報", "綠卡", "轉待修", "刪除"],
      answer: "【AI智典｜SW 操作】看板出現「綠色卡片」代表技師送出追加需求（系統會自動置頂）。點入「中間報告」向車主說明後：同意追加則直接進工單；車主本次不修可按右上角『轉待修』（會自動帶入交車高風險待修建議），或移除該項。"
    },
    {
      keywords: ["油電", "電瓶", "Hybrid", "啟動"],
      answer: "【AI智典｜車輛知識】TOYOTA 油電車（如 Corolla Cross Hybrid、RAV4 Hybrid）12V 輔助電瓶主要供電給行車電腦與系統啟動，無傳統啟動馬達重拖前兆，建議每半年實測健康度，低於 50% 即向車主預警。"
    },
    {
      keywords: ["截斷", "轉圈", "Wi-Fi", "網路"],
      answer: "【AI智典｜iPad 排除】1. 系統轉圈請確認連內網「Toyota Service」並忘記「Toyota Free」、關閉「專用 Wi-Fi 位址」。2. 跳出「字串或二進位被截斷」代表顧客需求或檢診說明字數過多，精簡字數後即可儲存。"
    }
  ];

  const ZONE_DETAILS = {
    engine: {
      title: "引擎室（9 項目）",
      items: ["機油液面與油質", "輔助電瓶健康度（CCA）", "冷卻水箱液面", "煞車油含水量", "空氣濾清器", "皮帶張力與龜裂"],
      visualType: "battery"
    },
    cabin: {
      title: "駕駛室（9 項目）",
      items: ["儀表警示燈檢視", "空調出風溫度與異味", "空調活性碳濾網", "方向盤間隙", "煞車踏板行程", "雨刷刷拭與噴水"],
      visualType: "none"
    },
    trunk: {
      title: "車廂（3 項目）",
      items: ["備胎／補胎劑效期", "隨車工具組", "行李廂尾門撐桿"],
      visualType: "none"
    },
    chassis: {
      title: "底盤和車身（6 項目）",
      items: ["前／後煞車來令片厚度", "煞車碟盤磨耗", "避震器漏油檢視", "傳動軸防塵套", "底盤管路滲漏"],
      visualType: "brake"
    },
    light: {
      title: "燈光（8 項目）",
      items: ["頭燈遠近光", "方向燈／警示燈", "煞車燈與第三煞車燈", "倒車燈／牌照燈"],
      visualType: "none"
    },
    tire: {
      title: "輪胎（4 項目）",
      items: ["四輪胎紋深度量測", "胎壓調整（含備胎）", "胎面偏磨與異物檢查", "胎壁龜裂與年份確認"],
      visualType: "tire"
    },
    other: {
      title: "其他（0 項目）",
      items: ["特殊加裝配件與車主自訂檢查需求"],
      visualType: "none"
    }
  };

  return {
    PERSONALITY_PROFILES,
    CATEGORIES,
    getInitialState,
    PERIODIC_PARTS_MAP,
    DEFAULT_PERIODIC_PARTS,
    CATALOG_ITEMS,
    QUIZ_QUESTIONS,
    PRODUCT_KNOWLEDGE,
    CS_LIBRARY,
    AIDICT_ANSWERS,
    ZONE_DETAILS
  };
})();
