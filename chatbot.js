(function initChitroShopAssistant() {
  if (window.__CM_SHOP_ASSIST_LOADED__) return;
  window.__CM_SHOP_ASSIST_LOADED__ = true;

  document.querySelectorAll('#cmAiFloatWidget, #cmAiChatModal, #cmAnimeWidget, #cmAnimeModal, #cmMiniCallBar, #cmShopLauncher, #cmShopAssistCard').forEach(el => el.remove());

  const SALAM_GREETING = "আসসালামু আলাইকুম, আমি চিত্রো মার্ট বিডি থেকে চিত্রা বলছি। বলুন, আপনাকে কীভাবে সাহায্য করতে পারি?";

  const SHOP_SCENE_SVG = `
  <svg viewBox="0 0 320 205" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-label="Chitra Shop Assistant">
    <defs>
      <linearGradient id="saWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8eb"/><stop offset="100%" stop-color="#fde8c8"/></linearGradient>
      <linearGradient id="saHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4b2c20"/><stop offset="100%" stop-color="#29150e"/></linearGradient>
    </defs>
    <rect width="320" height="205" fill="url(#saWall)"/>
    <!-- শপের তাক ও পণ্য (বাম ও ডান) -->
    <rect x="12" y="78" width="66" height="4" rx="2" fill="#d97706"/><rect x="12" y="128" width="66" height="4" rx="2" fill="#d97706"/>
    <rect x="242" y="78" width="66" height="4" rx="2" fill="#d97706"/><rect x="242" y="128" width="66" height="4" rx="2" fill="#d97706"/>
    <rect x="18" y="58" width="14" height="20" rx="2" fill="#0284c7"/><rect x="36" y="54" width="16" height="24" rx="2" fill="#1e293b"/>
    <rect x="56" y="62" width="14" height="16" rx="2" fill="#f59e0b"/>
    <rect x="16" y="106" width="18" height="22" rx="3" fill="#facc15"/><rect x="38" y="104" width="16" height="24" rx="2" fill="#0ea5e9"/>
    <rect x="58" y="110" width="14" height="18" rx="2" fill="#ea580c"/>
    <rect x="246" y="54" width="16" height="24" rx="2" fill="#facc15"/><rect x="266" y="58" width="16" height="20" rx="2" fill="#0284c7"/>
    <rect x="286" y="62" width="14" height="16" rx="2" fill="#f97316"/>
    <rect x="244" y="106" width="18" height="22" rx="2" fill="#f59e0b"/><rect x="266" y="102" width="18" height="26" rx="2" fill="#334155"/>
    <rect x="288" y="110" width="14" height="18" rx="2" fill="#0284c7"/>
    <!-- OPEN সাইন -->
    <path d="M270 28 L258 38 M270 28 L282 38" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="250" y="38" width="40" height="15" rx="3" fill="#fff" stroke="#166534" stroke-width="1.8"/>
    <text x="270" y="49" text-anchor="middle" font-size="9" font-weight="800" fill="#166534" font-family="Arial,sans-serif">OPEN</text>
    <!-- দোকানের কমলা-সাদা ছাউনি -->
    <g>
      <rect x="0" y="0" width="20" height="24" fill="#f97316"/><rect x="20" y="0" width="20" height="24" fill="#fff"/>
      <rect x="40" y="0" width="20" height="24" fill="#f97316"/><rect x="60" y="0" width="20" height="24" fill="#fff"/>
      <rect x="80" y="0" width="20" height="24" fill="#f97316"/><rect x="100" y="0" width="20" height="24" fill="#fff"/>
      <rect x="120" y="0" width="20" height="24" fill="#f97316"/><rect x="140" y="0" width="20" height="24" fill="#fff"/>
      <rect x="160" y="0" width="20" height="24" fill="#f97316"/><rect x="180" y="0" width="20" height="24" fill="#fff"/>
      <rect x="200" y="0" width="20" height="24" fill="#f97316"/><rect x="220" y="0" width="20" height="24" fill="#fff"/>
      <rect x="240" y="0" width="20" height="24" fill="#f97316"/><rect x="260" y="0" width="20" height="24" fill="#fff"/>
      <rect x="280" y="0" width="20" height="24" fill="#f97316"/><rect x="300" y="0" width="20" height="24" fill="#fff"/>
      <circle cx="10" cy="24" r="10" fill="#f97316"/><circle cx="30" cy="24" r="10" fill="#fff"/>
      <circle cx="50" cy="24" r="10" fill="#f97316"/><circle cx="70" cy="24" r="10" fill="#fff"/>
      <circle cx="90" cy="24" r="10" fill="#f97316"/><circle cx="110" cy="24" r="10" fill="#fff"/>
      <circle cx="130" cy="24" r="10" fill="#f97316"/><circle cx="150" cy="24" r="10" fill="#fff"/>
      <circle cx="170" cy="24" r="10" fill="#f97316"/><circle cx="190" cy="24" r="10" fill="#fff"/>
      <circle cx="210" cy="24" r="10" fill="#f97316"/><circle cx="230" cy="24" r="10" fill="#fff"/>
      <circle cx="250" cy="24" r="10" fill="#f97316"/><circle cx="270" cy="24" r="10" fill="#fff"/>
      <circle cx="290" cy="24" r="10" fill="#f97316"/><circle cx="310" cy="24" r="10" fill="#fff"/>
    </g>
    <!-- চিত্রা অ্যানিমে মেয়ে -->
    <ellipse cx="160" cy="96" rx="40" ry="42" fill="url(#saHair)"/>
    <path d="M122 105 C118 145, 132 162, 138 162 L182 162 C188 162, 202 145, 198 105 Z" fill="url(#saHair)"/>
    <path d="M114 195 C118 158, 138 152, 160 152 C182 152, 202 158, 206 195 Z" fill="#f97316"/>
    <path d="M148 152 L160 168 L172 152 Z" fill="#fff"/>
    <!-- নেমট্যাগ: Chitra -->
    <rect x="171" y="166" width="27" height="13" rx="3" fill="#fff" stroke="#cbd5e1"/>
    <text x="184.5" y="175" text-anchor="middle" font-size="7.5" font-weight="800" fill="#0f172a" font-family="Arial,sans-serif">Chitra</text>
    <!-- মুখ ও হেডসেট -->
    <rect x="152" y="137" width="16" height="17" rx="6" fill="#fed7aa"/>
    <path d="M128 104 C128 76, 192 76, 192 104 C192 130, 176 143, 160 143 C144 143, 128 130, 128 104 Z" fill="#ffedd5"/>
    <path d="M126 102 C126 66, 194 66, 194 102" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
    <rect x="119" y="96" width="10" height="20" rx="5" fill="#1e293b"/>
    <rect x="191" y="96" width="10" height="20" rx="5" fill="#1e293b"/>
    <path d="M195 113 C194 128, 180 132, 167 131" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="166" cy="131" r="3" fill="#0f172a"/>
    <!-- অ্যানিমে চোখ -->
    <ellipse cx="145" cy="107" rx="7" ry="9" fill="#fff"/>
    <ellipse cx="145.5" cy="107.5" rx="5.2" ry="7.2" fill="#451a03"/>
    <circle cx="145.5" cy="108" r="2.5" fill="#0f172a"/>
    <circle cx="143.5" cy="104.5" r="2" fill="#fff"/>
    <path d="M137 99 Q145 94 153 99" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="175" cy="107" rx="7" ry="9" fill="#fff"/>
    <ellipse cx="174.5" cy="107.5" rx="5.2" ry="7.2" fill="#451a03"/>
    <circle cx="174.5" cy="108" r="2.5" fill="#0f172a"/>
    <circle cx="172.5" cy="104.5" r="2" fill="#fff"/>
    <path d="M167 99 Q175 94 183 99" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
    <!-- ব্লাশ ও ঠোঁট -->
    <ellipse cx="137" cy="117" rx="5.5" ry="2.8" fill="#fb7185" opacity="0.45"/>
    <ellipse cx="183" cy="117" rx="5.5" ry="2.8" fill="#fb7185" opacity="0.45"/>
    <path class="cm-sa-mouth" d="M154 126 Q160 132 166 126" fill="#f43f5e" stroke="#be123c" stroke-width="1.5" stroke-linecap="round"/>
    <!-- সামনের চুল ও গোল্ডেন ব্যান্ড ক্লিপ -->
    <path d="M126 98 C128 68, 192 68, 194 98 C186 84, 178 82, 172 95 C167 82, 160 82, 158 94 C153 81, 144 83, 141 96 C135 84, 130 89, 126 98 Z" fill="url(#saHair)"/>
    <circle cx="160" cy="70" r="4" fill="#fbbf24"/>
    <!-- কাউন্টার ডেস্ক -->
    <rect x="0" y="185" width="320" height="20" fill="#1e293b"/>
    <text x="160" y="198" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fde68a" font-family="Poppins,Arial,sans-serif">★  CHITRO MART BD  ★</text>
  </svg>`;

  const MINI_AVA_SVG = `
  <svg viewBox="0 0 80 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <rect width="80" height="80" rx="14" fill="#fff7ed"/>
    <rect width="80" height="12" fill="#f97316"/>
    <circle cx="40" cy="44" r="21" fill="#4b2c20"/>
    <path d="M22 78 C24 60, 56 60, 58 78 Z" fill="#f97316"/>
    <circle cx="40" cy="43" r="15" fill="#ffedd5"/>
    <circle cx="34" cy="43" r="2.5" fill="#1e293b"/><circle cx="46" cy="43" r="2.5" fill="#1e293b"/>
    <path d="M36 51 Q40 55 44 51" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round"/>
    <path d="M25 38 C28 24, 52 24, 55 38 Z" fill="#4b2c20"/>
  </svg>`;

  const CSS = `
    .cm-sa-launcher {
      position: fixed; bottom: 24px; left: 18px; z-index: 9992;
      display: flex; align-items: center; gap: 11px;
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-sa-ava-btn {
      position: relative; width: 78px; height: 78px; border-radius: 50%; padding: 3px;
      background: linear-gradient(135deg, #f97316, #fbbf24, #0ea646);
      box-shadow: 0 12px 30px rgba(249, 115, 22, 0.42);
      cursor: pointer; flex-shrink: 0; animation: cmSaBob 3s ease-in-out infinite;
    }
    .cm-sa-ava-btn:hover { transform: scale(1.06); }
    @keyframes cmSaBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    .cm-sa-ava-inner { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; border: 2px solid #fff; background: #fff7ed; }
    .cm-sa-online {
      position: absolute; top: 3px; right: 3px; width: 15px; height: 15px;
      background: #10b981; border: 2.5px solid #fff; border-radius: 50%;
    }
    .cm-sa-bubble {
      background: #fffbeb; color: #0f172a; padding: 10px 30px 10px 14px; border-radius: 16px;
      font-size: 12.5px; font-weight: 700; line-height: 1.35; max-width: 248px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18); border: 1.5px solid #fcd34d;
      position: relative; cursor: pointer;
    }
    .cm-sa-bubble::before {
      content: ''; position: absolute; left: -7px; top: 50%; transform: translateY(-50%);
      border-width: 7px 7px 7px 0; border-style: solid; border-color: transparent #fffbeb transparent transparent;
    }
    .cm-sa-bclose {
      position: absolute; top: 4px; right: 7px; background: none; border: none;
      color: #94a3b8; font-size: 15px; cursor: pointer; line-height: 1;
    }

    /* গ্যাজেট গার্ডেন স্টাইলের শপ অ্যাসিস্ট্যান্ট কার্ড (বাম পাশে) */
    .cm-sa-card {
      display: none; position: fixed; bottom: 16px; left: 16px; z-index: 9998;
      width: 336px; max-width: calc(100vw - 24px);
      background: #fef9c3; border-radius: 18px; overflow: hidden;
      border: 1.5px solid #f59e0b; box-shadow: 0 24px 55px rgba(15, 23, 42, 0.35);
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-sa-card.active { display: block; animation: cmSaUp 0.22s ease; }
    @keyframes cmSaUp { from { opacity: 0; transform: translateY(14px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

    .cm-sa-top {
      background: #fef3c7; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; gap: 8px;
      border-bottom: 1px solid #fde68a;
    }
    .cm-sa-top-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .cm-sa-mini-pic { width: 38px; height: 38px; border-radius: 9px; overflow: hidden; border: 1.5px solid #f97316; flex-shrink: 0; }
    .cm-sa-title { font-size: 13.5px; font-weight: 800; color: #0f172a; line-height: 1.15; }
    .cm-sa-sub { font-size: 11px; font-weight: 600; color: #b45309; }
    .cm-sa-top-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .cm-sa-timer { background: #0f172a; color: #fff; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px; font-variant-numeric: tabular-nums; }
    .cm-sa-x { background: none; border: none; color: #475569; font-size: 19px; cursor: pointer; line-height: 1; padding: 2px; }

    .cm-sa-stage { width: 100%; height: 205px; overflow: hidden; background: #fff8eb; }
    .cm-sa-speaking .cm-sa-mouth { transform-origin: 160px 127px; animation: cmSaTalk 0.22s ease-in-out infinite alternate; }
    @keyframes cmSaTalk { 0% { transform: scaleY(0.7); } 100% { transform: scaleY(1.7); } }

    .cm-sa-body { padding: 12px; background: #fefce8; }
    .cm-sa-caption {
      background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 11px 13px;
      font-size: 13px; font-weight: 500; color: #0f172a; line-height: 1.48;
      min-height: 64px; max-height: 105px; overflow-y: auto; margin-bottom: 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .cm-sa-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .cm-sa-btn-talk {
      background: #fff; color: #0f172a; border: 1.5px solid #cbd5e1; border-radius: 10px;
      padding: 9px 10px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px;
    }
    .cm-sa-btn-talk.listening { background: #fef2f2; color: #dc2626; border-color: #f87171; animation: cmSaPulse 1.1s infinite; }
    .cm-sa-btn-talk.thinking { background: #eef2ff; color: #4338ca; border-color: #a5b4fc; }
    @keyframes cmSaPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.3); } 50% { box-shadow: 0 0 0 7px rgba(239,68,68,0); } }
    .cm-sa-btn-end {
      background: #b91c1c; color: #fff; border: none; border-radius: 10px;
      padding: 9px 10px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px;
    }
    .cm-sa-foot-note {
      display: flex; justify-content: space-between; align-items: center; margin-top: 8px;
      font-size: 10.5px; color: #64748b;
    }
    .cm-sa-type-link { background: none; border: none; color: #0284c7; font-size: 10.5px; font-weight: 700; cursor: pointer; text-decoration: underline; }
    .cm-sa-type-row { display: none; gap: 6px; margin-top: 8px; }
    .cm-sa-type-row.show { display: flex; }
    .cm-sa-type-row input { flex: 1; padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 12px; background: #fff; outline: none; }
    .cm-sa-type-row button { background: #0ea646; color: #fff; border: none; padding: 0 12px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 12px; }

    /* মেইন পেজে প্রোডাক্ট রেজাল্ট ব্যানার */
    .cm-ai-main-banner {
      display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
      background: #fffbeb; border: 1.5px solid #f59e0b; border-radius: 12px; padding: 10px 14px;
      margin-bottom: 14px; font-size: 13px; color: #0f172a;
    }
    .cm-ai-clear-btn {
      background: #0f172a; color: #fff; border: none; padding: 6px 14px;
      border-radius: 50px; font-size: 12px; font-weight: 700; cursor: pointer;
    }

    /* মিনি বার (মোবাইলে ডিটেইলস খোলার সময়) */
    .cm-sa-minibar {
      display: none; position: fixed; bottom: 76px; left: 10px; z-index: 9999;
      background: #0f172a; color: #fff; padding: 7px 12px; border-radius: 50px;
      align-items: center; gap: 8px; border: 2px solid #f97316; box-shadow: 0 10px 25px rgba(0,0,0,0.3);
    }
    .cm-sa-minibar.active { display: flex; }

    @media (max-width: 768px) {
      .cm-sa-launcher { bottom: 78px; left: 12px; gap: 8px; }
      .cm-sa-ava-btn { width: 66px; height: 66px; }
      .cm-sa-bubble { max-width: calc(100vw - 108px); font-size: 11.5px; }
      .cm-sa-card { left: 10px; bottom: 72px; width: calc(100vw - 20px); max-width: 340px; }
      .cm-sa-stage { height: 175px; }
    }
  `;

  const SYNONYMS = [
    [["ঘড়ি","ঘড়ি","ghori","gori","watch","time","টাইম","ওয়াচ","ওয়াচ"], ["watch","casio","rado","rolex","smart watch","clock"]],
    [["আল্ট্রা","ultra"], ["ultra"]],
    [["হুডি","জ্যাকেট","সোয়েটার","সুয়েটার","শীত","hoodie","jacket","winter","sweater"], ["hoodie","jacket","winter","sweater","fleece","sweatshirt"]],
    [["প্যান্ট","গ্যাবাডিন","জিন্স","ট্রাউজার","pant","pants","jeans","trouser"], ["pant","gabardine","jeans","trouser","jogger"]],
    [["শার্ট","টিশার্ট","টি-শার্ট","পোলো","কাতুয়া","ফতুয়া","পাঞ্জাবি","shirt","polo","panjabi","tshirt"], ["shirt","polo","katua","panjabi","punjabi","t-shirt"]],
    [["ছেলে","ছেলেদের","পুরুষ","মেনস","men","mens","boy","gents"], ["men","mens","man","boy","gents"]],
    [["মেয়ে","মেয়ে","মেয়েদের","নারী","মহিলা","লেডিস","কটি","কামিজ","কুর্তি","থ্রি","টু-পিস","শাড়ি","হিজাব","women","girls","ladies"], ["women","womens","girls","ladies","koti","kurti","saree","hijab","কটি","টু-পিস","এমব্রয়ডারি","abaya"]],
    [["বাচ্চা","বাচ্চাদের","শিশু","বেবি","কিডস","baby","kids","child"], ["baby","kids","child","panda","বাচ্চা"]],
    [["হেডফোন","ইয়ারবাড","এয়ারপড","ব্লুটুথ","স্পিকার","মাইক্রোফোন","headphone","bluetooth","earbuds","tws","speaker","audio"], ["headphone","earbuds","bluetooth","tws","neckband","airpods","speaker","audio","microphone","wireless"]],
    [["চার্জার","কেবল","তার","পাওয়ার","ব্যাটারি","charger","cable","battery","power"], ["charger","cable","type-c","power bank","battery","separator","adapter"]],
    [["ফ্যান","পাখা","লাইট","ল্যাম্প","বাল্ব","fan","light","lamp"], ["fan","light","lamp","bulb","led","night light"]],
    [["ট্রিমার","শেভার","রেজার","দাড়ি","নাক","trimmer","shaver","razor"], ["trimmer","shaver","razor","nose"]],
    [["পানি","ফিল্টার","বোতল","কাপ","মগ","ডিসপেনসার","water","bottle","cup","filter"], ["water","bottle","cup","purifier","dispenser","flask","mug"]],
    [["আংটি","নাকফুল","চেইন","লকেট","গহনা","ব্রেসলেট","কানের","চুড়ি","ring","nose","bracelet","necklace","chain","pendant"], ["ring","nose pin","chain","pendant","necklace","bracelet","earring"]],
    [["জুতা","স্নিকার","স্যান্ডেল","shoe","shoes","sneaker","sandal"], ["shoe","sneaker","sandal","boot","loafer"]],
    [["ব্যাগ","ব্যাকপ্যাক","মানিব্যাগ","ওয়ালেট","বেল্ট","bag","wallet","belt"], ["bag","backpack","wallet","belt","purse"]]
  ];

  const BN_DIGITS = { "০":"0","১":"1","২":"2","৩":"3","৪":"4","৫":"5","৬":"6","৭":"7","৮":"8","৯":"9" };
  const toEnDigits = s => String(s || "").replace(/[০-৯]/g, d => BN_DIGITS[d]);
  const escSafe = s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
  const escRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const chitraAudio = new Audio();
  chitraAudio.preload = "auto";

  let isCallActive = false;
  let isSpeaking = false;
  let isRecording = false;
  let isThinking = false;
  let callSec = 0;
  let callTimerId = null;
  let speakWatchdog = null;

  let micStream = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let audioCtx = null;
  let vadInterval = null;
  let speechRecFallback = null;

  let chatHistory = [];
  let lastShownProducts = [];
  let lastActiveProductId = "";
  let aiMainFilter = null;

  /* ==================== মেইন পেজে ফিল্টার ও স্ক্রল ==================== */
  function hookMainStoreRenderer() {
    if (window.__CM_AI_RENDER_HOOKED__ || typeof window.renderProducts !== "function") return;
    window.__CM_AI_RENDER_HOOKED__ = true;

    const origRender = window.renderProducts;
    window.renderProducts = function() {
      if (aiMainFilter && Array.isArray(aiMainFilter.ids) && aiMainFilter.ids.length > 0 && typeof storeData !== "undefined") {
        const allBackup = storeData.products;
        const map = new Map(allBackup.map(p => [p.id, p]));
        const filtered = aiMainFilter.ids.map(id => map.get(id)).filter(Boolean);
        storeData.products = filtered;
        try { origRender(); } finally { storeData.products = allBackup; }
        renderAiMainBanner(aiMainFilter.label, filtered.length);
        return;
      }
      removeAiMainBanner();
      return origRender();
    };

    ["filterByCategory", "resetFilter", "handleSearchInput"].forEach(fn => {
      const orig = window[fn];
      if (typeof orig === "function") {
        window[fn] = function() {
          aiMainFilter = null;
          removeAiMainBanner();
          return orig.apply(this, arguments);
        };
      }
    });
  }

  function renderAiMainBanner(label, count) {
    const titleEl = document.getElementById("productSectionTitle");
    if (titleEl) titleEl.textContent = `✨ চিত্রা দেখিয়েছে: "${label}" (${count}টি)`;
    const sec = document.getElementById("products-section"), grid = document.getElementById("productContainer");
    if (!sec || !grid) return;
    let b = document.getElementById("cmAiMainBanner");
    if (!b) { b = document.createElement("div"); b.id = "cmAiMainBanner"; b.className = "cm-ai-main-banner"; sec.insertBefore(b, grid); }
    b.innerHTML = `<div><b>🛍️ চিত্রা AI রেজাল্ট:</b> "${escSafe(label)}" — <b>${count}টি</b> পণ্য মেইন পেজে দেখানো হচ্ছে</div><button type="button" class="cm-ai-clear-btn" onclick="resetFilter()">✕ সব প্রোডাক্ট দেখুন</button>`;
  }

  function removeAiMainBanner() {
    const b = document.getElementById("cmAiMainBanner");
    if (b) b.remove();
  }

  function showResultsOnMainPage(ids, label, sortMode = "") {
    if (!ids || !ids.length) return;
    hookMainStoreRenderer();
    aiMainFilter = { ids, label };
    const sortEl = document.getElementById("sortSelect");
    if (sortEl && (sortMode === "low" || sortMode === "high" || sortMode === "newest")) sortEl.value = sortMode;
    window.renderProducts();
    document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ==================== UI তৈরি ==================== */
  function injectUI() {
    hookMainStoreRenderer();
    if (!document.getElementById("cmShopAssistCss")) {
      const st = document.createElement("style");
      st.id = "cmShopAssistCss"; st.textContent = CSS;
      document.head.appendChild(st);
    }

    if (!document.getElementById("cmShopLauncher")) {
      const w = document.createElement("div");
      w.id = "cmShopLauncher"; w.className = "cm-sa-launcher";
      w.innerHTML = `
        <div class="cm-sa-ava-btn" id="cmSaLaunchBtn" title="চিত্রাকে কল করুন">
          <div class="cm-sa-ava-inner">${MINI_AVA_SVG}</div>
          <span class="cm-sa-online"></span>
        </div>
        <div class="cm-sa-bubble" id="cmSaBubble">
          <button type="button" class="cm-sa-bclose" id="cmSaBubbleClose">&times;</button>
          <div style="color:#ea580c;font-size:10.5px;font-weight:800"><i class="fa-solid fa-phone-volume"></i> Shop Assistant</div>
          <div>আমাকে কল করুন, আমি আপনাকে সাহায্য করতে পারি!</div>
        </div>`;
      document.body.appendChild(w);
    }

    if (!document.getElementById("cmShopAssistCard")) {
      const c = document.createElement("div");
      c.id = "cmShopAssistCard"; c.className = "cm-sa-card";
      c.innerHTML = `
        <div class="cm-sa-top">
          <div class="cm-sa-top-left">
            <div class="cm-sa-mini-pic">${MINI_AVA_SVG}</div>
            <div><div class="cm-sa-title">Shop assistant</div><div class="cm-sa-sub" id="cmSaStatusSub">Connecting...</div></div>
          </div>
          <div class="cm-sa-top-right">
            <span class="cm-sa-timer" id="cmSaTimer">0:00</span>
            <button type="button" class="cm-sa-x" id="cmSaCloseX" title="ছোট করুন">&times;</button>
          </div>
        </div>
        <div class="cm-sa-stage" id="cmSaStage">${SHOP_SCENE_SVG}</div>
        <div class="cm-sa-body">
          <div class="cm-sa-caption" id="cmSaCaption">${SALAM_GREETING}</div>
          <div class="cm-sa-btns">
            <button type="button" class="cm-sa-btn-talk" id="cmBtnTalkToggle"><i class="fa-solid fa-stop"></i> Stop talking</button>
            <button type="button" class="cm-sa-btn-end" id="cmBtnEndCall"><i class="fa-solid fa-phone-slash"></i> End call</button>
          </div>
          <div class="cm-sa-foot-note">
            <span>আপনার কণ্ঠ কোথাও সেভ করা হয় না।</span>
            <button type="button" class="cm-sa-type-link" id="cmToggleTypeBtn">লিখে বলুন</button>
          </div>
          <form class="cm-sa-type-row" id="cmSaTypeForm">
            <input type="text" id="cmSaTypeInp" placeholder="পণ্যের নাম লিখুন...">
            <button type="submit">পাঠান</button>
          </form>
        </div>`;
      document.body.appendChild(c);
    }

    if (!document.getElementById("cmSaMiniBar")) {
      const mb = document.createElement("div");
      mb.id = "cmSaMiniBar"; mb.className = "cm-sa-minibar";
      mb.innerHTML = `<div style="width:28px;height:28px;border-radius:50%;overflow:hidden">${MINI_AVA_SVG}</div><span style="font-size:11.5px;font-weight:700;cursor:pointer" id="cmSaMiniOpen">📞 চিত্রা কল চলছে</span><button type="button" onclick="window.__cmEndShopCall()" style="background:#ef4444;color:#fff;border:none;border-radius:50px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer">End</button>`;
      document.body.appendChild(mb);
    }

    document.getElementById("cmSaLaunchBtn").onclick = startShopCall;
    document.getElementById("cmSaBubble").onclick = (e) => { if (e.target.id !== "cmSaBubbleClose") startShopCall(); };
    document.getElementById("cmSaBubbleClose").onclick = (e) => { e.stopPropagation(); document.getElementById("cmSaBubble").style.display = "none"; };
    document.getElementById("cmSaCloseX").onclick = minimizeShopCard;
    document.getElementById("cmSaMiniOpen").onclick = expandShopCard;
    document.getElementById("cmBtnEndCall").onclick = endShopCall;
    window.__cmEndShopCall = endShopCall;

    document.getElementById("cmToggleTypeBtn").onclick = () => {
      document.getElementById("cmSaTypeForm").classList.toggle("show");
      document.getElementById("cmSaTypeInp").focus();
    };
    document.getElementById("cmSaTypeForm").onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById("cmSaTypeInp"), v = (inp.value || "").trim();
      if (!v || isThinking) return;
      inp.value = "";
      stopAllMic();
      processCustomerQuery(v);
    };

    document.getElementById("cmBtnTalkToggle").onclick = () => {
      if (isSpeaking) {
        stopAudioPlayback();
        startSmartRecordingTurn();
      } else if (isRecording) {
        finishRecordingAndSend(); // সাথে সাথে কথা পাঠানো
      } else if (!isThinking) {
        startSmartRecordingTurn();
      }
    };
  }

  function startShopCall() {
    isCallActive = true;
    callSec = 0;
    clearInterval(callTimerId);
    document.getElementById("cmSaTimer").textContent = "0:00";
    callTimerId = setInterval(() => {
      callSec++;
      const m = Math.floor(callSec / 60), s = String(callSec % 60).padStart(2, "0");
      const tEl = document.getElementById("cmSaTimer");
      if (tEl) tEl.textContent = `${m}:${s}`;
    }, 1000);

    document.getElementById("cmShopLauncher").style.display = "none";
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopAssistCard").classList.add("active");
    setCaption(SALAM_GREETING);
    speakCuteVoice(SALAM_GREETING);
  }

  function minimizeShopCard() {
    document.getElementById("cmShopAssistCard").classList.remove("active");
    if (isCallActive) document.getElementById("cmSaMiniBar").classList.add("active");
    else document.getElementById("cmShopLauncher").style.display = "flex";
  }

  function expandShopCard() {
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopAssistCard").classList.add("active");
  }

  function endShopCall() {
    isCallActive = false;
    clearInterval(callTimerId);
    stopAudioPlayback();
    stopAllMic(true);
    document.getElementById("cmShopAssistCard").classList.remove("active");
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopLauncher").style.display = "flex";
  }

  function setCaption(txt) {
    const el = document.getElementById("cmSaCaption");
    if (el) el.textContent = txt;
  }

  function setUiState(state) {
    const sub = document.getElementById("cmSaStatusSub");
    const btn = document.getElementById("cmBtnTalkToggle");
    const stage = document.getElementById("cmSaStage");
    if (stage) stage.classList.toggle("cm-sa-speaking", state === "speaking");
    if (!sub || !btn) return;

    if (state === "speaking") {
      sub.textContent = "Speaking...";
      btn.className = "cm-sa-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop talking';
    } else if (state === "listening") {
      sub.textContent = "Listening... বলুন!";
      btn.className = "cm-sa-btn-talk listening";
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> বলা শেষ (পাঠান)';
    } else if (state === "thinking") {
      sub.textContent = "Searching...";
      btn.className = "cm-sa-btn-talk thinking";
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> খুঁজছি...';
    } else {
      sub.textContent = "Ready";
      btn.className = "cm-sa-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-microphone"></i> কথা বলুন';
    }
  }

  function stopAudioPlayback() {
    isSpeaking = false;
    clearTimeout(speakWatchdog);
    try { chitraAudio.pause(); chitraAudio.currentTime = 0; } catch (e) {}
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function speakCuteVoice(text) {
    stopAllMic(false);
    stopAudioPlayback();
    const clean = String(text || "").replace(/<[^>]*>/g, " ").replace(/[*_#`~]/g, "").replace(/\s+/g, " ").trim();
    if (!clean || !isCallActive) { if (isCallActive) startSmartRecordingTurn(); return; }

    isSpeaking = true;
    setUiState("speaking");

    const done = () => {
      if (!isSpeaking) return;
      isSpeaking = false;
      clearTimeout(speakWatchdog);
      if (isCallActive && !isThinking) startSmartRecordingTurn();
    };

    chitraAudio.onended = done;
    chitraAudio.onerror = done;
    chitraAudio.src = `/api/chatbot?tts=${encodeURIComponent(clean)}`;
    const p = chitraAudio.play();
    if (p && p.catch) p.catch(done);
    speakWatchdog = setTimeout(done, Math.min(16000, Math.max(4000, clean.length * 135)));
  }

  /* ==================== সরাসরি Gemini Audio রেকর্ডিং + স্মার্ট বিরতি ডিটেকশন ==================== */
  function stopAllMic(closeTracks = false) {
    isRecording = false;
    clearInterval(vadInterval);
    vadInterval = null;
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try { mediaRecorder.onstop = null; mediaRecorder.stop(); } catch (e) {}
    }
    mediaRecorder = null;
    if (speechRecFallback) {
      try { speechRecFallback.onend = null; speechRecFallback.onerror = null; speechRecFallback.stop(); } catch (e) {}
      speechRecFallback = null;
    }
    if (closeTracks) {
      if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
      if (audioCtx) { try { audioCtx.close(); } catch (e) {} audioCtx = null; }
    }
  }

  async function startSmartRecordingTurn() {
    if (!isCallActive || isSpeaking || isThinking || isRecording) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      startBrowserSpeechFallback();
      return;
    }

    try {
      if (!micStream || !micStream.active) {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      }
      if (!isCallActive || isSpeaking) return;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus"
        : (MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : (MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : ""));

      audioChunks = [];
      mediaRecorder = mimeType ? new MediaRecorder(micStream, { mimeType }) : new MediaRecorder(micStream);
      isRecording = true;
      setUiState("listening");

      mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) audioChunks.push(ev.data); };
      mediaRecorder.onstop = async () => {
        clearInterval(vadInterval);
        vadInterval = null;
        isRecording = false;
        const blob = new Blob(audioChunks, { type: mediaRecorder?.mimeType || "audio/webm" });
        audioChunks = [];
        if (!isCallActive) return;
        if (blob.size < 1400) {
          setCaption("শুনতে পাইনি! আবার বলুন বা 'কথা বলুন' চাপুন।");
          setUiState("idle");
          return;
        }
        await sendAudioToGemini(blob);
      };

      mediaRecorder.start(250);

      // স্মার্ট Silence Detection: কথা শুরু করার পর ১.৭ সেকেন্ড চুপ থাকলেই অটো পাঠাবে (মাঝপথে কাটবে না!)
      if (!audioCtx || audioCtx.state === "closed") {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") await audioCtx.resume();
      const src = audioCtx.createMediaStreamSource(micStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      const dataArr = new Uint8Array(analyser.frequencyBinCount);

      let hasSpoken = false;
      let speechFrames = 0;
      let silenceStart = 0;
      const startedAt = Date.now();

      vadInterval = setInterval(() => {
        if (!isRecording || !isCallActive) { clearInterval(vadInterval); return; }
        analyser.getByteFrequencyData(dataArr);
        let sum = 0;
        for (let i = 0; i < dataArr.length; i++) sum += dataArr[i];
        const avg = sum / dataArr.length;

        if (avg > 14) {
          speechFrames++;
          if (speechFrames >= 3) hasSpoken = true;
          silenceStart = Date.now();
        } else if (hasSpoken) {
          if (Date.now() - silenceStart > 1700) {
            finishRecordingAndSend();
          }
        } else if (Date.now() - startedAt > 12000) {
          // ১২ সেকেন্ডেও কিছু না বললে মাইক রেডি অবস্থায় রাখবে
          stopAllMic(false);
          setUiState("idle");
        }
      }, 120);

    } catch (e) {
      startBrowserSpeechFallback();
    }
  }

  function finishRecordingAndSend() {
    clearInterval(vadInterval);
    vadInterval = null;
    if (mediaRecorder && mediaRecorder.state === "recording") {
      try { mediaRecorder.stop(); } catch (e) {}
    } else if (speechRecFallback) {
      try { speechRecFallback.stop(); } catch (e) {}
    }
  }

  function startBrowserSpeechFallback() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setUiState("idle");
      document.getElementById("cmSaTypeForm")?.classList.add("show");
      return;
    }
    stopAllMic(false);
    speechRecFallback = new SR();
    speechRecFallback.lang = "bn-BD";
    isRecording = true;
    setUiState("listening");
    speechRecFallback.onresult = (e) => {
      const txt = (e.results?.[0]?.[0]?.transcript || "").trim();
      stopAllMic(false);
      if (txt) processCustomerQuery(txt);
      else setUiState("idle");
    };
    speechRecFallback.onerror = () => { isRecording = false; setUiState("idle"); };
    speechRecFallback.onend = () => { isRecording = false; };
    try { speechRecFallback.start(); } catch (e) { setUiState("idle"); }
  }

  async function sendAudioToGemini(blob) {
    isThinking = true;
    setUiState("thinking");
    setCaption("আপনার কথা শুনছি ও খুঁজছি...");

    try {
      const dataUrl = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = rej;
        r.readAsDataURL(blob);
      });
      const b64 = String(dataUrl).split(",")[1] || "";
      const categories = (typeof storeData !== "undefined" ? (storeData.categories || []).map(c => c.name) : []);

      const trRes = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: b64,
          audioMime: blob.type || "audio/webm",
          categories,
          lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name })),
          currentProduct: getOpenProductContext()
        })
      });
      const trJson = await trRes.json();
      if (trJson && trJson.ok && trJson.data) {
        const d = trJson.data;
        if (d.unclear || !String(d.heard_text || "").trim()) {
          isThinking = false;
          const retryMsg = "দুঃখিত, ঠিকমতো শুনতে পাইনি! অনুগ্রহ করে আরেকবার স্পষ্ট করে বলুন।";
          setCaption(retryMsg);
          speakCuteVoice(retryMsg);
          return;
        }
        await processCustomerQuery(d.heard_text, d.search_keywords || [], Number(d.max_price) || 0);
        return;
      }
    } catch (e) {}

    isThinking = false;
    const errMsg = "দুঃখিত, বুঝতে অসুবিধা হয়েছে। আরেকবার বলুন অথবা লিখে পাঠান।";
    setCaption(errMsg);
    speakCuteVoice(errMsg);
  }

  /* ==================== নির্ভুল প্রোডাক্ট ম্যাচিং (৭২৮ ভুল প্রোডাক্ট বন্ধ!) ==================== */
  function matchWord(haystack, kw) {
    const k = String(kw || "").trim().toLowerCase();
    if (!k) return false;
    if (/^[a-z0-9-]+$/i.test(k)) {
      return new RegExp(`\\b${escRegex(k)}`, "i").test(haystack);
    }
    return haystack.includes(k);
  }

  function findAccurateProducts(rawQuery, aiKeywords = [], maxPrice = 0) {
    const prods = (typeof storeData !== "undefined" && Array.isArray(storeData.products)) ? storeData.products : [];
    if (!prods.length) return [];

    const norm = toEnDigits(rawQuery).toLowerCase();
    const stop = new Set(["আমাকে","একটা","একটি","দেখাও","দেখাবেন","দাও","দিবেন","আছে","নাকি","কত","দাম","ভালো","প্লিজ","ভাই","আপু","চিত্রা","চাই","কিনবো","অর্ডার","করবো","বিস্তারিত","ডিটেইলস","বলো","সম্পর্কে","এর","মধ্যে","নিচে","টাকা","টাকার"]);
    const rawTokens = norm.split(/[\s,।?!.]+/).filter(t => t.length >= 2 && !stop.has(t));

    if (!maxPrice) {
      const pm = norm.match(/(\d{2,6})\s*(?:টাকা|taka|tk|এর\s*মধ্যে|এর\s*নিচে|নিচে|মধ্যে)/i) || norm.match(/(?:under|below|max)\s*(\d{2,6})/i);
      if (pm) maxPrice = Number(pm[1]);
    }

    const kwSet = new Set([...(aiKeywords || []).map(k => String(k).toLowerCase().trim()).filter(Boolean)]);
    if (!kwSet.size) rawTokens.forEach(t => kwSet.add(t));
    SYNONYMS.forEach(([triggers, targets]) => {
      if (triggers.some(tr => norm.includes(tr) || kwSet.has(tr))) targets.forEach(tg => kwSet.add(tg));
    });

    const kwArr = Array.from(kwSet);
    if (!kwArr.length && !maxPrice) return [];

    const scored = [];
    for (const p of prods) {
      const pName = String(p.name || "").toLowerCase();
      const pCat = String(p.category || "").toLowerCase();
      const pSku = String(p.sku || "").toLowerCase();
      const price = Number(p.price || 0);

      if (maxPrice > 0 && price > maxPrice) continue;

      let score = 0;
      let hitCount = 0;
      if (pSku && kwArr.some(k => pSku === k)) score += 150;

      for (const kw of kwArr) {
        if (matchWord(pName, kw)) { score += 20; hitCount++; }
        else if (matchWord(pCat, kw)) { score += 12; hitCount++; }
      }

      if (score > 0 || (maxPrice > 0 && !kwArr.length && price > 0)) {
        scored.push({ p, score: score + hitCount * 15 });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 36).map(x => x.p); // সর্বোচ্চ ৩৬টি আসল প্রাসঙ্গিক পণ্য
  }

  function getOpenProductContext() {
    const detModal = document.getElementById("detailsModal");
    if (!detModal || !detModal.classList.contains("active")) return null;
    const title = detModal.querySelector(".details-title")?.textContent || "";
    const p = (storeData.products || []).find(x => x.name === title || x.id === lastActiveProductId);
    return p ? { id: p.id, name: p.name, price: p.price, category: p.category, sizes: p.sizes || "", sku: p.sku || "" } : null;
  }

  async function processCustomerQuery(query, aiKeywords = [], maxPrice = 0) {
    isThinking = true;
    setUiState("thinking");
    setCaption(`আপনি বললেন: "${query}"`);

    const matched = findAccurateProducts(query, aiKeywords, maxPrice);
    const candidates = matched.slice(0, 15).map(p => ({
      id: p.id, name: p.name, price: p.price, category: p.category, sizes: p.sizes || "", sku: p.sku || ""
    }));
    const categories = (storeData.categories || []).map(c => c.name);
    const currentProduct = getOpenProductContext();
    const s = typeof getSettings === "function" ? getSettings() : {};

    let aiDecision = null;
    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query, history: chatHistory.slice(-6), candidates, categories,
          lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name, price: p.price, sizes: p.sizes || "" })),
          currentProduct, settings: { dhakaCharge: s.dhakaCharge || 70, outsideCharge: s.outsideCharge || 130 }
        })
      });
      const json = await res.json();
      if (json && json.ok && json.result) aiDecision = json.result;
    } catch (e) {}

    if (!aiDecision) {
      aiDecision = {
        reply_bn: matched.length ? `আপনার জন্য ${matched.length}টি পণ্য মেইন পেজে সাজিয়ে দিয়েছি।` : "দুঃখিত, এই নামে কোনো পণ্য খুঁজে পাইনি। অন্য কোনো পণ্যের নাম বলুন।",
        action: matched.length ? "SHOW_PRODUCTS" : "NONE",
        main_ids: matched.map(p => p.id),
        search_label: query.slice(0, 22)
      };
    }

    isThinking = false;
    await executeAction(query, aiDecision, matched);
  }

  async function executeAction(userQuery, dec, matched) {
    let reply = String(dec.reply_bn || "দেখুন, আপনার সামনে দিয়েছি।");
    const action = String(dec.action || "NONE").toUpperCase();

    if (action === "SHOW_PRODUCTS") {
      const ids = (Array.isArray(dec.main_ids) && dec.main_ids.length) ? dec.main_ids : matched.map(p => p.id);
      const validIds = [...new Set(ids)].filter(id => (storeData.products || []).some(p => p.id === id));
      if (validIds.length > 0) {
        lastShownProducts = validIds.slice(0, 10).map(id => storeData.products.find(p => p.id === id)).filter(Boolean);
        showResultsOnMainPage(validIds, dec.search_label || userQuery.slice(0, 22), dec.sort || "");
      }
    }

    if (action === "TRACK_ORDER") {
      const info = await fetchLiveOrderVoice(dec.order_id || "");
      if (info) {
        reply = info.spoken;
        if (info.oid && typeof viewOrderTracking === "function") {
          if (window.innerWidth <= 768) minimizeShopCard();
          viewOrderTracking(info.oid);
        }
      } else if (typeof openTrackSearchModal === "function") {
        if (window.innerWidth <= 768) minimizeShopCard();
        openTrackSearchModal();
      }
    }

    const findP = id => (storeData.products || []).find(p => p.id === id) || null;
    const tp = findP(dec.target_product_id);

    if (action === "OPEN_DETAILS" && tp) {
      lastActiveProductId = tp.id;
      if (window.innerWidth <= 768) minimizeShopCard();
      openDetailsModal(tp.id);
    } else if (action === "OPEN_ORDER" && tp) {
      lastActiveProductId = tp.id;
      if (window.innerWidth <= 768) minimizeShopCard();
      openOrderModal(tp.id, dec.size || null);
      autoFillGeo(dec.district, dec.thana);
    } else if (action === "ADD_TO_CART" && tp) {
      lastActiveProductId = tp.id;
      addToCart(tp.id, dec.size || "");
    } else if (action === "FILTER_CATEGORY" && dec.category) {
      const vc = (storeData.categories || []).find(c => c.name.toLowerCase() === String(dec.category).toLowerCase());
      if (vc) {
        filterByCategory(vc.name);
        lastShownProducts = (storeData.products || []).filter(p => p.category === vc.name).slice(0, 10);
      }
    } else if (action === "RESET_STORE") {
      resetFilter();
    } else if (action === "OPEN_CART") {
      if (window.innerWidth <= 768) minimizeShopCard();
      openDrawer("cartDrawer");
    } else if (action === "OPEN_WISHLIST") {
      if (window.innerWidth <= 768) minimizeShopCard();
      openDrawer("wishlistDrawer");
    } else if (action === "OPEN_WHATSAPP") {
      const wa = document.getElementById("floatWaBtn")?.href;
      if (wa) window.open(wa, "_blank", "noopener");
    }

    chatHistory.push({ role: "user", text: userQuery });
    chatHistory.push({ role: "assistant", text: reply });
    if (chatHistory.length > 10) chatHistory = chatHistory.slice(-8);

    setCaption(reply);
    speakCuteVoice(reply);
  }

  function autoFillGeo(distRaw, thanaRaw) {
    if (!distRaw || typeof matchDistrictKey !== "function") return;
    setTimeout(() => {
      const dk = matchDistrictKey(distRaw), el = document.getElementById("directDist");
      if (dk && el) {
        el.value = dk;
        if (typeof onGeoDistChange === "function") onGeoDistChange("direct");
        if (thanaRaw) {
          const te = document.getElementById("directThana");
          const m = te ? [...te.options].find(o => o.value.toLowerCase().includes(String(thanaRaw).toLowerCase())) : null;
          if (m && te) { te.value = m.value; if (typeof onGeoThanaChange === "function") onGeoThanaChange("direct"); }
        }
      }
    }, 150);
  }

  async function fetchLiveOrderVoice(oid) {
    if (typeof FB_URL === "undefined") return null;
    try {
      if (oid) {
        const o = await (await fetch(`${FB_URL}/orders/${encodeURIComponent(oid)}.json?t=${Date.now()}`)).json();
        if (o) return { oid: o.orderId || oid, spoken: `আপনার অর্ডার ${o.orderId || oid} এখন ${o.status || "Pending"} অবস্থায় আছে। বর্তমান লোকেশন: ${o.currentLocation || "প্রসেসিং চলছে"}।` };
      } else if (typeof currentUser !== "undefined" && currentUser && currentUser.phone) {
        const all = (await (await fetch(`${FB_URL}/orders.json?t=${Date.now()}`)).json()) || {};
        const myL = Object.values(all).filter(x => x && x.customerPhone === currentUser.phone);
        const latest = myL[myL.length - 1];
        if (latest) return { oid: latest.orderId, spoken: `আপনার সর্বশেষ অর্ডার ${latest.orderId} এখন ${latest.status || "Pending"} অবস্থায় আছে। অবস্থান: ${latest.currentLocation || "প্রসেসিং চলছে"}।` };
        return { oid: "", spoken: "আপনার নম্বরে এখনো কোনো অর্ডার পাওয়া যায়নি।" };
      }
    } catch (e) {}
    return null;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectUI);
  else injectUI();
})();
