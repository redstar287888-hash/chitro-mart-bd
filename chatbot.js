(function initChitroGreenOfficeAssistant() {
  if (window.__CM_GREEN_OFFICE_BOT__) return;
  window.__CM_GREEN_OFFICE_BOT__ = true;

  document.querySelectorAll('#cmAiFloatWidget, #cmAiChatModal, #cmAnimeWidget, #cmAnimeModal, #cmMiniCallBar, #cmShopLauncher, #cmShopAssistCard, #cmSaMiniBar').forEach(el => el.remove());

  const SALAM_GREETING = "আসসালামু আলাইকুম, আমি চিত্রো মার্ট বিডি থেকে চিত্রা বলছি। বলুন, আপনাকে কীভাবে সাহায্য করতে পারি?";

  // ১০০% নিজস্ব এমারেল্ড গ্রিন অফিস-ডেস্ক + স্মার্ট চশমা পরা কর্পোরেট চিত্রা SVG
  const OFFICE_SCENE_SVG = `
  <svg viewBox="0 0 320 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-label="Chitra Office AI Assistant">
    <defs>
      <linearGradient id="ofBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="60%" stop-color="#d1fae5"/><stop offset="100%" stop-color="#a7f3d0"/></linearGradient>
      <linearGradient id="ofWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#07131f"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
      <linearGradient id="ofHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
      <linearGradient id="ofDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>
    </defs>
    <!-- অফিস দেয়াল ও বড় গ্লাস জানালা -->
    <rect width="320" height="200" fill="url(#ofBg)"/>
    <rect x="14" y="14" width="110" height="108" rx="8" fill="url(#ofWin)" stroke="#10b981" stroke-width="2"/>
    <line x1="69" y1="14" x2="69" y2="122" stroke="#065f46" stroke-width="2"/>
    <line x1="14" y1="68" x2="124" y2="68" stroke="#065f46" stroke-width="2"/>
    <circle cx="96" cy="36" r="10" fill="#1fd161" opacity="0.22"/>
    <!-- অফিস ডিজিটাল বোর্ড (ডান পাশে) -->
    <rect x="196" y="18" width="110" height="62" rx="8" fill="#07131f" stroke="#0ea646" stroke-width="2"/>
    <text x="251" y="42" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1fd161" font-family="Poppins,Arial,sans-serif">CHITRO MART BD</text>
    <text x="251" y="57" text-anchor="middle" font-size="7.5" font-weight="600" fill="#fde68a" font-family="Poppins,Arial,sans-serif">24/7 AI HELP DESK</text>
    <circle cx="208" cy="30" r="3" fill="#10b981"/>
    <!-- ইনডোর অফিস প্ল্যান্ট -->
    <rect x="24" y="122" width="22" height="24" rx="4" fill="#065f46"/>
    <path d="M35 122 C24 106, 20 98, 28 95 C34 102, 35 112, 35 122 Z" fill="#10b981"/>
    <path d="M35 122 C46 104, 52 96, 43 92 C37 100, 35 112, 35 122 Z" fill="#059669"/>
    <path d="M35 122 C31 98, 35 84, 39 98 Z" fill="#34d399"/>

    <!-- স্মার্ট কর্পোরেট চিত্রা (গ্রিন ব্লেজার, চশমা, ব্লুটুথ ইয়ারপিস) -->
    <ellipse cx="160" cy="76" rx="35" ry="38" fill="url(#ofHair)"/>
    <path d="M126 84 C122 122, 134 138, 140 138 L180 138 C186 138, 198 122, 194 84 Z" fill="url(#ofHair)"/>
    <!-- কর্পোরেট গ্রিন ব্লেজার ও সাদা শার্ট -->
    <path d="M112 162 C116 128, 138 122, 160 122 C182 122, 204 128, 208 162 Z" fill="#065f46"/>
    <path d="M145 122 L160 146 L175 122 Z" fill="#ffffff"/>
    <path d="M156 132 L160 148 L164 132 L160 128 Z" fill="#0ea646"/>
    <!-- গোল্ড ল্যাপেল ব্যাজ -->
    <circle cx="182" cy="139" r="4" fill="#f59e0b" stroke="#fff" stroke-width="1"/>
    <!-- গলা ও মুখ -->
    <rect x="153" y="109" width="14" height="15" rx="6" fill="#fed7aa"/>
    <path d="M132 82 C132 56, 188 56, 188 82 C188 106, 174 117, 160 117 C146 117, 132 106, 132 82 Z" fill="#ffedd5"/>
    <!-- স্মার্ট কর্পোরেট ওয়্যারলেস মাইক -->
    <rect x="186" y="80" width="5" height="12" rx="2.5" fill="#0ea646"/>
    <path d="M188 90 C186 101, 176 104, 166 103" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
    <circle cx="166" cy="103" r="2.3" fill="#10b981"/>
    <!-- চোখ + স্মার্ট চশমা -->
    <ellipse cx="147" cy="84" rx="5.8" ry="7.2" fill="#fff"/>
    <ellipse cx="147.5" cy="84.5" rx="4.2" ry="5.5" fill="#0f172a"/>
    <circle cx="145.5" cy="82" r="1.7" fill="#fff"/>
    <ellipse cx="173" cy="84" rx="5.8" ry="7.2" fill="#fff"/>
    <ellipse cx="172.5" cy="84.5" rx="4.2" ry="5.5" fill="#0f172a"/>
    <circle cx="170.5" cy="82" r="1.7" fill="#fff"/>
    <!-- আধুনিক পাতলা চশমা -->
    <rect x="137" y="77" width="19" height="14" rx="5" fill="rgba(16,185,129,0.08)" stroke="#0f172a" stroke-width="1.8"/>
    <rect x="164" y="77" width="19" height="14" rx="5" fill="rgba(16,185,129,0.08)" stroke="#0f172a" stroke-width="1.8"/>
    <line x1="156" y1="83" x2="164" y2="83" stroke="#0f172a" stroke-width="1.8"/>
    <!-- ব্লাশ ও হাসি -->
    <ellipse cx="140" cy="95" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.4"/>
    <ellipse cx="180" cy="95" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.4"/>
    <path class="cm-go-mouth" d="M155 103 Q160 108 165 103" fill="#f43f5e" stroke="#be123c" stroke-width="1.4" stroke-linecap="round"/>
    <!-- সামনের স্মার্ট চুল ও হেয়ারক্লিপ -->
    <path d="M130 78 C132 50, 188 50, 190 78 C182 64, 172 62, 166 74 C161 62, 154 64, 148 75 C142 63, 134 68, 130 78 Z" fill="url(#ofHair)"/>
    <rect x="174" y="61" width="10" height="3.5" rx="1.5" fill="#10b981"/>

    <!-- অফিস টেবিল (Executive Office Desk) -->
    <polygon points="0,152 320,152 320,200 0,200" fill="url(#ofDesk)"/>
    <rect x="0" y="152" width="320" height="5" fill="#0ea646"/>
    <!-- টেবিলের ওপর ল্যাপটপ -->
    <polygon points="105,174 148,174 143,144 100,144" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="124" cy="159" r="4" fill="#1fd161" class="cm-go-laptop-glow"/>
    <rect x="98" y="174" width="56" height="4" rx="2" fill="#475569"/>
    <!-- টেবিলের ওপর কফি মগ ও পেন হোল্ডার -->
    <rect x="262" y="155" width="16" height="19" rx="3" fill="#065f46"/>
    <path d="M278 160 C284 160, 284 169, 278 169" fill="none" stroke="#065f46" stroke-width="2.2"/>
    <rect x="44" y="156" width="14" height="18" rx="2" fill="#0f172a"/>
    <line x1="48" y1="156" x2="45" y2="145" stroke="#f59e0b" stroke-width="2"/>
    <line x1="53" y1="156" x2="55" y2="146" stroke="#10b981" stroke-width="2"/>
    <!-- অফিস টেবিল নেমপ্লেট -->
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

    /* CHITRO MART BD নিজস্ব গ্রিন অফিস-ডেস্ক কার্ড */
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
    .cm-go-btns { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 8px; }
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

  let isCallActive = false, isSpeaking = false, isRecording = false, isThinking = false;
  let callSec = 0, callTimerId = null, speakWatchdog = null;
  let micStream = null, mediaRecorder = null, audioChunks = [], audioCtx = null, vadInterval = null, speechRecFallback = null;
  let chatHistory = [], lastShownProducts = [], lastActiveProductId = "", aiMainFilter = null;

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
    if (titleEl) titleEl.textContent = `✨ চিত্রা খুঁজেছে: "${label}" (${count}টি)`;
    const sec = document.getElementById("products-section"), grid = document.getElementById("productContainer");
    if (!sec || !grid) return;
    let b = document.getElementById("cmAiMainBanner");
    if (!b) { b = document.createElement("div"); b.id = "cmAiMainBanner"; b.className = "cm-ai-main-banner"; sec.insertBefore(b, grid); }
    b.innerHTML = `<div><b>🤖 চিত্রা AI রেজাল্ট:</b> "${escSafe(label)}" — <b>${count}টি</b> পণ্য মেইন পেজে দেখানো হচ্ছে</div><button type="button" class="cm-ai-clear-btn" onclick="resetFilter()">✕ সব প্রোডাক্ট দেখুন</button>`;
  }

  function removeAiMainBanner() { document.getElementById("cmAiMainBanner")?.remove(); }

  function showResultsOnMainPage(ids, label, sortMode = "") {
    if (!ids || !ids.length) return;
    hookMainStoreRenderer();
    aiMainFilter = { ids, label };
    const sortEl = document.getElementById("sortSelect");
    if (sortEl && (sortMode === "low" || sortMode === "high" || sortMode === "newest")) sortEl.value = sortMode;
    window.renderProducts();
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
          <div class="cm-go-btns">
            <button type="button" class="cm-go-btn-talk" id="cmGoBtnTalk"><i class="fa-solid fa-stop"></i> Stop talking</button>
            <button type="button" class="cm-go-btn-end" id="cmGoBtnEnd"><i class="fa-solid fa-phone-slash"></i> End call</button>
          </div>
          <div class="cm-go-foot-note">
            <span>CHITRO MART BD • ভয়েস সেভ হয় না</span>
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
      mb.innerHTML = `<div style="width:28px;height:28px;border-radius:50%;overflow:hidden">${MINI_CHITRA_SVG}</div><span style="font-size:11.5px;font-weight:700;cursor:pointer" id="cmGoMiniOpen">📞 চিত্রা কল চলছে</span><button type="button" onclick="window.__cmEndGreenCall()" style="background:#ef4444;color:#fff;border:none;border-radius:50px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer">End</button>`;
      document.body.appendChild(mb);
    }

    document.getElementById("cmGoLaunchBtn").onclick = startShopCall;
    document.getElementById("cmGoBubble").onclick = (e) => { if (e.target.id !== "cmGoBubbleClose") startShopCall(); };
    document.getElementById("cmGoBubbleClose").onclick = (e) => { e.stopPropagation(); document.getElementById("cmGoBubble").style.display = "none"; };
    document.getElementById("cmGoCloseX").onclick = minimizeShopCard;
    document.getElementById("cmGoMiniOpen").onclick = expandShopCard;
    document.getElementById("cmGoBtnEnd").onclick = endShopCall;
    window.__cmEndGreenCall = endShopCall;

    document.getElementById("cmGoToggleType").onclick = () => {
      document.getElementById("cmGoTypeForm").classList.toggle("show");
      document.getElementById("cmGoTypeInp").focus();
    };
    document.getElementById("cmGoTypeForm").onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById("cmGoTypeInp"), v = (inp.value || "").trim();
      if (!v || isThinking) return;
      inp.value = "";
      stopAllMic();
      handleTypedQuery(v);
    };

    document.getElementById("cmGoBtnTalk").onclick = () => {
      if (isSpeaking) { stopAudioPlayback(); startSmartRecordingTurn(); }
      else if (isRecording) { finishRecordingAndSend(); }
      else if (!isThinking) { startSmartRecordingTurn(); }
    };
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
    const el = document.getElementById("cmGoCaption");
    if (el) el.textContent = txt;
  }

  function setUiState(state) {
    const sub = document.getElementById("cmGoStatusSub");
    const btn = document.getElementById("cmGoBtnTalk");
    const stage = document.getElementById("cmGoStage");
    if (stage) stage.classList.toggle("cm-go-speaking", state === "speaking");
    if (!sub || !btn) return;

    if (state === "speaking") {
      sub.textContent = "Speaking...";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop talking';
    } else if (state === "listening") {
      sub.textContent = "Listening... বলুন!";
      btn.className = "cm-go-btn-talk listening";
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> বলা শেষ (পাঠান)';
    } else if (state === "thinking") {
      sub.textContent = "Processing...";
      btn.className = "cm-go-btn-talk thinking";
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> খুঁজছি...';
    } else {
      sub.textContent = "Ready";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-microphone"></i> কথা বলুন';
    }
  }

  function stopAudioPlayback() {
    isSpeaking = false;
    clearTimeout(speakWatchdog);
    try { chitraAudio.pause(); chitraAudio.currentTime = 0; } catch (e) {}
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
    speakWatchdog = setTimeout(done, Math.min(12000, Math.max(3500, clean.length * 120)));
  }

  function stopAllMic(closeTracks = false) {
    isRecording = false;
    clearInterval(vadInterval); vadInterval = null;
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
      const recOpts = mimeType ? { mimeType, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 };
      mediaRecorder = new MediaRecorder(micStream, recOpts);
      isRecording = true;
      setUiState("listening");

      mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) audioChunks.push(ev.data); };
      mediaRecorder.onstop = async () => {
        clearInterval(vadInterval); vadInterval = null;
        isRecording = false;
        const blob = new Blob(audioChunks, { type: mediaRecorder?.mimeType || "audio/webm" });
        audioChunks = [];
        if (!isCallActive) return;
        if (blob.size < 1200) {
          setCaption("শুনতে পাইনি! আবার বলুন বা 'কথা বলুন' চাপুন।");
          setUiState("idle");
          return;
        }
        await sendSingleShotAudio(blob);
      };

      mediaRecorder.start(200);

      if (!audioCtx || audioCtx.state === "closed") {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") await audioCtx.resume();
      const src = audioCtx.createMediaStreamSource(micStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      const dataArr = new Uint8Array(analyser.frequencyBinCount);

      let hasSpoken = false, speechFrames = 0, silenceStart = 0;
      const startedAt = Date.now();

      vadInterval = setInterval(() => {
        if (!isRecording || !isCallActive) { clearInterval(vadInterval); return; }
        analyser.getByteFrequencyData(dataArr);
        let sum = 0;
        for (let i = 0; i < dataArr.length; i++) sum += dataArr[i];
        const avg = sum / dataArr.length;

        if (avg > 14) {
          speechFrames++;
          if (speechFrames >= 2) hasSpoken = true;
          silenceStart = Date.now();
        } else if (hasSpoken && (Date.now() - silenceStart > 950)) {
          finishRecordingAndSend(); // কথা শেষ হওয়ার ০.৯৫ সেকেন্ড পরেই সাথে সাথে পাঠাবে!
        } else if (Date.now() - startedAt > 12000) {
          stopAllMic(false);
          setUiState("idle");
        }
      }, 100);

    } catch (e) {
      startBrowserSpeechFallback();
    }
  }

  function finishRecordingAndSend() {
    clearInterval(vadInterval); vadInterval = null;
    if (mediaRecorder && mediaRecorder.state === "recording") {
      try { mediaRecorder.stop(); } catch (e) {}
    } else if (speechRecFallback) {
      try { speechRecFallback.stop(); } catch (e) {}
    }
  }

  function startBrowserSpeechFallback() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setUiState("idle"); document.getElementById("cmGoTypeForm")?.classList.add("show"); return; }
    stopAllMic(false);
    speechRecFallback = new SR();
    speechRecFallback.lang = "bn-BD";
    isRecording = true;
    setUiState("listening");
    speechRecFallback.onresult = (e) => {
      const txt = (e.results?.[0]?.[0]?.transcript || "").trim();
      stopAllMic(false);
      if (txt) handleTypedQuery(txt);
      else setUiState("idle");
    };
    speechRecFallback.onerror = () => { isRecording = false; setUiState("idle"); };
    speechRecFallback.onend = () => { isRecording = false; };
    try { speechRecFallback.start(); } catch (e) { setUiState("idle"); }
  }

  /* ==================== ফাস্ট ১-কল AI ইঞ্জিন ==================== */
  async function sendSingleShotAudio(blob) {
    isThinking = true;
    setUiState("thinking");
    setCaption("শুনছি ও খুঁজছি...");

    try {
      const dataUrl = await new Promise((res, rej) => {
        const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob);
      });
      const b64 = String(dataUrl).split(",")[1] || "";
      const categories = (typeof storeData !== "undefined" ? (storeData.categories || []).map(c => c.name) : []);
      const s = typeof getSettings === "function" ? getSettings() : {};

      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: b64,
          audioMime: blob.type || "audio/webm",
          history: chatHistory.slice(-4),
          categories,
          lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name, price: p.price })),
          currentProduct: getOpenProductContext(),
          settings: { dhakaCharge: s.dhakaCharge || 70, outsideCharge: s.outsideCharge || 130 }
        })
      });
      const j = await res.json();
      if (j && j.ok && j.result) {
        const dec = j.result;
        if (dec.unclear || !String(dec.heard_text || "").trim()) {
          isThinking = false;
          const m = "দুঃখিত, ঠিকমতো শুনতে পাইনি! আরেকবার বলুন।";
          setCaption(m); speakCuteVoice(m);
          return;
        }
        isThinking = false;
        await executeSingleShotDecision(dec.heard_text, dec);
        return;
      }
    } catch (e) {}

    isThinking = false;
    const errMsg = "দুঃখিত, বুঝতে অসুবিধা হয়েছে। আরেকবার বলুন।";
    setCaption(errMsg); speakCuteVoice(errMsg);
  }

  async function handleTypedQuery(query) {
    isThinking = true;
    setUiState("thinking");
    setCaption(`আপনি লিখেছেন: "${query}"`);

    const categories = (typeof storeData !== "undefined" ? (storeData.categories || []).map(c => c.name) : []);
    const s = typeof getSettings === "function" ? getSettings() : {};
    let dec = null;

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          history: chatHistory.slice(-4),
          categories,
          lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name, price: p.price })),
          currentProduct: getOpenProductContext(),
          settings: { dhakaCharge: s.dhakaCharge || 70, outsideCharge: s.outsideCharge || 130 }
        })
      });
      const j = await res.json();
      if (j && j.ok && j.result) dec = j.result;
    } catch (e) {}

    if (!dec) {
      const matched = findAccurateProducts(query);
      dec = {
        reply_bn: matched.length ? `আপনার জন্য ${matched.length}টি পণ্য মেইন পেজে দিয়েছি।` : "এই নামে কোনো পণ্য পাইনি।",
        action: matched.length ? "SHOW_PRODUCTS" : "NONE",
        search_keywords: [query],
        search_label: query
      };
    }

    isThinking = false;
    await executeSingleShotDecision(query, dec);
  }

  function matchWord(haystack, kw) {
    const k = String(kw || "").trim().toLowerCase();
    if (!k) return false;
    if (/^[a-z0-9-]+$/i.test(k)) return new RegExp(`\\b${escRegex(k)}`, "i").test(haystack);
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

    const kwSet = new Set((aiKeywords || []).map(k => String(k).toLowerCase().trim()).filter(Boolean));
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

      let score = 0, hitCount = 0;
      if (pSku && kwArr.some(k => pSku === k)) { score += 150; hitCount++; }

      for (const kw of kwArr) {
        if (matchWord(pName, kw)) { score += 20; hitCount++; }
        else if (matchWord(pCat, kw)) { score += 12; hitCount++; }
      }

      if (score > 0 || (maxPrice > 0 && !kwArr.length && price > 0)) {
        scored.push({ p, hitCount, score: score + hitCount * 25 });
      }
    }

    scored.sort((a, b) => (b.hitCount - a.hitCount) || (b.score - a.score));
    return scored.slice(0, 36).map(x => x.p);
  }

  function getOpenProductContext() {
    const detModal = document.getElementById("detailsModal");
    if (!detModal || !detModal.classList.contains("active")) return null;
    const title = detModal.querySelector(".details-title")?.textContent || "";
    const p = (storeData.products || []).find(x => x.name === title || x.id === lastActiveProductId);
    return p ? { id: p.id, name: p.name, price: p.price, category: p.category, sizes: p.sizes || "", sku: p.sku || "" } : null;
  }

  async function executeSingleShotDecision(userText, dec) {
    let reply = String(dec.reply_bn || "দেখুন, আপনার সামনে দিয়েছি।");
    const action = String(dec.action || "NONE").toUpperCase();

    const matched = findAccurateProducts(userText, dec.search_keywords || [], Number(dec.max_price) || 0);

    const resolveTargetProduct = () => {
      const ord = Number(dec.ordinal || 0);
      if (ord >= 1 && lastShownProducts[ord - 1]) return lastShownProducts[ord - 1];
      if (matched.length > 0) return matched[0];
      const cur = getOpenProductContext();
      if (cur) return (storeData.products || []).find(x => x.id === cur.id) || null;
      return lastShownProducts[0] || null;
    };

    if (action === "SHOW_PRODUCTS") {
      if (matched.length > 0) {
        lastShownProducts = matched.slice(0, 10);
        showResultsOnMainPage(matched.map(p => p.id), dec.search_label || userText.slice(0, 22), dec.sort || "");
      } else {
        reply = "দুঃখিত, এই নামে কোনো পণ্য খুঁজে পাইনি। অন্য কোনো পণ্যের নাম বলুন।";
      }
    } else if (action === "OPEN_DETAILS") {
      const tp = resolveTargetProduct();
      if (tp) {
        lastActiveProductId = tp.id;
        if (window.innerWidth <= 768) minimizeShopCard();
        openDetailsModal(tp.id);
      } else {
        reply = "দুঃখিত, কোন পণ্যটির ডিটেইলস খুলবো তা স্পষ্ট নয়—আরেকবার নাম বা নম্বর বলুন।";
      }
    } else if (action === "OPEN_ORDER") {
      const tp = resolveTargetProduct();
      if (tp) {
        lastActiveProductId = tp.id;
        if (window.innerWidth <= 768) minimizeShopCard();
        openOrderModal(tp.id, dec.size || null);
        autoFillGeo(dec.district, dec.thana);
      } else {
        reply = "অর্ডার করার জন্য আগে পণ্যের নাম বা নম্বর বলুন।";
      }
    } else if (action === "ADD_TO_CART") {
      const tp = resolveTargetProduct();
      if (tp) {
        lastActiveProductId = tp.id;
        addToCart(tp.id, dec.size || "");
      }
    } else if (action === "FILTER_CATEGORY" && dec.category) {
      const vc = (storeData.categories || []).find(c => c.name.toLowerCase() === String(dec.category).toLowerCase());
      if (vc) {
        filterByCategory(vc.name);
        lastShownProducts = (storeData.products || []).filter(p => p.category === vc.name).slice(0, 10);
      }
    } else if (action === "RESET_STORE") {
      resetFilter();
    } else if (action === "TRACK_ORDER") {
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

    chatHistory.push({ role: "user", text: userText });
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
    } catch (e) {}
    return null;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectUI);
  else injectUI();
})();
