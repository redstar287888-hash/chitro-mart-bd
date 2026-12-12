(function initChitroAnimeVoiceAgentV2() {
  if (window.__CM_ANIME_BOT_V2__) return;
  window.__CM_ANIME_BOT_V2__ = true;

  document.querySelectorAll('#cmAiFloatWidget, #cmAiChatModal, #cmAnimeWidget, #cmAnimeModal, #cmMiniCallBar').forEach(el => el.remove());

  const SALAM_GREETING = "আসসালামু আলাইকুম! আমি চিত্রা বলছি, চিত্রো মার্ট বিডি থেকে। বলুন, আপনাকে কীভাবে সাহায্য করতে পারি?";

  const CUTE_ANIME_GIRL_SVG = `
  <svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-label="Chitra Anime Assistant">
    <defs>
      <linearGradient id="cmAniBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fdf2f8"/>
        <stop offset="55%" stop-color="#fbcfe8"/>
        <stop offset="100%" stop-color="#ddd6fe"/>
      </linearGradient>
      <linearGradient id="cmAniHair" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#4338ca"/>
        <stop offset="100%" stop-color="#1e1b4b"/>
      </linearGradient>
      <linearGradient id="cmAniEye" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3b82f6"/>
        <stop offset="100%" stop-color="#ec4899"/>
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="60" fill="url(#cmAniBg)"/>
    <path d="M22 65 C18 32, 40 16, 60 16 C80 16, 102 32, 98 65 C102 92, 92 108, 82 112 C72 104, 48 104, 38 112 C28 108, 18 92, 22 65 Z" fill="url(#cmAniHair)"/>
    <path d="M32 118 C36 96, 48 92, 60 92 C72 92, 84 96, 88 118 Z" fill="#ec4899"/>
    <path d="M47 93 L60 106 L73 93 Z" fill="#ffffff"/>
    <circle cx="60" cy="107" r="4" fill="#f59e0b"/>
    <rect x="53" y="80" width="14" height="16" rx="6" fill="#fed7aa"/>
    <path d="M34 56 C34 36, 86 36, 86 56 C86 78, 72 88, 60 88 C48 88, 34 78, 34 56 Z" fill="#ffedd5"/>
    <circle cx="33" cy="60" r="5" fill="#fed7aa"/>
    <circle cx="87" cy="60" r="5" fill="#fed7aa"/>
    <path d="M29 58 C29 30, 91 30, 91 58" fill="none" stroke="#ec4899" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="25" y="52" width="8" height="15" rx="4" fill="#db2777"/>
    <rect x="87" y="52" width="8" height="15" rx="4" fill="#db2777"/>
    <path d="M89 65 C88 76, 78 78, 67 77" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
    <circle cx="66" cy="77" r="2.6" fill="#ec4899"/>
    <ellipse cx="47" cy="58" rx="6.8" ry="8.5" fill="#ffffff"/>
    <ellipse cx="47.5" cy="58.5" rx="5.2" ry="7" fill="url(#cmAniEye)"/>
    <circle cx="47.5" cy="59" r="2.6" fill="#0f172a"/>
    <circle cx="45.2" cy="55.5" r="2.1" fill="#ffffff"/>
    <circle cx="49.8" cy="61.5" r="1" fill="#ffffff"/>
    <path d="M39 53 Q47 47 55 53" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="73" cy="58" rx="6.8" ry="8.5" fill="#ffffff"/>
    <ellipse cx="72.5" cy="58.5" rx="5.2" ry="7" fill="url(#cmAniEye)"/>
    <circle cx="72.5" cy="59" r="2.6" fill="#0f172a"/>
    <circle cx="70.2" cy="55.5" r="2.1" fill="#ffffff"/>
    <circle cx="74.8" cy="61.5" r="1" fill="#ffffff"/>
    <path d="M65 53 Q73 47 81 53" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="40" cy="67" rx="5" ry="2.6" fill="#fb7185" opacity="0.5"/>
    <ellipse cx="80" cy="67" rx="5" ry="2.6" fill="#fb7185" opacity="0.5"/>
    <circle cx="60" cy="65" r="1.1" fill="#ea580c" opacity="0.45"/>
    <path class="cm-anime-mouth" d="M55 72 Q60 77 65 72" fill="#f43f5e" stroke="#be123c" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M30 53 C30 25, 90 25, 90 53 C84 40, 76 37, 71 48 C67 36, 61 36, 59 47 C54 35, 46 37, 43 49 C38 38, 33 43, 30 53 Z" fill="url(#cmAniHair)"/>
    <path d="M40 34 Q60 27 80 34" fill="none" stroke="#818cf8" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
  </svg>`;

  const CSS = `
    .cm-anime-widget {
      position: fixed; bottom: 24px; left: 18px; z-index: 9992;
      display: flex; align-items: center; gap: 11px;
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-anime-avatar-wrap {
      position: relative; width: 78px; height: 78px; border-radius: 50%; padding: 3px;
      background: linear-gradient(135deg, #ec4899, #6366f1, #10b981);
      box-shadow: 0 12px 30px rgba(99, 102, 241, 0.45);
      cursor: pointer; flex-shrink: 0; animation: cmAnimeBounce 3.2s ease-in-out infinite;
    }
    .cm-anime-avatar-wrap:hover { transform: scale(1.06); }
    @keyframes cmAnimeBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    .cm-anime-avatar-inner { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; background: #fff; border: 2px solid #fff; }
    .cm-anime-online {
      position: absolute; top: 3px; right: 3px; width: 15px; height: 15px;
      background: #10b981; border: 2.5px solid #fff; border-radius: 50%;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.28);
    }
    .cm-anime-bubble {
      background: #ffffff; color: #0f172a; padding: 10px 30px 10px 15px; border-radius: 18px;
      font-size: 12.5px; font-weight: 700; line-height: 1.35; max-width: 248px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.2); border: 1.5px solid #f9a8d4;
      position: relative; cursor: pointer; animation: cmBubblePop 0.35s ease;
    }
    @keyframes cmBubblePop { from { opacity: 0; transform: translateX(-8px) scale(0.95); } to { opacity: 1; transform: translateX(0) scale(1); } }
    .cm-anime-bubble::before {
      content: ''; position: absolute; left: -7px; top: 50%; transform: translateY(-50%);
      border-width: 7px 7px 7px 0; border-style: solid; border-color: transparent #ffffff transparent transparent;
    }
    .cm-anime-bubble-close {
      position: absolute; top: 4px; right: 7px; background: none; border: none;
      color: #94a3b8; font-size: 15px; cursor: pointer; line-height: 1; padding: 2px;
    }
    .cm-anime-call-tag { display: inline-flex; align-items: center; gap: 5px; color: #059669; font-size: 11px; font-weight: 800; margin-bottom: 2px; }

    /* কথা বলার সময় লিপ-সিঙ্ক অ্যানিমেশন */
    .cm-speaking .cm-anime-mouth {
      transform-origin: 60px 73px;
      animation: cmLipTalk 0.26s ease-in-out infinite alternate;
    }
    @keyframes cmLipTalk {
      0% { transform: scaleY(0.7); }
      100% { transform: scaleY(1.65); }
    }
    .cm-speaking-ring {
      box-shadow: 0 0 0 4px rgba(236, 72, 153, 0.45) !important;
    }

    /* পরিপাটি চ্যাট মডাল (হেডার ও উচ্চতা ফিক্সড) */
    .cm-anime-modal {
      display: none; position: fixed; bottom: 16px; left: 16px;
      width: 390px; max-width: calc(100vw - 24px);
      height: min(470px, calc(100vh - 34px)); max-height: calc(100vh - 34px);
      background: #fff; border-radius: 20px; overflow: hidden;
      box-shadow: 0 28px 65px rgba(7, 19, 31, 0.38); border: 1px solid #e2e8f0;
      z-index: 9998; flex-direction: column;
    }
    .cm-anime-modal.active { display: flex; animation: cmModalUp 0.22s ease; }
    @keyframes cmModalUp { from { opacity: 0; transform: translateY(14px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

    .cm-anime-head {
      background: linear-gradient(135deg, #07131f, #312e81 60%, #831843);
      color: #fff; padding: 10px 13px; display: flex; justify-content: space-between; align-items: center; gap: 8px;
    }
    .cm-anime-head-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .cm-anime-head-ava { width: 38px; height: 38px; border-radius: 50%; overflow: hidden; border: 2px solid #f472b6; flex-shrink: 0; }
    .cm-anime-head-btns { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
    .cm-anime-min-btn, .cm-anime-end-btn, .cm-anime-mute-btn {
      border: none; border-radius: 50px; padding: 5px 10px; font-size: 11px; font-weight: 700;
      cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px;
    }
    .cm-anime-mute-btn { background: rgba(255,255,255,0.16); color: #fff; padding: 5px 8px; }
    .cm-anime-mute-btn.muted { background: #f59e0b; color: #0f172a; }
    .cm-anime-min-btn { background: rgba(255,255,255,0.18); color: #fff; }
    .cm-anime-end-btn { background: #ef4444; color: #fff; }

    .cm-anime-feed {
      flex: 1; background: #f8fafc; padding: 11px; overflow-y: auto;
      display: flex; flex-direction: column; gap: 8px; font-size: 12.8px;
    }
    .cm-ab-msg { max-width: 88%; padding: 9px 12px; border-radius: 14px; line-height: 1.48; word-break: break-word; }
    .cm-ab-msg.bot { background: #fff; border: 1px solid #e2e8f0; align-self: flex-start; color: #0f172a; border-bottom-left-radius: 4px; }
    .cm-ab-msg.user { background: linear-gradient(135deg, #4f46e5, #6366f1); color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }

    .cm-ab-card {
      background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 11px; padding: 7px; margin-top: 6px;
      display: flex; gap: 9px; align-items: center;
    }
    .cm-ab-card img { width: 48px; height: 48px; object-fit: cover; border-radius: 8px; border: 1px solid #e2e8f0; flex-shrink: 0; cursor: pointer; }
    .cm-ab-card-info { flex: 1; min-width: 0; }
    .cm-ab-card-info h5 { font-size: 11.8px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
    .cm-ab-card-price { font-size: 12px; color: #0ea646; font-weight: 800; }
    .cm-ab-card-btns { display: flex; gap: 5px; margin-top: 3px; }
    .cm-ab-mini { border: none; padding: 3px 8px; border-radius: 6px; font-size: 10.5px; font-weight: 700; cursor: pointer; }
    .cm-ab-mini.det { background: #e0f2fe; color: #0369a1; }
    .cm-ab-mini.ord { background: #0ea646; color: #fff; }

    .cm-ab-chips {
      display: flex; gap: 6px; padding: 7px 10px; background: #fff;
      border-top: 1px solid #f1f5f9; overflow-x: auto; white-space: nowrap;
    }
    .cm-ab-chip {
      border: 1px solid #cbd5e1; background: #f8fafc; color: #334155;
      padding: 4px 10px; border-radius: 50px; font-size: 11px; font-weight: 600; cursor: pointer; flex-shrink: 0;
    }
    .cm-ab-chip:hover { border-color: #6366f1; color: #4f46e5; background: #eef2ff; }

    .cm-anime-foot { background: #fff; border-top: 1px solid #e2e8f0; padding: 9px 11px; display: flex; flex-direction: column; gap: 7px; }
    .cm-call-pill-row { display: flex; align-items: center; gap: 8px; }
    .cm-call-state {
      flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      padding: 7px 12px; border-radius: 50px; font-size: 12px; font-weight: 700; cursor: pointer;
      background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0;
    }
    .cm-call-state.listening { background: #fef2f2; color: #dc2626; border-color: #fecaca; animation: cmListenPulse 1.1s infinite; }
    .cm-call-state.thinking { background: #eef2ff; color: #4338ca; border-color: #c7d2fe; }
    @keyframes cmListenPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.35); } 50% { box-shadow: 0 0 0 8px rgba(239,68,68,0); } }

    .cm-type-fallback { display: flex; gap: 6px; }
    .cm-type-fallback input { flex: 1; padding: 7px 12px; border: 1px solid #cbd5e1; border-radius: 50px; font-size: 12px; outline: none; background: #f8fafc; }
    .cm-type-fallback button { background: #4f46e5; color: #fff; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 12px; }

    /* মিনি লাইভ কল বার (মেইন পেজে প্রোডাক্ট দেখানোর সময়) */
    .cm-mini-call-bar {
      display: none; position: fixed; bottom: 20px; left: 16px; z-index: 9999;
      background: linear-gradient(135deg, #07131f, #312e81); color: #fff;
      padding: 7px 12px; border-radius: 50px; align-items: center; gap: 8px;
      box-shadow: 0 12px 30px rgba(0,0,0,0.35); border: 2px solid #f472b6;
    }
    .cm-mini-call-bar.active { display: flex; }

    /* মেইন পেজে AI ফিল্টার ব্যানার */
    .cm-ai-main-banner {
      display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
      background: linear-gradient(135deg, #eef2ff, #fdf2f8); border: 1.5px solid #c7d2fe;
      border-radius: 12px; padding: 10px 14px; margin-bottom: 14px; font-size: 13px; color: #1e1b4b;
    }
    .cm-ai-clear-btn {
      background: #4f46e5; color: #fff; border: none; padding: 6px 14px;
      border-radius: 50px; font-size: 12px; font-weight: 700; cursor: pointer;
    }

    @media (max-width: 768px) {
      .cm-anime-widget { bottom: 78px; left: 12px; gap: 8px; }
      .cm-anime-avatar-wrap { width: 66px; height: 66px; }
      .cm-anime-bubble { max-width: calc(100vw - 108px); font-size: 11.5px; padding: 8px 26px 8px 12px; }
      .cm-anime-modal { left: 10px; bottom: 74px; height: 430px; }
      .cm-mini-call-bar { left: 10px; bottom: 74px; }
    }
  `;

  const SYNONYMS = [
    [["ঘড়ি","ঘড়ি","ghori","gori","watch","time","টাইম","ওয়াচ","ওয়াচ"], ["watch","casio","rado","rolex","smart watch","clock"]],
    [["হুডি","জ্যাকেট","সোয়েটার","সুয়েটার","শীত","hoodie","jacket","winter","sweater"], ["hoodie","jacket","winter","sweater","fleece","sweatshirt","combo"]],
    [["প্যান্ট","গ্যাবাডিন","জিন্স","ট্রাউজার","pant","pants","jeans","trouser"], ["pant","gabardine","jeans","trouser","jogger"]],
    [["শার্ট","টিশার্ট","টি-শার্ট","পোলো","কাতুয়া","ফতুয়া","পাঞ্জাবি","shirt","polo","panjabi","tshirt"], ["shirt","polo","katua","panjabi","punjabi","t-shirt"]],
    [["ছেলে","ছেলেদের","পুরুষ","মেনস","men","mens","boy","gents"], ["men","mens","man","boy","gents"]],
    [["মেয়ে","মেয়ে","মেয়েদের","মেয়েদের","নারী","মহিলা","লেডিস","কটি","কামিজ","কুর্তি","থ্রি","টু-পিস","শাড়ি","হিজাব","women","girls","ladies"], ["women","womens","girls","ladies","koti","kurti","saree","hijab","কটি","টু-পিস","এমব্রয়ডারি"]],
    [["বাচ্চা","বাচ্চাদের","শিশু","বেবি","কিডস","baby","kids","child"], ["baby","kids","child","panda","বাচ্চা"]],
    [["হেডফোন","ইয়ারবাড","এয়ারপড","ব্লুটুথ","স্পিকার","মাইক্রোফোন","headphone","bluetooth","earbuds","tws","speaker","audio"], ["headphone","earbuds","bluetooth","tws","neckband","airpods","speaker","audio","microphone","wireless"]],
    [["চার্জার","কেবল","তার","পাওয়ার","ব্যাটারি","charger","cable","battery","power"], ["charger","cable","type-c","power bank","battery","separator","adapter"]],
    [["ফ্যান","পাখা","লাইট","ল্যাম্প","বাল্ব","fan","light","lamp"], ["fan","light","lamp","bulb","led","night light"]],
    [["ট্রিমার","শেভার","রেজার","দাড়ি","নাক","trimmer","shaver","razor"], ["trimmer","shaver","razor","nose"]],
    [["পানি","ফিল্টার","বোতল","কাপ","মগ","ডিসপেনসার","water","bottle","cup","filter"], ["water","bottle","cup","purifier","dispenser","flask","mug"]],
    [["আংটি","নাকফুল","চেইন","লকেট","গহনা","ব্রেসলেট","কানের","চুড়ি","ring","nose","bracelet","necklace","chain","pendant"], ["ring","nose pin","chain","pendant","necklace","bracelet","combo","earring"]],
    [["জুতা","স্নিকার","স্যান্ডেল","shoe","shoes","sneaker","sandal"], ["shoe","sneaker","sandal","boot","loafer"]],
    [["ব্যাগ","ব্যাকপ্যাক","মানিব্যাগ","ওয়ালেট","বেল্ট","bag","wallet","belt"], ["bag","backpack","wallet","belt","purse"]],
    [["ক্যামেরা","সেলফি","স্ট্যান্ড","ট্রাইপড","camera","selfie","stand","tripod"], ["camera","selfie","stand","tripod","gimbal"]],
    [["বিউটি","ক্রিম","ফেসওয়াশ","মেকআপ","রোলার","beauty","cream","skin"], ["beauty","skin","roller","cream","face","makeup","serum"]],
    [["ব্যায়াম","জিম","এক্সারসাইজ","গ্রিপার","gym","exercise","fitness"], ["exercise","gripper","gym","fitness"]],
    [["গিফট","উপহার","শোপিস","ঘরের","gift","home","decor"], ["gift","customize","home","lifestyle","showpiece","tower"]],
    [["খাবার","মধু","ফুড","food","foods","honey"], ["food","foods","honey","tea","coffee","oil"]]
  ];

  const BN_DIGITS = { "০":"0","১":"1","২":"2","৩":"3","৪":"4","৫":"5","৬":"6","৭":"7","৮":"8","৯":"9" };
  const toEnDigits = s => String(s || "").replace(/[০-৯]/g, d => BN_DIGITS[d]);

  const chitraAudio = new Audio();
  chitraAudio.preload = "auto";

  let isCallOpen = false;
  let isCallConnected = false;
  let isVoiceMuted = false;
  let recObj = null;
  let isSpeaking = false;
  let isThinking = false;
  let speakWatchdog = null;
  let chatHistory = [];
  let lastShownProducts = [];
  let lastActiveProductId = "";
  let aiMainFilter = null; // { ids: [...], label: "..." }

  /* ==================== মেইন পেজে প্রোডাক্ট ফিল্টার ইন্টিগ্রেশন ==================== */
  function hookMainStoreRenderer() {
    if (window.__CM_AI_RENDER_HOOKED__ || typeof window.renderProducts !== "function") return;
    window.__CM_AI_RENDER_HOOKED__ = true;

    const origRender = window.renderProducts;
    window.renderProducts = function() {
      if (aiMainFilter && Array.isArray(aiMainFilter.ids) && aiMainFilter.ids.length > 0 && typeof storeData !== "undefined") {
        const allBackup = storeData.products;
        const map = new Map(allBackup.map(p => [p.id, p]));
        const filteredProds = aiMainFilter.ids.map(id => map.get(id)).filter(Boolean);
        storeData.products = filteredProds;
        try {
          origRender();
        } finally {
          storeData.products = allBackup;
        }
        renderAiMainBanner(aiMainFilter.label, filteredProds.length);
        return;
      }
      removeAiMainBanner();
      return origRender();
    };

    const wrapClear = fnName => {
      const orig = window[fnName];
      if (typeof orig === "function") {
        window[fnName] = function() {
          aiMainFilter = null;
          removeAiMainBanner();
          return orig.apply(this, arguments);
        };
      }
    };
    wrapClear("filterByCategory");
    wrapClear("resetFilter");
    wrapClear("handleSearchInput");
  }

  function renderAiMainBanner(label, count) {
    const titleEl = document.getElementById("productSectionTitle");
    if (titleEl) titleEl.textContent = `✨ চিত্রা খুঁজেছে: "${label}" (${count}টি)`;

    const sec = document.getElementById("products-section");
    const grid = document.getElementById("productContainer");
    if (!sec || !grid) return;

    let banner = document.getElementById("cmAiMainBanner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "cmAiMainBanner";
      banner.className = "cm-ai-main-banner";
      sec.insertBefore(banner, grid);
    }
    banner.innerHTML = `
      <div><b>🤖 চিত্রা AI রেজাল্ট:</b> "${escSafe(label)}" — মোট <b>${count}টি</b> পণ্য মেইন পেজে দেখানো হচ্ছে</div>
      <button type="button" class="cm-ai-clear-btn" onclick="resetFilter()">✕ সব প্রোডাক্ট ফিরিয়ে আনুন</button>
    `;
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
    if (sortEl && (sortMode === "low" || sortMode === "high" || sortMode === "newest")) {
      sortEl.value = sortMode;
    }
    window.renderProducts();
    const sec = document.getElementById("products-section");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ==================== UI তৈরি ও লিপ-সিঙ্ক ==================== */
  function injectUI() {
    hookMainStoreRenderer();

    if (!document.getElementById("cmAnimeBotStyles")) {
      const st = document.createElement("style");
      st.id = "cmAnimeBotStyles";
      st.textContent = CSS;
      document.head.appendChild(st);
    }

    if (!document.getElementById("cmAnimeWidget")) {
      const w = document.createElement("div");
      w.id = "cmAnimeWidget";
      w.className = "cm-anime-widget";
      w.innerHTML = `
        <div class="cm-anime-avatar-wrap" id="cmAnimeAvatarBtn" title="কথা বলতে ক্লিক করুন">
          <div class="cm-anime-avatar-inner">${CUTE_ANIME_GIRL_SVG}</div>
          <span class="cm-anime-online"></span>
        </div>
        <div class="cm-anime-bubble" id="cmAnimeBubble">
          <button type="button" class="cm-anime-bubble-close" id="cmBubbleCloseBtn" aria-label="Close">&times;</button>
          <div class="cm-anime-call-tag"><i class="fa-solid fa-phone-volume"></i> লাইভ ভয়েস সহায়তা</div>
          <div id="cmAnimeBubbleText">আমাকে কল করুন, আমি আপনাকে সাহায্য করতে পারি!</div>
        </div>
      `;
      document.body.appendChild(w);
    }

    if (!document.getElementById("cmAnimeModal")) {
      const m = document.createElement("div");
      m.id = "cmAnimeModal";
      m.className = "cm-anime-modal";
      m.innerHTML = `
        <div class="cm-anime-head">
          <div class="cm-anime-head-left">
            <div class="cm-anime-head-ava" id="cmModalAvaBox">${CUTE_ANIME_GIRL_SVG}</div>
            <div>
              <h4 style="font-size:13.5px;font-weight:800;margin:0;white-space:nowrap">চিত্রা (Chitra AI)</h4>
              <small style="font-size:10px;color:#fbcfe8;white-space:nowrap">লাইভ ভয়েস অ্যাসিস্ট্যান্ট</small>
            </div>
          </div>
          <div class="cm-anime-head-btns">
            <button type="button" class="cm-anime-mute-btn" id="cmBtnMuteVoice" title="ভয়েস অন/অফ"><i class="fa-solid fa-volume-high"></i></button>
            <button type="button" class="cm-anime-min-btn" id="cmBtnMinimize"><i class="fa-solid fa-compress"></i> ছোট</button>
            <button type="button" class="cm-anime-end-btn" id="cmBtnEndCall"><i class="fa-solid fa-phone-slash"></i> কাটুন</button>
          </div>
        </div>
        <div class="cm-anime-feed" id="cmAnimeFeed">
          <div class="cm-ab-msg bot">
            <b>আসসালামু আলাইকুম! আমি চিত্রা 🌸</b><br>
            বলুন, আপনাকে কীভাবে সাহায্য করতে পারি? মুখে বলুন—যেমন: <i>"আমাকে ব্লুটুথ দেখাও"</i>, <i>"ঘড়ি দেখাও"</i> বা <i>"প্রথমটার ডিটেইলস দেখাও"</i>।
          </div>
        </div>
        <div class="cm-ab-chips">
          <button type="button" class="cm-ab-chip" data-q="ঘড়ি দেখাও">⌚ ঘড়ি</button>
          <button type="button" class="cm-ab-chip" data-q="ব্লুটুথ হেডফোন দেখাও">🎧 ব্লুটুথ</button>
          <button type="button" class="cm-ab-chip" data-q="শীতের হুডি দেখাও">🧥 হুডি</button>
          <button type="button" class="cm-ab-chip" data-q="ডেলিভারি চার্জ কত?">🚚 ডেলিভারি</button>
          <button type="button" class="cm-ab-chip" data-q="আমার অর্ডার কোথায় আছে?">📦 ট্র্যাকিং</button>
        </div>
        <div class="cm-anime-foot">
          <div class="cm-call-pill-row">
            <button type="button" class="cm-call-state" id="cmCallMicStateBtn">
              <i class="fa-solid fa-microphone-lines"></i> <span id="cmCallMicLabel">চিত্রা কথা বলছে...</span>
            </button>
          </div>
          <form class="cm-type-fallback" id="cmAnimeTextForm">
            <input type="text" id="cmAnimeTextInput" placeholder="নিরিবিলি না থাকলে এখানেও লিখতে পারেন..." autocomplete="off">
            <button type="submit" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button>
          </form>
        </div>
      `;
      document.body.appendChild(m);
    }

    if (!document.getElementById("cmMiniCallBar")) {
      const bar = document.createElement("div");
      bar.id = "cmMiniCallBar";
      bar.className = "cm-mini-call-bar";
      bar.innerHTML = `
        <div style="width:32px;height:32px;border-radius:50%;overflow:hidden;flex-shrink:0" id="cmMiniAvaBox">${CUTE_ANIME_GIRL_SVG}</div>
        <div style="font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap" id="cmMiniCallTxt">📞 কল চলছে — বলুন</div>
        <button type="button" class="cm-anime-min-btn" id="cmMiniExpandBtn">খুলুন</button>
        <button type="button" class="cm-anime-end-btn" id="cmMiniEndBtn">&times;</button>
      `;
      document.body.appendChild(bar);
    }

    document.getElementById("cmAnimeAvatarBtn").onclick = startOrOpenCall;
    document.getElementById("cmAnimeBubble").onclick = (e) => { if (e.target.id !== "cmBubbleCloseBtn") startOrOpenCall(); };
    document.getElementById("cmBubbleCloseBtn").onclick = (e) => { e.stopPropagation(); document.getElementById("cmAnimeBubble").style.display = "none"; };
    document.getElementById("cmBtnMinimize").onclick = minimizeCallWindow;
    document.getElementById("cmBtnEndCall").onclick = endVoiceCall;
    document.getElementById("cmMiniExpandBtn").onclick = expandCallWindow;
    document.getElementById("cmMiniCallTxt").onclick = expandCallWindow;
    document.getElementById("cmMiniEndBtn").onclick = endVoiceCall;

    document.getElementById("cmBtnMuteVoice").onclick = () => {
      isVoiceMuted = !isVoiceMuted;
      const b = document.getElementById("cmBtnMuteVoice");
      b.classList.toggle("muted", isVoiceMuted);
      b.innerHTML = isVoiceMuted ? '<i class="fa-solid fa-volume-xmark"></i>' : '<i class="fa-solid fa-volume-high"></i>';
      if (isVoiceMuted && isSpeaking) { stopAudioPlayback(); startListening(); }
    };

    document.querySelectorAll("#cmAnimeModal .cm-ab-chip").forEach(chip => {
      chip.onclick = () => { if (!isThinking && chip.dataset.q) handleUserUtterance(chip.dataset.q); };
    });

    document.getElementById("cmCallMicStateBtn").onclick = () => {
      if (!isCallConnected) startOrOpenCall();
      else if (isSpeaking) { stopAudioPlayback(); startListening(); }
      else if (!isListeningNow() && !isThinking) startListening();
      else stopListening();
    };

    document.getElementById("cmAnimeTextForm").onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById("cmAnimeTextInput");
      const val = (inp.value || "").trim();
      if (!val || isThinking) return;
      inp.value = "";
      handleUserUtterance(val);
    };
  }

  function setSpeakingVisual(active) {
    ["cmModalAvaBox", "cmMiniAvaBox"].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.toggle("cm-speaking", active);
        el.classList.toggle("cm-speaking-ring", active);
      }
    });
  }

  function startOrOpenCall() {
    isCallOpen = true;
    isCallConnected = true;
    document.getElementById("cmAnimeWidget").style.display = "none";
    document.getElementById("cmMiniCallBar").classList.remove("active");
    document.getElementById("cmAnimeModal").classList.add("active");
    speakAndResumeListen(SALAM_GREETING);
  }

  function minimizeCallWindow() {
    isCallOpen = false;
    document.getElementById("cmAnimeModal").classList.remove("active");
    if (isCallConnected) document.getElementById("cmMiniCallBar").classList.add("active");
    else document.getElementById("cmAnimeWidget").style.display = "flex";
  }

  function expandCallWindow() {
    isCallOpen = true;
    document.getElementById("cmMiniCallBar").classList.remove("active");
    document.getElementById("cmAnimeModal").classList.add("active");
  }

  function stopAudioPlayback() {
    isSpeaking = false;
    setSpeakingVisual(false);
    clearTimeout(speakWatchdog);
    try { chitraAudio.pause(); chitraAudio.currentTime = 0; } catch (e) {}
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function endVoiceCall() {
    isCallConnected = false;
    isCallOpen = false;
    stopAudioPlayback();
    stopListening();
    document.getElementById("cmAnimeModal").classList.remove("active");
    document.getElementById("cmMiniCallBar").classList.remove("active");
    document.getElementById("cmAnimeWidget").style.display = "flex";
  }

  function setMicUI(mode, label) {
    const btn = document.getElementById("cmCallMicStateBtn");
    const lbl = document.getElementById("cmCallMicLabel");
    const mini = document.getElementById("cmMiniCallTxt");
    if (btn) btn.className = "cm-call-state " + (mode || "");
    if (lbl) lbl.textContent = label;
    if (mini) mini.textContent = "📞 " + label;
  }

  function isListeningNow() { return !!recObj; }

  function stopListening() {
    if (recObj) {
      try { recObj.onend = null; recObj.onerror = null; recObj.stop(); } catch (e) {}
      recObj = null;
    }
  }

  function startListening() {
    if (!isCallConnected || isSpeaking || isThinking) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMicUI("", "ভয়েস সাপোর্ট নেই — নিচে লিখুন");
      return;
    }
    stopListening();
    try {
      recObj = new SR();
      recObj.lang = "bn-BD";
      recObj.interimResults = false;
      recObj.maxAlternatives = 1;
      setMicUI("listening", "শুনছি... মুখে বলুন!");

      recObj.onresult = (e) => {
        const transcript = (e.results?.[0]?.[0]?.transcript || "").trim();
        stopListening();
        if (transcript) handleUserUtterance(transcript);
        else if (isCallConnected) setTimeout(startListening, 300);
      };

      recObj.onerror = (ev) => {
        stopListening();
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setMicUI("", "মাইক অনুমতি দিন অথবা নিচে লিখুন");
          return;
        }
        if (isCallConnected && !isSpeaking && !isThinking) setTimeout(startListening, 900);
      };

      recObj.onend = () => {
        recObj = null;
        if (isCallConnected && !isSpeaking && !isThinking) setTimeout(startListening, 500);
      };

      recObj.start();
    } catch (e) {
      recObj = null;
      setMicUI("", "কথা বলতে এখানে চাপুন");
    }
  }

  function speakAndResumeListen(text) {
    stopListening();
    stopAudioPlayback();

    const clean = String(text || "").replace(/<[^>]*>/g, " ").replace(/[*_#`~]/g, "").replace(/\s+/g, " ").trim();
    if (!clean || isVoiceMuted) {
      if (isCallConnected) startListening();
      return;
    }

    isSpeaking = true;
    setSpeakingVisual(true);
    setMicUI("", "চিত্রা কথা বলছে...");

    const finishSpeak = () => {
      if (!isSpeaking) return;
      isSpeaking = false;
      setSpeakingVisual(false);
      clearTimeout(speakWatchdog);
      if (isCallConnected && !isThinking) startListening();
    };

    chitraAudio.onended = finishSpeak;
    chitraAudio.onerror = () => { fallbackBrowserSpeak(clean, finishSpeak); };

    chitraAudio.src = `/api/chatbot?tts=${encodeURIComponent(clean)}`;
    const playPromise = chitraAudio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => { fallbackBrowserSpeak(clean, finishSpeak); });
    }

    speakWatchdog = setTimeout(finishSpeak, Math.min(16000, Math.max(4000, clean.length * 130)));
  }

  function fallbackBrowserSpeak(clean, doneCb) {
    if (!window.speechSynthesis || !isCallConnected || isVoiceMuted) { doneCb(); return; }
    try {
      window.speechSynthesis.cancel();
      setTimeout(() => {
        if (!isCallConnected || isVoiceMuted) { doneCb(); return; }
        const voices = window.speechSynthesis.getVoices() || [];
        const bnVoice = voices.find(v => /bn/i.test(v.lang) && /female|kalpana|tanisha|nabanita|google/i.test(v.name)) ||
                        voices.find(v => /bn/i.test(v.lang));
        if (!bnVoice) { doneCb(); return; }
        const utt = new SpeechSynthesisUtterance(clean);
        utt.voice = bnVoice;
        utt.lang = bnVoice.lang;
        utt.rate = 1.02;
        utt.pitch = 1.12;
        utt.onend = doneCb;
        utt.onerror = doneCb;
        window.speechSynthesis.speak(utt);
      }, 80);
    } catch (e) { doneCb(); }
  }

  function addChatBubble(who, html) {
    const feed = document.getElementById("cmAnimeFeed");
    if (!feed) return;
    const div = document.createElement("div");
    div.className = "cm-ab-msg " + who;
    div.innerHTML = html;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
  }

  function findAllMatchingProducts(rawQuery) {
    const prods = (typeof storeData !== "undefined" && Array.isArray(storeData.products)) ? storeData.products : [];
    if (!prods.length) return [];

    const norm = toEnDigits(rawQuery).toLowerCase();
    const stopWords = new Set(["আমাকে","একটা","একটি","দেখাও","দেখাবেন","দাও","দিবেন","আছে","নাকি","কত","দাম","ভালো","প্লিজ","ভাই","আপু","চিত্রা","চাই","কিনবো","অর্ডার","করবো","বিস্তারিত","ডিটেইলস","ডিটেলস","বলা","বলো","সম্পর্কে","এর","মধ্যে","নিচে","টাকা","টাকার"]);
    const tokens = norm.split(/[\s,।?!.]+/).filter(t => t.length >= 2 && !stopWords.has(t));

    let maxPrice = 0;
    const priceMatch = norm.match(/(\d{2,6})\s*(?:টাকা|taka|tk|bd|এর\s*মধ্যে|এর\s*নিচে|নিচে|মধ্যে)/i) ||
                       norm.match(/(?:under|below|within|max)\s*(\d{2,6})/i);
    if (priceMatch) maxPrice = Number(priceMatch[1]);

    const expandedKeywords = new Set(tokens);
    SYNONYMS.forEach(([triggers, targets]) => {
      if (triggers.some(tr => norm.includes(tr))) {
        targets.forEach(tg => expandedKeywords.add(tg));
      }
    });

    const kwArr = Array.from(expandedKeywords);
    const scored = [];

    for (const p of prods) {
      const pName = String(p.name || "").toLowerCase();
      const pCat = String(p.category || "").toLowerCase();
      const pSku = String(p.sku || "").toLowerCase();
      const pSpec = String(p.shortSpec || "").toLowerCase();
      const price = Number(p.price || 0);

      let score = 0;
      if (pSku && kwArr.some(k => pSku === k || pSku === "ms_" + k)) score += 120;

      for (const kw of kwArr) {
        if (pName.includes(kw)) score += 15;
        if (pCat.includes(kw)) score += 10;
        if (pSpec.includes(kw)) score += 4;
      }

      if (maxPrice > 0) {
        if (score > 0 && price > maxPrice) continue; // বাজেটের বেশি হলে বাদ
        if (!kwArr.length && price > 0 && price <= maxPrice) score += 10;
      }

      if (score > 0) scored.push({ p, score });
    }

    scored.sort((a, b) => b.score - a.score);
    let results = scored.map(x => x.p);

    if (!results.length && /সস্তা|কম\s*দাম|cheap|low/i.test(norm)) {
      results = [...prods].sort((a, b) => Number(a.price || 0) - Number(b.price || 0)).slice(0, 48);
    }
    return results;
  }

  function getOpenProductContext() {
    const detModal = document.getElementById("detailsModal");
    if (!detModal || !detModal.classList.contains("active")) return null;
    const title = detModal.querySelector(".details-title")?.textContent || "";
    const p = (storeData.products || []).find(x => x.name === title || x.id === lastActiveProductId);
    return p ? { id: p.id, name: p.name, price: p.price, category: p.category, sizes: p.sizes || "", sku: p.sku || "" } : null;
  }

  async function handleUserUtterance(query) {
    stopListening();
    isThinking = true;
    setMicUI("thinking", "চিত্রা খুঁজছে...");
    addChatBubble("user", escSafe(query));

    const allMatched = findAllMatchingProducts(query);
    const aiCandidates = allMatched.slice(0, 15).map(p => ({
      id: p.id, name: p.name, price: p.price, oldPrice: p.oldPrice || null,
      category: p.category || "General", sizes: p.sizes || "", sku: p.sku || "", shortSpec: p.shortSpec || ""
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
          query, history: chatHistory.slice(-6), candidates: aiCandidates, categories,
          lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name, price: p.price, sizes: p.sizes || "" })),
          currentProduct, settings: { dhakaCharge: s.dhakaCharge || 70, outsideCharge: s.outsideCharge || 130 }
        })
      });
      const json = await res.json();
      if (json && json.ok && json.result) aiDecision = json.result;
    } catch (e) {}

    if (!aiDecision) {
      aiDecision = runSmartLocalFallback(query, allMatched, categories, currentProduct);
    }

    isThinking = false;
    await executeBotDecision(query, aiDecision, allMatched);
  }

  function runSmartLocalFallback(query, allMatched, categories, currentProduct) {
    const q = toEnDigits(query).toLowerCase();
    const pickOrdinal = () => {
      if (/প্রথম|১ম|১\s*নম্বর|first|1st/i.test(q) && lastShownProducts[0]) return lastShownProducts[0].id;
      if (/দ্বিতীয়|২য়|২\s*নম্বর|second|2nd/i.test(q) && lastShownProducts[1]) return lastShownProducts[1].id;
      if (/তৃতীয়|৩য়|৩\s*নম্বর|third|3rd/i.test(q) && lastShownProducts[2]) return lastShownProducts[2].id;
      if (currentProduct) return currentProduct.id;
      if (allMatched[0]) return allMatched[0].id;
      if (lastShownProducts[0]) return lastShownProducts[0].id;
      return "";
    };

    if (/সব\s*প্রোডাক্ট|সব\s*পণ্য|হোমে\s*যাও|ফিল্টার\s*সরাও|reset|all\s*products/i.test(q)) {
      return { reply_bn: "ঠিক আছে, মেইন পেজে আবার সব প্রোডাক্ট ফিরিয়ে এনেছি।", action: "RESET_STORE" };
    }
    if (/সালাম|আসসালামু|হ্যালো|হাই|কেমন\s*আছ|salam|hello|hi/i.test(q) && !allMatched.length) {
      return { reply_bn: "ওয়ালাইকুমুস সালাম! আমি ভালো আছি, আলহামদুলিল্লাহ। বলুন, কোন পণ্যটি দেখতে চাচ্ছেন?", action: "NONE" };
    }
    if (/ডিটেইলস|বিস্তারিত|ডিটেলস|detail|details|সম্পর্কে|খোলো/i.test(q)) {
      const tid = pickOrdinal();
      if (tid) {
        const p = findRealProduct(tid);
        return {
          reply_bn: p ? `${p.name}-এর সম্পূর্ণ বিস্তারিত এবং ছবি আপনার সামনে খুলে দিয়েছি।` : "পণ্যটির ডিটেইলস খুলে দিয়েছি।",
          action: "OPEN_DETAILS", target_product_id: tid
        };
      }
    }
    if (/অর্ডার|কিনবো|কিনতে\s*চাই|order|buy/i.test(q)) {
      const tid = pickOrdinal();
      if (tid) {
        const szM = query.match(/\b(XXXL|XXL|XL|XS|S|M|L)\b/i);
        return { reply_bn: "ঠিক আছে, আপনার অর্ডার ফর্মটি সামনে খুলে দিয়েছি।", action: "OPEN_ORDER", target_product_id: tid, size: szM ? szM[1].toUpperCase() : "" };
      }
    }
    if (/কার্ট|cart|ব্যাগে/i.test(q) && !/খোলো|দেখাও/i.test(q)) {
      const tid = pickOrdinal();
      if (tid) return { reply_bn: "পণ্যটি আপনার কার্টে যোগ করে দিয়েছি!", action: "ADD_TO_CART", target_product_id: tid };
    }
    if (/ডেলিভারি|চার্জ|delivery|charge|ভাড়া/i.test(q)) {
      const st = typeof getSettings === "function" ? getSettings() : {};
      return {
        reply_bn: `ঢাকার ভেতরে ডেলিভারি চার্জ ${st.dhakaCharge || 70} টাকা এবং সারাদেশের ৬৪ জেলায় ${st.outsideCharge || 130} টাকা।`,
        action: "NONE"
      };
    }
    if (/ট্র্যাক|track|অবস্থান|কোথায়\s*আছে/i.test(q)) {
      const m = q.toUpperCase().match(/CM-\d+/);
      return { reply_bn: "আপনার অর্ডারের অবস্থা এখনই দেখে জানাচ্ছি।", action: "TRACK_ORDER", order_id: m ? m[0] : "" };
    }
    if (allMatched.length > 0) {
      return {
        reply_bn: `আপনার জন্য মোট ${allMatched.length}টি পণ্য খুঁজে মেইন পেজে সাজিয়ে দিয়েছি! যেকোনোটির নম্বর বা নাম বললে বিস্তারিত দেখাবো।`,
        action: "SHOW_PRODUCTS",
        show_on_main: true,
        search_label: query.slice(0, 24),
        sort: /কম\s*দাম|সস্তা|low/i.test(q) ? "low" : (/বেশি\s*দাম|high/i.test(q) ? "high" : ""),
        product_ids: allMatched.slice(0, 3).map(p => p.id)
      };
    }
    return { reply_bn: "দুঃখিত, এই নামে কোনো পণ্য পাইনি। ঘড়ি, হুডি, ব্লুটুথ বা পাঞ্জাবি এভাবে বললে আমি খুঁজে দেবো।", action: "NONE" };
  }

  function findRealProduct(id) {
    if (!id || typeof storeData === "undefined") return null;
    return (storeData.products || []).find(p => p.id === id) || null;
  }

  async function executeBotDecision(userQuery, dec, allMatched = []) {
    let reply = String(dec.reply_bn || "বলুন, কীভাবে সাহায্য করতে পারি?");
    const action = String(dec.action || "NONE").toUpperCase();

    let html = "";
    const productsToShow = [];

    if (Array.isArray(dec.product_ids)) {
      dec.product_ids.forEach(pid => {
        const p = findRealProduct(pid);
        if (p && !productsToShow.some(x => x.id === p.id)) productsToShow.push(p);
      });
    }

    // SHOW_PRODUCTS হলে চ্যাটে ৩টি কার্ড + মেইন পেজে সব ম্যাচিং প্রোডাক্ট দেখিয়ে স্ক্রল করবে!
    if (action === "SHOW_PRODUCTS") {
      const mainIds = [...new Set([
        ...productsToShow.map(p => p.id),
        ...allMatched.map(p => p.id)
      ])];
      if (mainIds.length > 0) {
        lastShownProducts = mainIds.slice(0, 10).map(findRealProduct).filter(Boolean);
        showResultsOnMainPage(mainIds, dec.search_label || userQuery.slice(0, 22), dec.sort || "");
        // বড় বক্স মেইন পেজ ঢেকে রাখলে অটো ছোট মিনি-বার হয়ে নিচে বসবে যেন কাস্টমার সব প্রোডাক্ট দেখতে পায়!
        setTimeout(() => { if (isCallOpen) minimizeCallWindow(); }, 700);
      }
    }

    const targetProd = findRealProduct(dec.target_product_id);

    if (action === "TRACK_ORDER") {
      const trackInfo = await fetchLiveOrderStatusForVoice(dec.order_id || "");
      if (trackInfo) {
        reply = trackInfo.spoken;
        if (trackInfo.oid && typeof viewOrderTracking === "function") {
          minimizeCallWindow();
          viewOrderTracking(trackInfo.oid);
        }
      } else if (typeof openTrackSearchModal === "function") {
        minimizeCallWindow();
        openTrackSearchModal();
      }
    }

    html = `<div>${escSafe(reply)}</div>`;
    if (productsToShow.length > 0) {
      productsToShow.slice(0, 3).forEach(p => {
        const img = (Array.isArray(p.images) && p.images[0]) ? p.images[0] : (p.image || "");
        html += `
          <div class="cm-ab-card">
            <img src="${escSafe(img)}" alt="${escSafe(p.name)}" onclick="openDetailsModal('${p.id}')">
            <div class="cm-ab-card-info">
              <h5 onclick="openDetailsModal('${p.id}')">${escSafe(p.name)}</h5>
              <div class="cm-ab-card-price">৳ ${formatPrice(p.price)}</div>
              <div class="cm-ab-card-btns">
                <button type="button" class="cm-ab-mini det" onclick="openDetailsModal('${p.id}')">Details</button>
                <button type="button" class="cm-ab-mini ord" onclick="openOrderModal('${p.id}')">Order Now</button>
              </div>
            </div>
          </div>`;
      });
    }

    chatHistory.push({ role: "user", text: userQuery });
    chatHistory.push({ role: "assistant", text: reply });
    if (chatHistory.length > 12) chatHistory = chatHistory.slice(-10);

    addChatBubble("bot", html);

    if (action === "OPEN_DETAILS" && targetProd) {
      lastActiveProductId = targetProd.id;
      minimizeCallWindow();
      openDetailsModal(targetProd.id);
    } else if (action === "OPEN_ORDER" && targetProd) {
      lastActiveProductId = targetProd.id;
      minimizeCallWindow();
      openOrderModal(targetProd.id, dec.size || null);
      autoFillCheckoutGeo(dec.district, dec.thana);
    } else if (action === "ADD_TO_CART" && targetProd) {
      lastActiveProductId = targetProd.id;
      addToCart(targetProd.id, dec.size || "");
    } else if (action === "FILTER_CATEGORY" && dec.category) {
      const validCat = (storeData.categories || []).find(c => c.name.toLowerCase() === String(dec.category).toLowerCase());
      if (validCat) {
        minimizeCallWindow();
        filterByCategory(validCat.name);
      }
    } else if (action === "RESET_STORE") {
      minimizeCallWindow();
      resetFilter();
    } else if (action === "OPEN_CART") {
      minimizeCallWindow();
      openDrawer("cartDrawer");
    } else if (action === "OPEN_WISHLIST") {
      minimizeCallWindow();
      openDrawer("wishlistDrawer");
    } else if (action === "OPEN_WHATSAPP") {
      const wa = document.getElementById("floatWaBtn")?.href;
      if (wa) window.open(wa, "_blank", "noopener");
    }

    speakAndResumeListen(reply);
  }

  function autoFillCheckoutGeo(distRaw, thanaRaw) {
    if (!distRaw || typeof matchDistrictKey !== "function") return;
    setTimeout(() => {
      const distKey = matchDistrictKey(distRaw);
      const distEl = document.getElementById("directDist");
      if (distKey && distEl) {
        distEl.value = distKey;
        if (typeof onGeoDistChange === "function") onGeoDistChange("direct");
        if (thanaRaw) {
          const tEl = document.getElementById("directThana");
          const matchT = tEl ? [...tEl.options].find(o => o.value.toLowerCase().includes(String(thanaRaw).toLowerCase())) : null;
          if (matchT && tEl) {
            tEl.value = matchT.value;
            if (typeof onGeoThanaChange === "function") onGeoThanaChange("direct");
          }
        }
      }
    }, 150);
  }

  async function fetchLiveOrderStatusForVoice(orderId) {
    if (typeof FB_URL === "undefined") return null;
    try {
      if (orderId) {
        const o = await (await fetch(`${FB_URL}/orders/${encodeURIComponent(orderId)}.json?t=${Date.now()}`)).json();
        if (o) {
          return {
            oid: o.orderId || orderId,
            spoken: `আপনার অর্ডার ${o.orderId || orderId} এখন ${o.status || "Pending"} অবস্থায় আছে। বর্তমান অবস্থান: ${o.currentLocation || "প্রসেসিং চলছে"}।`
          };
        }
      } else if (typeof currentUser !== "undefined" && currentUser && currentUser.phone) {
        const all = (await (await fetch(`${FB_URL}/orders.json?t=${Date.now()}`)).json()) || {};
        const myList = Object.values(all).filter(x => x && x.customerPhone === currentUser.phone);
        const latest = myList[myList.length - 1];
        if (latest) {
          return {
            oid: latest.orderId,
            spoken: `আপনার সর্বশেষ অর্ডার ${latest.orderId} এখন ${latest.status || "Pending"} অবস্থায় আছে। বর্তমান লোকেশন: ${latest.currentLocation || "প্রসেসিং চলছে"}।`
          };
        }
        return { oid: "", spoken: "আপনার নম্বরে এখনো কোনো অর্ডার পাওয়া যায়নি।" };
      }
    } catch (e) {}
    return null;
  }

  function escSafe(s) {
    return String(s || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectUI);
  } else {
    injectUI();
  }
})();
