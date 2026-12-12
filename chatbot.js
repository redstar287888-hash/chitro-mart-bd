(function initChitroSmartActionAgent() {
  if (window.__CM_SMART_ACTION_BOT__) return;
  window.__CM_SMART_ACTION_BOT__ = true;

  document.querySelectorAll('#cmAiFloatWidget, #cmAiChatModal, #cmAnimeWidget, #cmAnimeModal, #cmMiniCallBar, #cmShopLauncher, #cmShopAssistCard, #cmSaMiniBar').forEach(el => el.remove());

  const SALAM_GREETING = "আসসালামু আলাইকুম, আমি চিত্রো মার্ট বিডি থেকে চিত্রা বলছি। বলুন, আপনাকে কীভাবে সাহায্য করতে পারি?";

  const OFFICE_SCENE_SVG = `
  <svg viewBox="0 0 320 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-label="Chitra Office AI Assistant">
    <defs>
      <linearGradient id="ofBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="60%" stop-color="#d1fae5"/><stop offset="100%" stop-color="#a7f3d0"/></linearGradient>
      <linearGradient id="ofWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#07131f"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
      <linearGradient id="ofHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
      <linearGradient id="ofDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>
    </defs>
    <rect width="320" height="200" fill="url(#ofBg)"/>
    <rect x="14" y="14" width="110" height="108" rx="8" fill="url(#ofWin)" stroke="#10b981" stroke-width="2"/>
    <line x1="69" y1="14" x2="69" y2="122" stroke="#065f46" stroke-width="2"/>
    <line x1="14" y1="68" x2="124" y2="68" stroke="#065f46" stroke-width="2"/>
    <circle cx="96" cy="36" r="10" fill="#1fd161" opacity="0.22"/>
    <rect x="196" y="18" width="110" height="62" rx="8" fill="#07131f" stroke="#0ea646" stroke-width="2"/>
    <text x="251" y="42" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1fd161" font-family="Poppins,Arial,sans-serif">CHITRO MART BD</text>
    <text x="251" y="57" text-anchor="middle" font-size="7.5" font-weight="600" fill="#fde68a" font-family="Poppins,Arial,sans-serif">24/7 AI HELP DESK</text>
    <circle cx="208" cy="30" r="3" fill="#10b981"/>
    <rect x="24" y="122" width="22" height="24" rx="4" fill="#065f46"/>
    <path d="M35 122 C24 106, 20 98, 28 95 C34 102, 35 112, 35 122 Z" fill="#10b981"/>
    <path d="M35 122 C46 104, 52 96, 43 92 C37 100, 35 112, 35 122 Z" fill="#059669"/>
    <path d="M35 122 C31 98, 35 84, 39 98 Z" fill="#34d399"/>

    <ellipse cx="160" cy="76" rx="35" ry="38" fill="url(#ofHair)"/>
    <path d="M126 84 C122 122, 134 138, 140 138 L180 138 C186 138, 198 122, 194 84 Z" fill="url(#ofHair)"/>
    <path d="M112 162 C116 128, 138 122, 160 122 C182 122, 204 128, 208 162 Z" fill="#065f46"/>
    <path d="M145 122 L160 146 L175 122 Z" fill="#ffffff"/>
    <path d="M156 132 L160 148 L164 132 L160 128 Z" fill="#0ea646"/>
    <circle cx="182" cy="139" r="4" fill="#f59e0b" stroke="#fff" stroke-width="1"/>
    <rect x="153" y="109" width="14" height="15" rx="6" fill="#fed7aa"/>
    <path d="M132 82 C132 56, 188 56, 188 82 C188 106, 174 117, 160 117 C146 117, 132 106, 132 82 Z" fill="#ffedd5"/>
    <rect x="186" y="80" width="5" height="12" rx="2.5" fill="#0ea646"/>
    <path d="M188 90 C186 101, 176 104, 166 103" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
    <circle cx="166" cy="103" r="2.3" fill="#10b981"/>
    <ellipse cx="147" cy="84" rx="5.8" ry="7.2" fill="#fff"/>
    <ellipse cx="147.5" cy="84.5" rx="4.2" ry="5.5" fill="#0f172a"/>
    <circle cx="145.5" cy="82" r="1.7" fill="#fff"/>
    <ellipse cx="173" cy="84" rx="5.8" ry="7.2" fill="#fff"/>
    <ellipse cx="172.5" cy="84.5" rx="4.2" ry="5.5" fill="#0f172a"/>
    <circle cx="170.5" cy="82" r="1.7" fill="#fff"/>
    <rect x="137" y="77" width="19" height="14" rx="5" fill="rgba(16,185,129,0.08)" stroke="#0f172a" stroke-width="1.8"/>
    <rect x="164" y="77" width="19" height="14" rx="5" fill="rgba(16,185,129,0.08)" stroke="#0f172a" stroke-width="1.8"/>
    <line x1="156" y1="83" x2="164" y2="83" stroke="#0f172a" stroke-width="1.8"/>
    <ellipse cx="140" cy="95" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.4"/>
    <ellipse cx="180" cy="95" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.4"/>
    <path class="cm-go-mouth" d="M155 103 Q160 108 165 103" fill="#f43f5e" stroke="#be123c" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M130 78 C132 50, 188 50, 190 78 C182 64, 172 62, 166 74 C161 62, 154 64, 148 75 C142 63, 134 68, 130 78 Z" fill="url(#ofHair)"/>
    <rect x="174" y="61" width="10" height="3.5" rx="1.5" fill="#10b981"/>

    <polygon points="0,152 320,152 320,200 0,200" fill="url(#ofDesk)"/>
    <rect x="0" y="152" width="320" height="5" fill="#0ea646"/>
    <polygon points="105,174 148,174 143,144 100,144" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="124" cy="159" r="4" fill="#1fd161" class="cm-go-laptop-glow"/>
    <rect x="98" y="174" width="56" height="4" rx="2" fill="#475569"/>
    <rect x="262" y="155" width="16" height="19" rx="3" fill="#065f46"/>
    <path d="M278 160 C284 160, 284 169, 278 169" fill="none" stroke="#065f46" stroke-width="2.2"/>
    <rect x="44" y="156" width="14" height="18" rx="2" fill="#0f172a"/>
    <line x1="48" y1="156" x2="45" y2="145" stroke="#f59e0b" stroke-width="2"/>
    <line x1="53" y1="156" x2="55" y2="146" stroke="#10b981" stroke-width="2"/>
    <rect x="166" y="160" width="84" height="22" rx="5" fill="#07131f" stroke="#10b981" stroke-width="1.5"/>
    <text x="208" y="170" text-anchor="middle" font-size="8.5" font-weight="800" fill="#ffffff" font-family="Poppins,Arial,sans-serif">CHITRA</text>
    <text x="208" y="179" text-anchor="middle" font-size="6.2" font-weight="700" fill="#1fd161" font-family="Poppins,Arial,sans-serif">AI SHOP EXECUTIVE</text>
  </svg>`;

  const MINI_CHITRA_SVG = `
  <svg viewBox="0 0 80 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="40" fill="#d1fae5"/>
    <circle cx="40" cy="36" r="20" fill="#1e1b4b"/>
    <path d="M20 76 C22 57, 58 57, 60 76 Z" fill="#065f46"/>
    <path d="M33 58 L40 68 L47 58 Z" fill="#fff"/>
    <circle cx="40" cy="38" r="14" fill="#ffedd5"/>
    <rect x="29" y="34" width="9" height="7" rx="2.5" fill="none" stroke="#0f172a" stroke-width="1.4"/>
    <rect x="42" y="34" width="9" height="7" rx="2.5" fill="none" stroke="#0f172a" stroke-width="1.4"/>
    <line x1="38" y1="37" x2="42" y2="37" stroke="#0f172a" stroke-width="1.4"/>
    <circle cx="33.5" cy="37.5" r="1.8" fill="#0f172a"/><circle cx="46.5" cy="37.5" r="1.8" fill="#0f172a"/>
    <path d="M36 45 Q40 49 44 45" fill="none" stroke="#e11d48" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M25 32 C28 18, 52 18, 55 32 Z" fill="#1e1b4b"/>
  </svg>`;

  const CSS = `
    .cm-go-launcher {
      position: fixed; bottom: 24px; left: 18px; z-index: 9992;
      display: flex; align-items: center; gap: 11px;
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-go-ava-btn {
      position: relative; width: 78px; height: 78px; border-radius: 50%; padding: 3px;
      background: linear-gradient(135deg, #0ea646, #1fd161, #07131f);
      box-shadow: 0 12px 30px rgba(14, 166, 70, 0.42);
      cursor: pointer; flex-shrink: 0; animation: cmGoBob 3s ease-in-out infinite;
    }
    .cm-go-ava-btn:hover { transform: scale(1.06); }
    @keyframes cmGoBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    .cm-go-ava-inner { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; border: 2px solid #fff; background: #ecfdf5; }
    .cm-go-online {
      position: absolute; top: 3px; right: 3px; width: 15px; height: 15px;
      background: #1fd161; border: 2.5px solid #fff; border-radius: 50%;
    }
    .cm-go-bubble {
      background: #ffffff; color: #07131f; padding: 10px 30px 10px 14px; border-radius: 16px;
      font-size: 12.5px; font-weight: 700; line-height: 1.35; max-width: 248px;
      box-shadow: 0 12px 28px rgba(7, 19, 31, 0.16); border: 1.5px solid #10b981;
      position: relative; cursor: pointer;
    }
    .cm-go-bubble::before {
      content: ''; position: absolute; left: -7px; top: 50%; transform: translateY(-50%);
      border-width: 7px 7px 7px 0; border-style: solid; border-color: transparent #ffffff transparent transparent;
    }
    .cm-go-bclose {
      position: absolute; top: 4px; right: 7px; background: none; border: none;
      color: #94a3b8; font-size: 15px; cursor: pointer; line-height: 1;
    }

    .cm-go-card {
      display: none; position: fixed; bottom: 16px; left: 16px; z-index: 9998;
      width: 340px; max-width: calc(100vw - 24px);
      background: #ffffff; border-radius: 20px; overflow: hidden;
      border: 2px solid #0ea646; box-shadow: 0 24px 55px rgba(7, 19, 31, 0.35);
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-go-card.active { display: block; animation: cmGoUp 0.22s ease; }
    @keyframes cmGoUp { from { opacity: 0; transform: translateY(14px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

    .cm-go-top {
      background: linear-gradient(135deg, #07131f, #064e3b);
      color: #fff; padding: 10px 13px; display: flex; justify-content: space-between; align-items: center; gap: 8px;
    }
    .cm-go-top-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .cm-go-mini-pic { width: 38px; height: 38px; border-radius: 50%; overflow: hidden; border: 2px solid #1fd161; flex-shrink: 0; }
    .cm-go-title { font-size: 13.5px; font-weight: 800; color: #fff; line-height: 1.15; }
    .cm-go-sub { font-size: 11px; font-weight: 600; color: #6ee7b7; }
    .cm-go-top-right { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
    .cm-go-timer { background: rgba(16, 185, 129, 0.22); border: 1px solid #10b981; color: #ecfdf5; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 50px; font-variant-numeric: tabular-nums; }
    .cm-go-x { background: none; border: none; color: #cbd5e1; font-size: 20px; cursor: pointer; line-height: 1; padding: 2px; }

    .cm-go-stage { width: 100%; height: 198px; overflow: hidden; background: #ecfdf5; border-bottom: 1px solid #d1fae5; }
    .cm-go-speaking .cm-go-mouth { transform-origin: 160px 104px; animation: cmGoTalk 0.22s ease-in-out infinite alternate; }
    .cm-go-speaking .cm-go-laptop-glow { animation: cmGoLap 0.6s ease-in-out infinite alternate; }
    @keyframes cmGoTalk { 0% { transform: scaleY(0.7); } 100% { transform: scaleY(1.65); } }
    @keyframes cmGoLap { 0% { opacity: 0.5; } 100% { opacity: 1; } }

    .cm-go-body { padding: 12px; background: #f0fdf4; }
    .cm-go-caption {
      background: #fff; border: 1.5px solid #bbf7d0; border-radius: 13px; padding: 11px 13px;
      font-size: 13px; font-weight: 600; color: #07131f; line-height: 1.48;
      min-height: 62px; max-height: 100px; overflow-y: auto; margin-bottom: 10px;
      box-shadow: 0 3px 10px rgba(14, 166, 70, 0.06);
    }
    .cm-go-live-bar {
      font-size: 11.5px; color: #065f46; font-weight: 700; margin-bottom: 8px;
      display: flex; align-items: center; justify-content: space-between;
    }
    .cm-go-btns { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 8px; }
    .cm-go-btn-talk {
      background: linear-gradient(135deg, #0ea646, #059669); color: #fff; border: none; border-radius: 10px;
      padding: 9px 10px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px;
      box-shadow: 0 5px 14px rgba(14, 166, 70, 0.28);
    }
    .cm-go-btn-talk.listening { background: linear-gradient(135deg, #ef4444, #dc2626); animation: cmGoPulse 1.1s infinite; }
    .cm-go-btn-talk.thinking { background: #07131f; color: #6ee7b7; }
    @keyframes cmGoPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.38); } 50% { box-shadow: 0 0 0 7px rgba(239,68,68,0); } }
    .cm-go-btn-end {
      background: #fff; color: #dc2626; border: 1.5px solid #fecaca; border-radius: 10px;
      padding: 9px 10px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px;
    }
    .cm-go-btn-end:hover { background: #fee2e2; }

    .cm-go-foot-note {
      display: flex; justify-content: space-between; align-items: center; margin-top: 8px;
      font-size: 10.5px; color: #475569;
    }
    .cm-go-type-link { background: none; border: none; color: #059669; font-size: 10.5px; font-weight: 700; cursor: pointer; text-decoration: underline; }
    .cm-go-type-row { display: none; gap: 6px; margin-top: 8px; }
    .cm-go-type-row.show { display: flex; }
    .cm-go-type-row input { flex: 1; padding: 7px 10px; border: 1px solid #86efac; border-radius: 8px; font-size: 12px; background: #fff; outline: none; }
    .cm-go-type-row button { background: #0ea646; color: #fff; border: none; padding: 0 12px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 12px; }

    .cm-ai-main-banner {
      display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
      background: linear-gradient(135deg, #ecfdf5, #f0fdf4); border: 1.5px solid #10b981; border-radius: 12px; padding: 10px 14px;
      margin-bottom: 14px; font-size: 13px; color: #064e3b;
    }
    .cm-ai-clear-btn {
      background: #0ea646; color: #fff; border: none; padding: 6px 14px;
      border-radius: 50px; font-size: 12px; font-weight: 700; cursor: pointer;
    }

    .cm-go-minibar {
      display: none; position: fixed; bottom: 76px; left: 10px; z-index: 9999;
      background: linear-gradient(135deg, #07131f, #064e3b); color: #fff; padding: 7px 12px; border-radius: 50px;
      align-items: center; gap: 8px; border: 2px solid #1fd161; box-shadow: 0 10px 25px rgba(0,0,0,0.3);
    }
    .cm-go-minibar.active { display: flex; }

    @media (max-width: 768px) {
      .cm-go-launcher { bottom: 78px; left: 12px; gap: 8px; }
      .cm-go-ava-btn { width: 66px; height: 66px; }
      .cm-go-bubble { max-width: calc(100vw - 108px); font-size: 11.5px; }
      .cm-go-card { left: 10px; bottom: 72px; width: calc(100vw - 20px); max-width: 340px; }
      .cm-go-stage { height: 170px; }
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

  let isCallActive = false, isSpeaking = false, isListening = false, isThinking = false;
  let callSec = 0, callTimerId = null, loadWatchdog = null, speakWatchdog = null;
  let listenScheduleTimer = null;

  // Groq Whisper + VAD স্টেট
  let useWhisperMode = true;
  let micStream = null, audioCtx = null, analyserNode = null, mediaRecorder = null;
  let vadInterval = null, recChunks = [], recMimeType = "";
  let vadHasSpoken = false, vadSpeechFrames = 0, vadLastSpeechTime = 0, vadStartTime = 0, vadNoiseFloor = 0.018;
  let isTranscribing = false;

  // Fallback Browser SpeechRecognition স্টেট
  let recInstance = null, silenceTimer = null;
  let currentAccumulatedSpeech = "", lastInterimSpeech = "";

  let chatHistory = [], lastShownProducts = [], lastActiveProductId = "", aiMainFilter = null;
  let lastShownSignature = "", lastBotSpokenText = "";

  function getProductsSafe() {
    return (typeof storeData !== "undefined" && Array.isArray(storeData.products)) ? storeData.products : [];
  }

  function getCategoriesSafe() {
    return (typeof storeData !== "undefined" && Array.isArray(storeData.categories)) ? storeData.categories : [];
  }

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
          lastShownSignature = "";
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

  function removeAiMainBanner() { document.getElementById("cmAiMainBanner")?.remove(); }

  function normalizeSortMode(s) {
    const v = String(s || "").toLowerCase();
    if (v === "low" || v === "price_asc") return "low";
    if (v === "high" || v === "price_desc") return "high";
    if (v === "newest") return "newest";
    return "";
  }

  function showResultsOnMainPage(ids, label, sortMode = "") {
    if (!ids || !ids.length) return;
    const normSort = normalizeSortMode(sortMode);
    const sig = ids.join(",") + "|" + normSort;
    if (sig === lastShownSignature) return;
    lastShownSignature = sig;

    hookMainStoreRenderer();
    aiMainFilter = { ids, label };
    const sortEl = document.getElementById("sortSelect");
    if (sortEl && normSort) sortEl.value = normSort;
    if (typeof window.renderProducts === "function") window.renderProducts();
    document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function injectUI() {
    hookMainStoreRenderer();
    if (!document.getElementById("cmGoCss")) {
      const st = document.createElement("style");
      st.id = "cmGoCss"; st.textContent = CSS;
      document.head.appendChild(st);
    }

    if (!document.getElementById("cmShopLauncher")) {
      const w = document.createElement("div");
      w.id = "cmShopLauncher"; w.className = "cm-go-launcher";
      w.innerHTML = `
        <div class="cm-go-ava-btn" id="cmGoLaunchBtn" title="চিত্রাকে কল করুন">
          <div class="cm-go-ava-inner">${MINI_CHITRA_SVG}</div>
          <span class="cm-go-online"></span>
        </div>
        <div class="cm-go-bubble" id="cmGoBubble">
          <button type="button" class="cm-go-bclose" id="cmGoBubbleClose">&times;</button>
          <div style="color:#0ea646;font-size:10.5px;font-weight:800"><i class="fa-solid fa-headset"></i> CHITRO AI DESK</div>
          <div>আমাকে কল করুন, আমি আপনাকে সাহায্য করতে পারি!</div>
        </div>`;
      document.body.appendChild(w);
    }

    if (!document.getElementById("cmShopAssistCard")) {
      const c = document.createElement("div");
      c.id = "cmShopAssistCard"; c.className = "cm-go-card";
      c.innerHTML = `
        <div class="cm-go-top">
          <div class="cm-go-top-left">
            <div class="cm-go-mini-pic">${MINI_CHITRA_SVG}</div>
            <div><div class="cm-go-title">Chitra • Help Desk</div><div class="cm-go-sub" id="cmGoStatusSub">Connecting...</div></div>
          </div>
          <div class="cm-go-top-right">
            <span class="cm-go-timer" id="cmGoTimer">0:00</span>
            <button type="button" class="cm-go-x" id="cmGoCloseX" title="ছোট করুন">&times;</button>
          </div>
        </div>
        <div class="cm-go-stage" id="cmGoStage">${OFFICE_SCENE_SVG}</div>
        <div class="cm-go-body">
          <div class="cm-go-caption" id="cmGoCaption">${SALAM_GREETING}</div>
          <div class="cm-go-live-bar" id="cmGoLiveBar">
            <span id="cmMicStatusText">🔇 স্পিকার চালু (মাইক বন্ধ)</span>
            <span id="cmSpeechIndicator" style="color:#0ea646"></span>
          </div>
          <div class="cm-go-btns">
            <button type="button" class="cm-go-btn-talk" id="cmGoBtnTalk"><i class="fa-solid fa-stop"></i> Stop talking</button>
            <button type="button" class="cm-go-btn-end" id="cmGoBtnEnd"><i class="fa-solid fa-phone-slash"></i> End call</button>
          </div>
          <div class="cm-go-foot-note">
            <span>CHITRO MART BD • অটো ভয়েস</span>
            <button type="button" class="cm-go-type-link" id="cmGoToggleType">লিখে বলুন</button>
          </div>
          <form class="cm-go-type-row" id="cmGoTypeForm">
            <input type="text" id="cmGoTypeInp" placeholder="যেমন: T800 Ultra বা ঘড়ি...">
            <button type="submit">পাঠান</button>
          </form>
        </div>`;
      document.body.appendChild(c);
    }

    if (!document.getElementById("cmSaMiniBar")) {
      const mb = document.createElement("div");
      mb.id = "cmSaMiniBar"; mb.className = "cm-go-minibar";
      mb.innerHTML = `<div style="width:28px;height:28px;border-radius:50%;overflow:hidden">${MINI_CHITRA_SVG}</div><span style="font-size:11.5px;font-weight:700;cursor:pointer" id="cmGoMiniOpen">📞 চিত্রা শুনছে... বলুন</span><button type="button" onclick="window.__cmEndFastCall()" style="background:#ef4444;color:#fff;border:none;border-radius:50px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer">End</button>`;
      document.body.appendChild(mb);
    }

    document.getElementById("cmGoLaunchBtn").onclick = startShopCall;
    document.getElementById("cmGoBubble").onclick = (e) => { if (e.target.id !== "cmGoBubbleClose") startShopCall(); };
    document.getElementById("cmGoBubbleClose").onclick = (e) => { e.stopPropagation(); document.getElementById("cmGoBubble").style.display = "none"; };
    document.getElementById("cmGoCloseX").onclick = minimizeShopCard;
    document.getElementById("cmGoMiniOpen").onclick = expandShopCard;
    document.getElementById("cmGoBtnEnd").onclick = endShopCall;
    window.__cmEndFastCall = endShopCall;

    document.getElementById("cmGoToggleType").onclick = () => {
      document.getElementById("cmGoTypeForm").classList.toggle("show");
      document.getElementById("cmGoTypeInp").focus();
    };
    document.getElementById("cmGoTypeForm").onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById("cmGoTypeInp"), v = (inp.value || "").trim();
      if (!v || isThinking) return;
      inp.value = "";
      stopAllListening();
      processCustomerQueryInstant(v);
    };

    document.getElementById("cmGoBtnTalk").onclick = () => {
      if (isSpeaking) {
        stopAudioPlayback();
        scheduleNextListening(180);
      } else if (isListening && useWhisperMode && vadHasSpoken) {
        finishVadAndTranscribe();
      } else if (isListening && (currentAccumulatedSpeech + lastInterimSpeech).trim()) {
        clearTimeout(silenceTimer);
        const finalTxt = (currentAccumulatedSpeech + lastInterimSpeech).trim();
        currentAccumulatedSpeech = "";
        lastInterimSpeech = "";
        stopAllListening();
        processCustomerQueryInstant(finalTxt);
      } else if (!isThinking && !isTranscribing) {
        startAutoListeningLoop();
      }
    };
  }

  async function initMicForWhisper() {
    if (micStream && micStream.active) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      return false;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
      if (audioCtx.state === "suspended") await audioCtx.resume();
      const src = audioCtx.createMediaStreamSource(micStream);
      analyserNode = audioCtx.createAnalyser();
      analyserNode.fftSize = 1024;
      src.connect(analyserNode);

      const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
      recMimeType = types.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
      return true;
    } catch (err) {
      if (err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
        setCaption("মাইক্রোফোন পারমিশন নেই—দয়া করে নিচের বক্সে লিখে পাঠান।");
        document.getElementById("cmGoTypeForm")?.classList.add("show");
      }
      return false;
    }
  }

  function releaseMicResources() {
    stopAllListening();
    if (micStream) {
      try { micStream.getTracks().forEach(t => t.stop()); } catch {}
      micStream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
      analyserNode = null;
    }
  }

  function startShopCall() {
    isCallActive = true;
    callSec = 0;
    clearInterval(callTimerId);
    document.getElementById("cmGoTimer").textContent = "0:00";
    callTimerId = setInterval(() => {
      callSec++;
      const tEl = document.getElementById("cmGoTimer");
      if (tEl) tEl.textContent = `${Math.floor(callSec / 60)}:${String(callSec % 60).padStart(2, "0")}`;
    }, 1000);

    document.getElementById("cmShopLauncher").style.display = "none";
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopAssistCard").classList.add("active");

    // কল শুরুতেই মাইক প্রি-ওয়ার্ম করে রাখি যাতে পরে ০ সেকেন্ডে শোনা যায়
    if (useWhisperMode) initMicForWhisper();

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
    isThinking = false;
    isTranscribing = false;
    clearInterval(callTimerId);
    clearTimeout(listenScheduleTimer);
    stopAudioPlayback();
    releaseMicResources();
    document.getElementById("cmShopAssistCard").classList.remove("active");
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopLauncher").style.display = "flex";
  }

  function setCaption(txt) {
    const el = document.getElementById("cmGoCaption");
    if (el) el.textContent = txt;
  }

  function setUiState(state) {
    const sub = document.getElementById("cmGoStatusSub");
    const btn = document.getElementById("cmGoBtnTalk");
    const stage = document.getElementById("cmGoStage");
    const ind = document.getElementById("cmSpeechIndicator");
    const micTxt = document.getElementById("cmMicStatusText");
    if (stage) stage.classList.toggle("cm-go-speaking", state === "speaking");
    if (!sub || !btn) return;

    if (state === "speaking") {
      sub.textContent = "Speaking...";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop talking';
      if (ind) ind.textContent = "";
      if (micTxt) micTxt.innerHTML = '🔇 স্পিকার চালু (মাইক বন্ধ)';
    } else if (state === "listening") {
      sub.textContent = "Listening... বলুন!";
      btn.className = "cm-go-btn-talk listening";
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> বলা শেষ হলে পাঠান';
      if (ind) ind.textContent = "● শুনছি...";
      if (micTxt) micTxt.innerHTML = '🔴 মাইক সক্রিয় (পুরো কথা বলুন)';
    } else if (state === "thinking") {
      sub.textContent = "Processing...";
      btn.className = "cm-go-btn-talk thinking";
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> দেখছি...';
      if (ind) ind.textContent = "";
      if (micTxt) micTxt.innerHTML = '⚡ প্রসেস হচ্ছে...';
    } else {
      sub.textContent = "Ready";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-microphone"></i> কথা বলুন';
      if (ind) ind.textContent = "";
      if (micTxt) micTxt.innerHTML = 'কথা বলতে প্রস্তুত';
    }
  }

  function stopAudioPlayback() {
    isSpeaking = false;
    clearTimeout(loadWatchdog);
    clearTimeout(speakWatchdog);
    chitraAudio.onplaying = null;
    chitraAudio.onended = null;
    chitraAudio.onerror = null;
    try {
      chitraAudio.pause();
      chitraAudio.removeAttribute("src");
      chitraAudio.load();
    } catch {}
  }

  function speakCuteVoice(text) {
    stopAllListening();
    stopAudioPlayback();

    const clean = String(text || "").replace(/<[^>]*>/g, " ").replace(/[*_#`~]/g, "").replace(/\s+/g, " ").trim();
    if (!clean || !isCallActive) {
      if (isCallActive) scheduleNextListening(220);
      return;
    }

    isSpeaking = true;
    lastBotSpokenText = clean.toLowerCase();
    setUiState("speaking");

    const done = () => {
      if (!isSpeaking) return;
      stopAudioPlayback();
      if (isCallActive && !isThinking && !isTranscribing) {
        scheduleNextListening(250);
      }
    };

    chitraAudio.onplaying = () => {
      clearTimeout(loadWatchdog);
      clearTimeout(speakWatchdog);
      const durMs = (Number.isFinite(chitraAudio.duration) && chitraAudio.duration > 0)
        ? Math.ceil(chitraAudio.duration * 1000) + 1200
        : Math.min(13000, Math.max(3500, clean.length * 125));
      speakWatchdog = setTimeout(done, durMs);
    };
    chitraAudio.onended = done;
    chitraAudio.onerror = done;

    loadWatchdog = setTimeout(done, 8500);
    chitraAudio.src = `/api/chatbot?tts=${encodeURIComponent(clean)}`;
    const p = chitraAudio.play();
    if (p && p.catch) p.catch(done);
  }

  function scheduleNextListening(delayMs = 250) {
    clearTimeout(listenScheduleTimer);
    listenScheduleTimer = setTimeout(() => {
      if (isCallActive && !isSpeaking && !isThinking && !isListening && !isTranscribing) {
        startAutoListeningLoop();
      }
    }, delayMs);
  }

  function stopVadListening() {
    clearInterval(vadInterval);
    vadInterval = null;
    if (mediaRecorder) {
      try {
        mediaRecorder.ondataavailable = null;
        mediaRecorder.onstop = null;
        if (mediaRecorder.state !== "inactive") mediaRecorder.stop();
      } catch {}
      mediaRecorder = null;
    }
    recChunks = [];
    vadHasSpoken = false;
    vadSpeechFrames = 0;
  }

  function stopBrowserSr() {
    clearTimeout(silenceTimer);
    if (recInstance) {
      try {
        recInstance.onresult = null;
        recInstance.onerror = null;
        recInstance.onend = null;
        recInstance.abort();
      } catch {}
      recInstance = null;
    }
  }

  function stopAllListening() {
    isListening = false;
    clearTimeout(listenScheduleTimer);
    stopVadListening();
    stopBrowserSr();
  }

  async function startAutoListeningLoop() {
    if (!isCallActive || isSpeaking || isThinking || isListening || isTranscribing) return;

    if (useWhisperMode) {
      const ok = await initMicForWhisper();
      if (ok && isCallActive && !isSpeaking && !isThinking) {
        startVadRecording();
        return;
      }
      useWhisperMode = false;
    }

    startBrowserSpeechRecognition();
  }

  function startVadRecording() {
    stopAllListening();
    if (!micStream || !analyserNode || !isCallActive) return;

    try {
      mediaRecorder = recMimeType
        ? new MediaRecorder(micStream, { mimeType: recMimeType })
        : new MediaRecorder(micStream);
    } catch {
      useWhisperMode = false;
      startBrowserSpeechRecognition();
      return;
    }

    recChunks = [];
    vadHasSpoken = false;
    vadSpeechFrames = 0;
    vadStartTime = Date.now();
    vadLastSpeechTime = Date.now();
    vadNoiseFloor = 0.018;
    let calibSamples = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recChunks.push(e.data);
    };

    mediaRecorder.start(200);
    isListening = true;
    setUiState("listening");

    const dataArr = new Uint8Array(analyserNode.fftSize);
    vadInterval = setInterval(() => {
      if (!isListening || !isCallActive || isSpeaking || isThinking) {
        stopVadListening();
        return;
      }

      analyserNode.getByteTimeDomainData(dataArr);
      let sum = 0;
      for (let i = 0; i < dataArr.length; i++) {
        const v = (dataArr[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / dataArr.length);
      const now = Date.now();

      // প্রথম ১৮০ms ঘরের নয়েজ লেভেল মেপে নেয়
      if (calibSamples.length < 3) {
        calibSamples.push(rms);
        if (calibSamples.length === 3) {
          const avg = calibSamples.reduce((a, b) => a + b, 0) / 3;
          vadNoiseFloor = Math.min(0.055, Math.max(0.012, avg));
        }
        return;
      }

      const threshold = Math.max(0.022, vadNoiseFloor * 2.1);

      if (rms > threshold) {
        vadSpeechFrames++;
        vadLastSpeechTime = now;
        if (!vadHasSpoken && vadSpeechFrames >= 2) {
          vadHasSpoken = true;
          setCaption("শুনছি... আপনার কথা শেষ হলে একটু থামুন।");
        }
      } else if (!vadHasSpoken) {
        vadSpeechFrames = 0;
      }

      // কথা বলার পর ১.১৫ সেকেন্ড নীরব থাকলেই অথবা সর্বোচ্চ ১৪ সেকেন্ড হলে ট্রান্সক্রাইব করবে
      if (vadHasSpoken && (now - vadLastSpeechTime >= 1150 || now - vadStartTime >= 14000)) {
        finishVadAndTranscribe();
        return;
      }

      // ১২ সেকেন্ড কেউ কিছু না বললে বাফার ফ্রেশ করবে যাতে অডিও ভারী না হয়
      if (!vadHasSpoken && now - vadStartTime >= 12000) {
        stopVadListening();
        if (isCallActive && !isSpeaking && !isThinking) startVadRecording();
      }
    }, 60);
  }

  function finishVadAndTranscribe() {
    if (!mediaRecorder || isTranscribing) return;
    clearInterval(vadInterval);
    vadInterval = null;
    isListening = false;
    isTranscribing = true;
    setUiState("thinking");
    setCaption("কথা বুঝে নিচ্ছি...");

    const mr = mediaRecorder;
    const chunksRef = recChunks;
    const mime = mr.mimeType || recMimeType || "audio/webm";

    mediaRecorder = null;
    recChunks = [];
    vadHasSpoken = false;
    vadSpeechFrames = 0;

    mr.onstop = async () => {
      if (!isCallActive) { isTranscribing = false; return; }
      const blob = new Blob(chunksRef, { type: mime });
      if (blob.size < 800) {
        isTranscribing = false;
        scheduleNextListening(150);
        return;
      }

      const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
      const fd = new FormData();
      fd.append("audio", blob, `voice.${ext}`);

      try {
        const res = await fetch("/api/chatbot", { method: "POST", body: fd });
        const j = await res.json();
        isTranscribing = false;
        if (!isCallActive) return;

        if (j && j.noGroq) {
          // ব্যাকএন্ডে GROQ_API_KEY না পেলে ব্রাউজার স্পিচে সুইচ করবে
          useWhisperMode = false;
          scheduleNextListening(150);
          return;
        }

        const spokenText = String(j?.text || "").trim();
        if (spokenText.length >= 2) {
          processCustomerQueryInstant(spokenText);
        } else {
          scheduleNextListening(150);
        }
      } catch {
        isTranscribing = false;
        if (isCallActive) scheduleNextListening(250);
      }
    };

    try {
      if (mr.state !== "inactive") mr.stop();
      else mr.onstop();
    } catch {
      isTranscribing = false;
      if (isCallActive) scheduleNextListening(250);
    }
  }

  function startBrowserSpeechRecognition() {
    if (!isCallActive || isSpeaking || isThinking || isListening) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setUiState("idle");
      document.getElementById("cmGoTypeForm")?.classList.add("show");
      return;
    }

    stopBrowserSr();
    try {
      recInstance = new SR();
      recInstance.lang = "bn-BD";
      recInstance.continuous = true;
      recInstance.interimResults = true;

      isListening = true;
      setUiState("listening");
      currentAccumulatedSpeech = "";
      lastInterimSpeech = "";

      recInstance.onresult = (e) => {
        if (isSpeaking) return;
        let finalChunk = "", interimChunk = "";
        for (let i = e.resultIndex; i < e.results.length; ++i) {
          if (e.results[i].isFinal) finalChunk += e.results[i][0].transcript + " ";
          else interimChunk += e.results[i][0].transcript;
        }
        if (finalChunk) currentAccumulatedSpeech += finalChunk;
        lastInterimSpeech = interimChunk;
        const liveCaption = (currentAccumulatedSpeech + interimChunk).trim();

        if (liveCaption) {
          setCaption(`শুনছি: "${liveCaption}"`);
          clearTimeout(silenceTimer);
          silenceTimer = setTimeout(() => {
            const rawSpoken = (currentAccumulatedSpeech + lastInterimSpeech).trim();
            currentAccumulatedSpeech = "";
            lastInterimSpeech = "";
            if (rawSpoken.length >= 2) {
              stopBrowserSr();
              isListening = false;
              processCustomerQueryInstant(rawSpoken);
            }
          }, 1250);
        }
      };

      recInstance.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          stopBrowserSr();
          isListening = false;
          setUiState("idle");
          setCaption("মাইক্রোফোন পারমিশন নেই—নিচের বক্সে লিখে পাঠান।");
          document.getElementById("cmGoTypeForm")?.classList.add("show");
        }
      };

      recInstance.onend = () => {
        isListening = false;
        recInstance = null;
        const pendingTxt = (currentAccumulatedSpeech + lastInterimSpeech).trim();
        currentAccumulatedSpeech = "";
        lastInterimSpeech = "";
        if (pendingTxt.length >= 2 && !isSpeaking && !isThinking && isCallActive) {
          processCustomerQueryInstant(pendingTxt);
        } else if (isCallActive && !isSpeaking && !isThinking) {
          scheduleNextListening(250);
        }
      };

      recInstance.start();
    } catch {
      isListening = false;
      recInstance = null;
      if (isCallActive && !isSpeaking && !isThinking) scheduleNextListening(600);
    }
  }

  function isEchoOfBotSpeech(query) {
    if (!lastBotSpokenText) return false;
    const q = String(query || "").trim().toLowerCase();
    if (!q) return false;
    if (lastBotSpokenText.includes(q) && q.length > 6) return true;
    const botTokens = lastBotSpokenText.split(/[\s,।?!.]+/).filter(t => t.length >= 3);
    const qTokens = q.split(/[\s,।?!.]+/).filter(t => t.length >= 3);
    if (qTokens.length > 0) {
      const overlap = qTokens.filter(t => botTokens.includes(t)).length;
      if (overlap / qTokens.length >= 0.75 && qTokens.length >= 3) return true;
    }
    return false;
  }

  function matchWord(haystack, kw) {
    const k = String(kw || "").trim().toLowerCase();
    if (!k) return false;
    if (/^[a-z0-9-]+$/i.test(k)) return new RegExp(`\\b${escRegex(k)}`, "i").test(haystack);
    return haystack.includes(k);
  }

  function correctSpellingFromCatalog(rawTokens) {
    const prods = getProductsSafe();
    const matchedKeywords = new Set();

    rawTokens.forEach(tok => {
      const t = tok.toLowerCase();
      for (const p of prods) {
        const pName = (p.name || "").toLowerCase();
        const pSku = (p.sku || "").toLowerCase();
        if (pName.includes(t) || pSku === t) matchedKeywords.add(t);
      }
      if (/t\s*800|800\s*ultra|টি\s*৮০০/i.test(t)) { matchedKeywords.add("t800"); matchedKeywords.add("ultra"); }
      if (/watch|ঘড়ি|ঘড়ি/i.test(t)) matchedKeywords.add("watch");
      if (/cooler|রেডিয়েটর/i.test(t)) matchedKeywords.add("cooler");
      if (/cx\s*02|cx2/i.test(t)) matchedKeywords.add("cx02");
      if (/hoodie|হুডি/i.test(t)) matchedKeywords.add("hoodie");
    });

    return Array.from(matchedKeywords);
  }

  function findAccurateProductsInstant(rawQuery, aiKeywords = [], maxPrice = 0) {
    const prods = getProductsSafe();
    if (!prods.length) return [];

    let norm = toEnDigits(rawQuery).toLowerCase();
    let extractedPriceNum = "";
    if (!maxPrice) {
      const pm = norm.match(/(\d{2,6})\s*(?:টাকার?|taka|tk|এর\s*মধ্যে|এর\s*নিচে|নিচে|মধ্যে)/i)
        || norm.match(/(?:under|below|max)\s*(\d{2,6})/i);
      if (pm) {
        maxPrice = Number(pm[1]);
        extractedPriceNum = pm[1];
      }
    }

    const stop = new Set(["আমাকে","একটা","একটি","দেখাও","দেখাবেন","দাও","দিবেন","আছে","নাকি","কত","দাম","ভালো","প্লিজ","ভাই","আপু","চিত্রা","চাই","কিনবো","অর্ডার","করবো","বিস্তারিত","ডিটেইলস","বলো","সম্পর্কে","এর","মধ্যে","নিচে","টাকা","টাকার","সব","প্রোডাক্ট","পণ্য","হ্যালো","আসসালামু","আলাইকুম"]);
    const rawTokens = norm
      .split(/[\s,।?!.]+/)
      .filter(t => t.length >= 2 && !stop.has(t) && t !== extractedPriceNum && !(/^\d{2,6}$/.test(t) && maxPrice > 0));

    const kwSet = new Set((aiKeywords || []).map(k => String(k).toLowerCase().trim()).filter(Boolean));
    if (!kwSet.size) {
      rawTokens.forEach(t => kwSet.add(t));
      correctSpellingFromCatalog(rawTokens).forEach(c => kwSet.add(c));
    }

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

      let score = 0, hitCount = 0;
      if (pSku && kwArr.some(k => pSku === k)) { score += 150; hitCount++; }

      for (const kw of kwArr) {
        if (matchWord(pName, kw)) { score += 25; hitCount++; }
        else if (matchWord(pCat, kw)) { score += 12; hitCount++; }
      }

      if (score > 0 || (maxPrice > 0 && !kwArr.length && price > 0)) {
        scored.push({ p, hitCount, score: score + hitCount * 30 });
      }
    }

    scored.sort((a, b) => (b.hitCount - a.hitCount) || (b.score - a.score));
    return scored.slice(0, 32).map(x => x.p);
  }

  function getOpenProductContext() {
    const detModal = document.getElementById("detailsModal");
    if (!detModal || !detModal.classList.contains("active")) return null;
    const title = detModal.querySelector(".details-title")?.textContent || "";
    const p = getProductsSafe().find(x => x.name === title || x.id === lastActiveProductId);
    return p ? { id: p.id, name: p.name, price: p.price, category: p.category, sizes: p.sizes || "", sku: p.sku || "" } : null;
  }

  /* ==================== ০-মিলিসেকেন্ড তাৎক্ষণিক অ্যাকশন ==================== */
  function runInstantOptimisticAction(query, instantMatched) {
    const q = query.toLowerCase();

    if (/বন্ধ|সরাও|ক্লোজ|কেটে|hide|close/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      return "CLOSE_MODAL";
    }
    if (/কার্ট\s*দেখাও|ব্যাগ\s*দেখাও|open\s*cart/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (window.innerWidth <= 768) minimizeShopCard();
      if (typeof openDrawer === "function") openDrawer("cartDrawer");
      return "OPEN_CART";
    }
    if (/উইশলিস্ট|পছন্দ\s*তালিকা|wishlist/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (window.innerWidth <= 768) minimizeShopCard();
      if (typeof openDrawer === "function") openDrawer("wishlistDrawer");
      return "OPEN_WISHLIST";
    }
    if (/হেল্প|সাপোর্ট|সহায়তা|help|support/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("help");
      return "OPEN_HELP";
    }
    if (/ডেলিভারি\s*পলিসি|শিপিং|shipping/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("shipping");
      return "OPEN_SHIPPING";
    }
    if (/রিটার্ন|রিফান্ড|ফেরত/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("return");
      return "OPEN_RETURN";
    }
    if (/আমাদের\s*সম্পর্কে|about/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("about");
      return "OPEN_ABOUT";
    }
    if (/সব\s*প্রোডাক্ট|সব\s*পণ্য|ফিল্টার\s*সরাও|reset/i.test(q)) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof resetFilter === "function") resetFilter();
      return "RESET_STORE";
    }

    // প্রোডাক্ট স্পষ্টভাবে ম্যাচ করলে সাথে সাথে স্ক্রিনে দেখিয়ে দেবে
    const isOrderOrDetail = /অর্ডার|কিনব|নিব|বিস্তারিত|ডিটেইলস|দাম\s*কত|ট্র্যাক/i.test(q);
    if (!isOrderOrDetail && instantMatched.length > 0) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      lastShownProducts = instantMatched.slice(0, 8);
      showResultsOnMainPage(instantMatched.map(p => p.id), query.slice(0, 26));
      return "SHOW_PRODUCTS";
    }
    return "";
  }

  /* ==================== অ্যাকশন প্রসেসিং ও এক্সিকিউশন ==================== */
  async function processCustomerQueryInstant(query) {
    stopAllListening();

    if (isEchoOfBotSpeech(query)) {
      scheduleNextListening(250);
      return;
    }

    isThinking = true;
    setUiState("thinking");
    setCaption(`আপনি বললেন: "${query}"`);

    const instantMatched = findAccurateProductsInstant(query);
    const optimisticDone = runInstantOptimisticAction(query, instantMatched);

    const categories = getCategoriesSafe().map(c => c.name);
    const s = typeof getSettings === "function" ? getSettings() : {};
    let dec = null;

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          history: chatHistory.slice(-4),
          candidates: instantMatched.slice(0, 12).map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            category: p.category,
            sku: p.sku || ""
          })),
          categories,
          lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name, price: p.price })),
          currentProduct: getOpenProductContext(),
          settings: { dhakaCharge: s.dhakaCharge || 70, outsideCharge: s.outsideCharge || 130 }
        })
      });
      const j = await res.json();
      if (j && j.ok && j.result) dec = j.result;
    } catch {}

    isThinking = false;
    if (!isCallActive) return;

    if (!dec) {
      if (optimisticDone === "CLOSE_MODAL") dec = { reply_bn: "ঠিক আছে, পপআপটি বন্ধ করে দিয়েছি।", action: "CLOSE_MODAL" };
      else if (optimisticDone === "OPEN_HELP") dec = { reply_bn: "হেল্প সেন্টার ওপেন করে দিয়েছি।", action: "OPEN_HELP" };
      else if (/whatsapp|হোয়াটসঅ্যাপ|কথা\s*বলব/i.test(query)) dec = { reply_bn: "সরাসরি WhatsApp চ্যাট ওপেন করে দিয়েছি।", action: "OPEN_WHATSAPP" };
      else dec = {
        reply_bn: instantMatched.length ? "আপনার জন্য সেরা পণ্যগুলো মেইন পেজে সাজিয়ে দিয়েছি।" : "দুঃখিত, এই নামে কোনো পণ্য খুঁজে পাইনি। অন্য কোনো নাম বলুন।",
        action: instantMatched.length ? "SHOW_PRODUCTS" : "NONE"
      };
    }

    let reply = String(dec.reply_bn || "দেখুন, আপনার সামনে দিয়েছি।");
    const action = String(dec.action || "NONE").toUpperCase();

    if (action !== optimisticDone && (action === "SHOW_PRODUCTS" || action === "FILTER_CATEGORY" || action === "RESET_STORE" || action === "CLOSE_MODAL")) {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
    }

    const resolveTarget = () => {
      const ord = Number(dec.ordinal || 0);
      if (ord >= 1 && lastShownProducts[ord - 1]) return lastShownProducts[ord - 1];
      if (instantMatched.length > 0) return instantMatched[0];
      const cur = getOpenProductContext();
      if (cur) return getProductsSafe().find(x => x.id === cur.id) || null;
      return lastShownProducts[0] || null;
    };

    if (action === "SHOW_PRODUCTS") {
      const aiKw = Array.isArray(dec.search_keywords) ? dec.search_keywords : [];
      const maxP = Number(dec.max_price || 0);
      const aiMatched = (aiKw.length || maxP > 0)
        ? findAccurateProductsInstant(query, aiKw, maxP)
        : instantMatched;
      const finalMatched = aiMatched.length ? aiMatched : instantMatched;

      if (finalMatched.length > 0) {
        lastShownProducts = finalMatched.slice(0, 8);
        const label = String(dec.search_label || query).slice(0, 26);
        showResultsOnMainPage(finalMatched.map(p => p.id), label, dec.sort || "");
      }
    } else if (action === "OPEN_DETAILS") {
      const tp = resolveTarget();
      if (tp && typeof openDetailsModal === "function") {
        lastActiveProductId = tp.id;
        if (typeof closeAllOverlays === "function") closeAllOverlays();
        if (window.innerWidth <= 768) minimizeShopCard();
        openDetailsModal(tp.id);
      }
    } else if (action === "OPEN_ORDER") {
      const tp = resolveTarget();
      if (tp && typeof openOrderModal === "function") {
        lastActiveProductId = tp.id;
        if (typeof closeAllOverlays === "function") closeAllOverlays();
        if (window.innerWidth <= 768) minimizeShopCard();
        openOrderModal(tp.id, dec.size || null);
        autoFillGeo(dec.district, dec.thana);
      }
    } else if (action === "ADD_TO_CART") {
      const tp = resolveTarget();
      if (tp && typeof addToCart === "function") {
        lastActiveProductId = tp.id;
        addToCart(tp.id, dec.size || "");
      }
    } else if (action === "FILTER_CATEGORY" && dec.category) {
      const vc = getCategoriesSafe().find(c => c.name.toLowerCase() === String(dec.category).toLowerCase());
      if (vc && typeof filterByCategory === "function") {
        filterByCategory(vc.name);
        lastShownProducts = getProductsSafe().filter(p => p.category === vc.name).slice(0, 8);
      }
    } else if (action === "RESET_STORE" && optimisticDone !== "RESET_STORE") {
      if (typeof resetFilter === "function") resetFilter();
    } else if (action === "CLOSE_MODAL" && optimisticDone !== "CLOSE_MODAL") {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
    } else if (action === "OPEN_HELP" && optimisticDone !== "OPEN_HELP") {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("help");
    } else if (action === "OPEN_ABOUT" && optimisticDone !== "OPEN_ABOUT") {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("about");
    } else if (action === "OPEN_SHIPPING" && optimisticDone !== "OPEN_SHIPPING") {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("shipping");
    } else if (action === "OPEN_RETURN" && optimisticDone !== "OPEN_RETURN") {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (typeof openInfoModal === "function") openInfoModal("return");
    } else if (action === "TRACK_ORDER") {
      const info = await fetchLiveOrderVoice(dec.order_id || "");
      if (info) {
        reply = info.spoken;
        if (info.oid && typeof viewOrderTracking === "function") {
          if (typeof closeAllOverlays === "function") closeAllOverlays();
          if (window.innerWidth <= 768) minimizeShopCard();
          viewOrderTracking(info.oid);
        }
      }
    } else if (action === "OPEN_CART" && optimisticDone !== "OPEN_CART") {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (window.innerWidth <= 768) minimizeShopCard();
      if (typeof openDrawer === "function") openDrawer("cartDrawer");
    } else if (action === "OPEN_WISHLIST" && optimisticDone !== "OPEN_WISHLIST") {
      if (typeof closeAllOverlays === "function") closeAllOverlays();
      if (window.innerWidth <= 768) minimizeShopCard();
      if (typeof openDrawer === "function") openDrawer("wishlistDrawer");
    } else if (action === "OPEN_WHATSAPP") {
      const waEl = document.getElementById("floatWaBtn") || document.getElementById("waHelpHeaderBtn") || document.getElementById("navContactWa");
      const waUrl = waEl ? waEl.href : `https://wa.me/8801767068529?text=${encodeURIComponent("আসসালামু আলাইকুম! Chitro Mart BD থেকে সাহায্য চাচ্ছি।")}`;
      window.open(waUrl, "_blank", "noopener");
      reply = "সরাসরি WhatsApp চ্যাট ওপেন করে দিয়েছি!";
    }

    chatHistory.push({ role: "user", text: query });
    chatHistory.push({ role: "assistant", text: reply });
    if (chatHistory.length > 8) chatHistory = chatHistory.slice(-8);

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
        if (o) return { oid: o.orderId || oid, spoken: `আপনার অর্ডার ${o.orderId || oid} এখন ${o.status || "Pending"} অবস্থায় আছে। অবস্থান: ${o.currentLocation || "প্রসেসিং চলছে"}।` };
      } else if (typeof currentUser !== "undefined" && currentUser && currentUser.phone) {
        const all = (await (await fetch(`${FB_URL}/orders.json?t=${Date.now()}`)).json()) || {};
        const myL = Object.values(all).filter(x => x && x.customerPhone === currentUser.phone);
        const latest = myL[myL.length - 1];
        if (latest) return { oid: latest.orderId, spoken: `আপনার সর্বশেষ অর্ডার ${latest.orderId} এখন ${latest.status || "Pending"} অবস্থায় আছে। অবস্থান: ${latest.currentLocation || "প্রসেসিং চলছে"}।` };
        return { oid: "", spoken: "আপনার নম্বরে এখনো কোনো অর্ডার পাওয়া যায়নি।" };
      }
    } catch {}
    return null;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectUI);
  else injectUI();
})();
