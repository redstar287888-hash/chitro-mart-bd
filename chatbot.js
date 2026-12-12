(function initChitroAnimeVoiceAgent() {
  if (window.__CM_ANIME_BOT_LOADED__) return;
  window.__CM_ANIME_BOT_LOADED__ = true;

  // আগের কোনো পুরোনো ফ্লোটিং বট থাকলে পরিষ্কার করা
  document.querySelectorAll('#cmAiFloatWidget, #cmAiChatModal').forEach(el => el.remove());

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
    <!-- পেছনের চুল -->
    <path d="M22 65 C18 32, 40 16, 60 16 C80 16, 102 32, 98 65 C102 92, 92 108, 82 112 C72 104, 48 104, 38 112 C28 108, 18 92, 22 65 Z" fill="url(#cmAniHair)"/>
    <!-- জামা ও কলার -->
    <path d="M32 118 C36 96, 48 92, 60 92 C72 92, 84 96, 88 118 Z" fill="#ec4899"/>
    <path d="M47 93 L60 106 L73 93 Z" fill="#ffffff"/>
    <circle cx="60" cy="107" r="4" fill="#f59e0b"/>
    <!-- গলা ও মুখ -->
    <rect x="53" y="80" width="14" height="16" rx="6" fill="#fed7aa"/>
    <path d="M34 56 C34 36, 86 36, 86 56 C86 78, 72 88, 60 88 C48 88, 34 78, 34 56 Z" fill="#ffedd5"/>
    <!-- কান ও কিউট কল হেডসেট -->
    <circle cx="33" cy="60" r="5" fill="#fed7aa"/>
    <circle cx="87" cy="60" r="5" fill="#fed7aa"/>
    <path d="M29 58 C29 30, 91 30, 91 58" fill="none" stroke="#ec4899" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="25" y="52" width="8" height="15" rx="4" fill="#db2777"/>
    <rect x="87" y="52" width="8" height="15" rx="4" fill="#db2777"/>
    <path d="M89 65 C88 76, 78 78, 67 77" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
    <circle cx="66" cy="77" r="2.6" fill="#ec4899"/>
    <!-- বড় অ্যানিমে চোখ -->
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
    <!-- গাল লাল (Blush) ও মিষ্টি হাসি -->
    <ellipse cx="40" cy="67" rx="5" ry="2.6" fill="#fb7185" opacity="0.5"/>
    <ellipse cx="80" cy="67" rx="5" ry="2.6" fill="#fb7185" opacity="0.5"/>
    <circle cx="60" cy="65" r="1.1" fill="#ea580c" opacity="0.45"/>
    <path d="M55 72 Q60 77 65 72" fill="#f43f5e" stroke="#be123c" stroke-width="1.4" stroke-linecap="round"/>
    <!-- সামনের চুল (Bangs) -->
    <path d="M30 53 C30 25, 90 25, 90 53 C84 40, 76 37, 71 48 C67 36, 61 36, 59 47 C54 35, 46 37, 43 49 C38 38, 33 43, 30 53 Z" fill="url(#cmAniHair)"/>
    <path d="M40 34 Q60 27 80 34" fill="none" stroke="#818cf8" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
  </svg>`;

  const CSS = `
    .cm-anime-widget {
      position: fixed;
      bottom: 24px;
      left: 18px;
      z-index: 9992;
      display: flex;
      align-items: center;
      gap: 11px;
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-anime-avatar-wrap {
      position: relative;
      width: 78px;
      height: 78px;
      border-radius: 50%;
      padding: 3px;
      background: linear-gradient(135deg, #ec4899, #6366f1, #10b981);
      box-shadow: 0 12px 30px rgba(99, 102, 241, 0.45);
      cursor: pointer;
      flex-shrink: 0;
      animation: cmAnimeBounce 3.2s ease-in-out infinite;
      transition: transform 0.2s;
    }
    .cm-anime-avatar-wrap:hover { transform: scale(1.06); }
    @keyframes cmAnimeBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    .cm-anime-avatar-inner {
      width: 100%; height: 100%; border-radius: 50%; overflow: hidden;
      background: #fff; border: 2px solid #fff;
    }
    .cm-anime-online {
      position: absolute; top: 3px; right: 3px; width: 15px; height: 15px;
      background: #10b981; border: 2.5px solid #fff; border-radius: 50%;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.28);
    }
    .cm-anime-bubble {
      background: #ffffff;
      color: #0f172a;
      padding: 10px 30px 10px 15px;
      border-radius: 18px;
      font-size: 12.5px;
      font-weight: 700;
      line-height: 1.35;
      max-width: 245px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.2);
      border: 1.5px solid #f9a8d4;
      position: relative;
      cursor: pointer;
      animation: cmBubblePop 0.35s ease;
    }
    @keyframes cmBubblePop { from { opacity: 0; transform: translateX(-8px) scale(0.95); } to { opacity: 1; transform: translateX(0) scale(1); } }
    .cm-anime-bubble::before {
      content: ''; position: absolute; left: -7px; top: 50%; transform: translateY(-50%);
      border-width: 7px 7px 7px 0; border-style: solid;
      border-color: transparent #ffffff transparent transparent;
    }
    .cm-anime-bubble-close {
      position: absolute; top: 4px; right: 7px; background: none; border: none;
      color: #94a3b8; font-size: 15px; cursor: pointer; line-height: 1; padding: 2px;
    }
    .cm-anime-call-tag {
      display: inline-flex; align-items: center; gap: 5px; color: #059669;
      font-size: 11px; font-weight: 800; margin-bottom: 2px;
    }

    /* লাইভ কল পপআপ */
    .cm-anime-modal {
      display: none; position: fixed; bottom: 20px; left: 18px;
      width: 385px; max-width: calc(100vw - 24px); height: 525px; max-height: 82vh;
      background: #fff; border-radius: 22px; overflow: hidden;
      box-shadow: 0 28px 65px rgba(7, 19, 31, 0.38); border: 1px solid #e2e8f0;
      z-index: 9998; flex-direction: column;
    }
    .cm-anime-modal.active { display: flex; animation: cmModalUp 0.22s ease; }
    @keyframes cmModalUp { from { opacity: 0; transform: translateY(14px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

    .cm-anime-head {
      background: linear-gradient(135deg, #07131f, #312e81 60%, #831843);
      color: #fff; padding: 12px 15px; display: flex; justify-content: space-between; align-items: center;
    }
    .cm-anime-head-left { display: flex; align-items: center; gap: 10px; }
    .cm-anime-head-ava { width: 42px; height: 42px; border-radius: 50%; overflow: hidden; border: 2px solid #f472b6; flex-shrink: 0; }
    .cm-anime-head-btns { display: flex; align-items: center; gap: 6px; }
    .cm-anime-min-btn, .cm-anime-end-btn {
      border: none; border-radius: 50px; padding: 5px 10px; font-size: 11px; font-weight: 700; cursor: pointer;
    }
    .cm-anime-min-btn { background: rgba(255,255,255,0.16); color: #fff; }
    .cm-anime-end-btn { background: #ef4444; color: #fff; }

    .cm-anime-feed {
      flex: 1; background: #f8fafc; padding: 12px; overflow-y: auto;
      display: flex; flex-direction: column; gap: 9px; font-size: 13px;
    }
    .cm-ab-msg { max-width: 88%; padding: 9px 13px; border-radius: 14px; line-height: 1.5; word-break: break-word; }
    .cm-ab-msg.bot { background: #fff; border: 1px solid #e2e8f0; align-self: flex-start; color: #0f172a; border-bottom-left-radius: 4px; }
    .cm-ab-msg.user { background: linear-gradient(135deg, #4f46e5, #6366f1); color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }

    .cm-ab-card {
      background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 8px; margin-top: 7px;
      display: flex; gap: 9px; align-items: center;
    }
    .cm-ab-card img { width: 54px; height: 54px; object-fit: cover; border-radius: 9px; border: 1px solid #e2e8f0; flex-shrink: 0; cursor: pointer; }
    .cm-ab-card-info { flex: 1; min-width: 0; }
    .cm-ab-card-info h5 { font-size: 12px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
    .cm-ab-card-price { font-size: 12.5px; color: #0ea646; font-weight: 800; }
    .cm-ab-card-btns { display: flex; gap: 5px; margin-top: 4px; }
    .cm-ab-mini {
      border: none; padding: 4px 8px; border-radius: 6px; font-size: 10.5px; font-weight: 700; cursor: pointer;
    }
    .cm-ab-mini.det { background: #e0f2fe; color: #0369a1; }
    .cm-ab-mini.ord { background: #0ea646; color: #fff; }

    .cm-anime-foot {
      background: #fff; border-top: 1px solid #e2e8f0; padding: 10px 12px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .cm-call-pill-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .cm-call-state {
      flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      padding: 8px 12px; border-radius: 50px; font-size: 12px; font-weight: 700; cursor: pointer;
      background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0;
    }
    .cm-call-state.listening {
      background: #fef2f2; color: #dc2626; border-color: #fecaca;
      animation: cmListenPulse 1.1s infinite;
    }
    .cm-call-state.thinking { background: #eef2ff; color: #4338ca; border-color: #c7d2fe; }
    @keyframes cmListenPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.35); } 50% { box-shadow: 0 0 0 8px rgba(239,68,68,0); } }

    .cm-type-fallback { display: flex; gap: 6px; }
    .cm-type-fallback input {
      flex: 1; padding: 7px 12px; border: 1px solid #cbd5e1; border-radius: 50px;
      font-size: 12px; outline: none; background: #f8fafc;
    }
    .cm-type-fallback button {
      background: #4f46e5; color: #fff; border: none; width: 32px; height: 32px;
      border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 12px;
    }

    /* মিনি লাইভ কল বার (যখন প্রোডাক্ট ডিটেইলস খোলা থাকে) */
    .cm-mini-call-bar {
      display: none; position: fixed; bottom: 20px; left: 18px; z-index: 9999;
      background: linear-gradient(135deg, #07131f, #312e81); color: #fff;
      padding: 8px 12px; border-radius: 50px; align-items: center; gap: 9px;
      box-shadow: 0 12px 30px rgba(0,0,0,0.35); border: 2px solid #f472b6;
    }
    .cm-mini-call-bar.active { display: flex; }

    @media (max-width: 768px) {
      .cm-anime-widget { bottom: 78px; left: 12px; gap: 8px; }
      .cm-anime-avatar-wrap { width: 66px; height: 66px; }
      .cm-anime-bubble { max-width: calc(100vw - 108px); font-size: 11.5px; padding: 8px 26px 8px 12px; }
      .cm-anime-modal { left: 10px; bottom: 74px; height: 460px; }
      .cm-mini-call-bar { left: 10px; bottom: 74px; }
    }
  `;

  // বাংলা <-> ইংরেজি স্মার্ট সিনোনিম ডিকশনারি (৩,০০০+ প্রোডাক্টের জন্য)
  const SYNONYMS = [
    [["ঘড়ি","ঘড়ি","ghori","gori","watch","time","টাইম","ওয়াচ","ওয়াচ"], ["watch","casio","rado","rolex","smart watch","clock"]],
    [["হুডি","জ্যাকেট","সোয়েটার","সুয়েটার","শীত","hoodie","jacket","winter","sweater"], ["hoodie","jacket","winter","sweater","fleece","sweatshirt","combo"]],
    [["প্যান্ট","গ্যাবাডিন","জিন্স","ট্রাউজার","pant","pants","jeans","trouser"], ["pant","gabardine","jeans","trouser","jogger"]],
    [["শার্ট","টিশার্ট","টি-শার্ট","পোলো","কাতুয়া","ফতুয়া","পাঞ্জাবি","shirt","polo","panjabi","tshirt"], ["shirt","polo","katua","panjabi","punjabi","t-shirt"]],
    [["ছেলে","ছেলেদের","পুরুষ","মেনস","men","mens","boy","gents"], ["men","mens","man","boy","gents"]],
    [["মেয়ে","মেয়ে","মেয়েদের","মেয়েদের","নারী","মহিলা","লেডিস","কটি","কামিজ","কুর্তি","থ্রি","টু-পিস","শাড়ি","হিজাব","women","girls","ladies"], ["women","womens","girls","ladies","koti","kurti","saree","hijab","কটি","টু-পিস","এমব্রয়ডারি"]],
    [["বাচ্চা","বাচ্চাদের","শিশু","বেবি","কিডস","baby","kids","child"], ["baby","kids","child","panda","বাচ্চা"]],
    [["হেডফোন","ইয়ারবাড","এয়ারপড","ব্লুটুথ","স্পিকার","মাইক্রোফোন","headphone","bluetooth","earbuds","tws","speaker","audio"], ["headphone","earbuds","bluetooth","tws","neckband","airpods","speaker","audio","microphone"]],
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

  let isCallOpen = false;
  let isCallConnected = false;
  let recObj = null;
  let isSpeaking = false;
  let isThinking = false;
  let speakWatchdog = null;
  let chatHistory = [];
  let lastShownProducts = [];
  let lastActiveProductId = "";

  function injectUI() {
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
            <div class="cm-anime-head-ava">${CUTE_ANIME_GIRL_SVG}</div>
            <div>
              <h4 style="font-size:14px;font-weight:800;margin:0">চিত্রা (Chitra AI)</h4>
              <small id="cmCallHeaderSub" style="font-size:10.5px;color:#fbcfe8">লাইভ কল সংযুক্ত • বাংলা ভয়েস</small>
            </div>
          </div>
          <div class="cm-anime-head-btns">
            <button type="button" class="cm-anime-min-btn" id="cmBtnMinimize"><i class="fa-solid fa-compress"></i> ছোট করুন</button>
            <button type="button" class="cm-anime-end-btn" id="cmBtnEndCall"><i class="fa-solid fa-phone-slash"></i> কল কাটুন</button>
          </div>
        </div>
        <div class="cm-anime-feed" id="cmAnimeFeed">
          <div class="cm-ab-msg bot">
            <b>আসসালামু আলাইকুম! আমি চিত্রা 🌸</b><br>
            কল কানেক্ট হয়ে গেছে! মুখে বলুন—যেমন: <i>"আমাকে একটা ঘড়ি দেখাও"</i>, <i>"প্রথমটার ডিটেইলস দেখাও"</i> বা <i>"এটা অর্ডার করবো"</i>।
          </div>
        </div>
        <div class="cm-anime-foot">
          <div class="cm-call-pill-row">
            <button type="button" class="cm-call-state" id="cmCallMicStateBtn">
              <i class="fa-solid fa-microphone-lines"></i> <span id="cmCallMicLabel">শুনছি... কথা বলুন</span>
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
        <div style="width:32px;height:32px;border-radius:50%;overflow:hidden;flex-shrink:0">${CUTE_ANIME_GIRL_SVG}</div>
        <div style="font-size:11.5px;font-weight:700;cursor:pointer" id="cmMiniCallTxt">📞 কল চলছে — কথা বলুন</div>
        <button type="button" class="cm-anime-min-btn" id="cmMiniExpandBtn">খুলুন</button>
        <button type="button" class="cm-anime-end-btn" id="cmMiniEndBtn">&times;</button>
      `;
      document.body.appendChild(bar);
    }

    // ইভেন্ট বাইন্ডিং
    document.getElementById("cmAnimeAvatarBtn").onclick = startOrOpenCall;
    document.getElementById("cmAnimeBubble").onclick = (e) => {
      if (e.target.id === "cmBubbleCloseBtn") return;
      startOrOpenCall();
    };
    document.getElementById("cmBubbleCloseBtn").onclick = (e) => {
      e.stopPropagation();
      document.getElementById("cmAnimeBubble").style.display = "none";
    };
    document.getElementById("cmBtnMinimize").onclick = minimizeCallWindow;
    document.getElementById("cmBtnEndCall").onclick = endVoiceCall;
    document.getElementById("cmMiniExpandBtn").onclick = expandCallWindow;
    document.getElementById("cmMiniCallTxt").onclick = expandCallWindow;
    document.getElementById("cmMiniEndBtn").onclick = endVoiceCall;
    document.getElementById("cmCallMicStateBtn").onclick = () => {
      if (!isCallConnected) startOrOpenCall();
      else if (!isListeningNow() && !isSpeaking && !isThinking) startListening();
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

  function startOrOpenCall() {
    isCallOpen = true;
    isCallConnected = true;
    document.getElementById("cmAnimeWidget").style.display = "none";
    document.getElementById("cmMiniCallBar").classList.remove("active");
    document.getElementById("cmAnimeModal").classList.add("active");
    speakAndResumeListen("হ্যালো! আমি চিত্রা বলছি। বলুন, আপনাকে কীভাবে সাহায্য করতে পারি?");
  }

  function minimizeCallWindow() {
    isCallOpen = false;
    document.getElementById("cmAnimeModal").classList.remove("active");
    if (isCallConnected) {
      document.getElementById("cmMiniCallBar").classList.add("active");
    } else {
      document.getElementById("cmAnimeWidget").style.display = "flex";
    }
  }

  function expandCallWindow() {
    isCallOpen = true;
    document.getElementById("cmMiniCallBar").classList.remove("active");
    document.getElementById("cmAnimeModal").classList.add("active");
  }

  function endVoiceCall() {
    isCallConnected = false;
    isCallOpen = false;
    isSpeaking = false;
    clearTimeout(speakWatchdog);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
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

  function isListeningNow() {
    return !!recObj;
  }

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
        if (transcript) {
          handleUserUtterance(transcript);
        } else if (isCallConnected) {
          setTimeout(startListening, 300);
        }
      };

      recObj.onerror = (ev) => {
        stopListening();
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setMicUI("", "মাইক অনুমতি দিন অথবা নিচে লিখুন");
          return;
        }
        if (isCallConnected && !isSpeaking && !isThinking) {
          setTimeout(startListening, 900);
        }
      };

      recObj.onend = () => {
        recObj = null;
        if (isCallConnected && !isSpeaking && !isThinking) {
          setTimeout(startListening, 500);
        }
      };

      recObj.start();
    } catch (e) {
      recObj = null;
      setMicUI("", "কথা বলতে এখানে চাপুন");
    }
  }

  function speakAndResumeListen(text) {
    stopListening();
    clearTimeout(speakWatchdog);

    if (!window.speechSynthesis || !isCallConnected) {
      if (isCallConnected) startListening();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const clean = String(text || "").replace(/<[^>]*>/g, "").replace(/[*_#`]/g, "").trim();
      if (!clean) {
        if (isCallConnected) startListening();
        return;
      }

      isSpeaking = true;
      setMicUI("", "চিত্রা বলছে...");

      const utt = new SpeechSynthesisUtterance(clean);
      utt.lang = "bn-BD";
      utt.rate = 1.04;
      utt.pitch = 1.08;

      const voices = window.speechSynthesis.getVoices() || [];
      const bnFemale = voices.find(v => /bn/i.test(v.lang) && /female|kalpana|tanisha|google/i.test(v.name)) ||
                       voices.find(v => /bn/i.test(v.lang));
      if (bnFemale) utt.voice = bnFemale;

      const finishSpeak = () => {
        if (!isSpeaking) return;
        isSpeaking = false;
        clearTimeout(speakWatchdog);
        if (isCallConnected && !isThinking) {
          startListening();
        }
      };

      utt.onend = finishSpeak;
      utt.onerror = finishSpeak;

      // Chrome-এ লম্বা বাংলায় onend না এলে সেফটি টাইমার
      speakWatchdog = setTimeout(finishSpeak, Math.min(12000, Math.max(2500, clean.length * 100)));
      window.speechSynthesis.speak(utt);
    } catch (e) {
      isSpeaking = false;
      if (isCallConnected) startListening();
    }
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

  // ৩,০০০+ প্রোডাক্ট থেকে বাংলা+ইংরেজি স্মার্ট প্রি-ফিল্টার (ভুল এড়াতে)
  function findCandidateProducts(rawQuery) {
    const prods = (typeof storeData !== "undefined" && Array.isArray(storeData.products)) ? storeData.products : [];
    if (!prods.length) return [];

    const norm = toEnDigits(rawQuery).toLowerCase();
    const tokens = norm.split(/[\s,।?!.]+/).filter(t => t.length >= 2);

    // দাম ফিল্টার ডিটেক্ট (যেমন: "৫০০ এর মধ্যে", "under 1000", "১০০০ টাকার নিচে")
    let maxPrice = 0;
    const priceMatch = norm.match(/(\d{2,6})\s*(?:টাকা|taka|tk|bd|এর\s*মধ্যে|এর\s*নিচে|নিচে|মধ্যে)/i) ||
                       norm.match(/(?:under|below|within|max)\s*(\d{2,6})/i);
    if (priceMatch) maxPrice = Number(priceMatch[1]);

    // বাংলা শব্দ থেকে ইংরেজি কীওয়ার্ড এক্সপ্যান্ড করা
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
        if (price > 0 && price <= maxPrice) score += 8;
        else if (score > 0 && price > maxPrice) score -= 12;
      }

      if (score > 0) scored.push({ p, score });
    }

    scored.sort((a, b) => b.score - a.score);
    let top = scored.slice(0, 18).map(x => x.p);

    // যদি দাম নিয়ে বলে ("দাম কম") কিন্তু কীওয়ার্ড না থাকে
    if (!top.length && /সস্তা|কম\s*দাম|cheap|low/i.test(norm)) {
      top = [...prods].sort((a, b) => Number(a.price || 0) - Number(b.price || 0)).slice(0, 10);
    }

    return top.map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      oldPrice: p.oldPrice || null,
      category: p.category || "General",
      sizes: p.sizes || "",
      sku: p.sku || "",
      shortSpec: p.shortSpec || ""
    }));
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

    const candidates = findCandidateProducts(query);
    const categories = (storeData.categories || []).map(c => c.name);
    const currentProduct = getOpenProductContext();
    const s = typeof getSettings === "function" ? getSettings() : {};

    let aiDecision = null;
    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          history: chatHistory.slice(-6),
          candidates,
          categories,
          lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name, price: p.price, sizes: p.sizes || "" })),
          currentProduct,
          settings: { dhakaCharge: s.dhakaCharge || 70, outsideCharge: s.outsideCharge || 130 }
        })
      });
      const json = await res.json();
      if (json && json.ok && json.result) {
        aiDecision = json.result;
      }
    } catch (e) {}

    // যদি Cloudflare-এ AI Key না থাকে বা ব্যস্ত থাকে, স্মার্ট লোকাল ফলব্যাক কাজ করবে
    if (!aiDecision) {
      aiDecision = runSmartLocalFallback(query, candidates, categories, currentProduct);
    }

    isThinking = false;
    executeBotDecision(query, aiDecision);
  }

  function runSmartLocalFallback(query, candidates, categories, currentProduct) {
    const q = toEnDigits(query).toLowerCase();
    const pickOrdinal = () => {
      if (/প্রথম|১ম|১\s*নম্বর|first|1st/i.test(q) && lastShownProducts[0]) return lastShownProducts[0].id;
      if (/দ্বিতীয়|২য়|২\s*নম্বর|second|2nd/i.test(q) && lastShownProducts[1]) return lastShownProducts[1].id;
      if (/তৃতীয়|৩য়|৩\s*নম্বর|third|3rd/i.test(q) && lastShownProducts[2]) return lastShownProducts[2].id;
      if (currentProduct) return currentProduct.id;
      if (candidates[0]) return candidates[0].id;
      if (lastShownProducts[0]) return lastShownProducts[0].id;
      return "";
    };

    if (/ডিটেইলস|বিস্তারিত|ডিটেলস|detail|details|সম্পর্কে|খোলো/i.test(q)) {
      const tid = pickOrdinal();
      if (tid) {
        const p = (storeData.products || []).find(x => x.id === tid);
        return {
          reply_bn: p ? `${p.name}-এর সম্পূর্ণ বিস্তারিত এবং সব ছবি আপনার সামনে খুলে দিচ্ছি।` : "পণ্যটির ডিটেইলস খুলে দিচ্ছি।",
          action: "OPEN_DETAILS",
          target_product_id: tid
        };
      }
    }
    if (/অর্ডার|কিনবো|কিনতে\s*চাই|order|buy/i.test(q)) {
      const tid = pickOrdinal();
      if (tid) {
        return { reply_bn: "ঠিক আছে, আপনার অর্ডার ফর্মটি সামনে খুলে দিচ্ছি।", action: "OPEN_ORDER", target_product_id: tid };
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
    if (/ট্র্যাক|track|অবস্থান/i.test(q)) {
      const m = q.toUpperCase().match(/CM-\d+/);
      return { reply_bn: "অর্ডার ট্র্যাকিং পেজ খুলে দিচ্ছি।", action: "TRACK_ORDER", order_id: m ? m[0] : "" };
    }
    if (candidates.length > 0) {
      return {
        reply_bn: `আপনার জন্য সেরা ${Math.min(3, candidates.length)}টি পণ্য খুঁজে পেয়েছি! যেকোনোটির ডিটেইলস দেখতে বা অর্ডার করতে ক্লিক করুন বা মুখে বলুন।`,
        action: "SHOW_PRODUCTS",
        product_ids: candidates.slice(0, 3).map(p => p.id)
      };
    }
    return {
      reply_bn: "দুঃখিত, এই নামে সরাসরি কোনো পণ্য পাইনি। আপনি ঘড়ি, হুডি, প্যান্ট বা হেডফোন লিখে বা বলে দেখতে পারেন।",
      action: "NONE"
    };
  }

  function findRealProduct(id) {
    if (!id || typeof storeData === "undefined") return null;
    return (storeData.products || []).find(p => p.id === id) || null;
  }

  function executeBotDecision(userQuery, dec) {
    const reply = String(dec.reply_bn || "আমি আপনাকে কীভাবে সাহায্য করতে পারি?");
    const action = String(dec.action || "NONE").toUpperCase();

    chatHistory.push({ role: "user", text: userQuery });
    chatHistory.push({ role: "assistant", text: reply });
    if (chatHistory.length > 12) chatHistory = chatHistory.slice(-10);

    let html = `<div>${escSafe(reply)}</div>`;
    const productsToShow = [];

    if (Array.isArray(dec.product_ids)) {
      dec.product_ids.forEach(pid => {
        const p = findRealProduct(pid);
        if (p && !productsToShow.some(x => x.id === p.id)) productsToShow.push(p);
      });
    }

    if (productsToShow.length > 0) {
      lastShownProducts = productsToShow;
      productsToShow.forEach(p => {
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

    addChatBubble("bot", html);

    // আসল ওয়েবসাইটে নির্ভুল অ্যাকশন চালানো
    const targetProd = findRealProduct(dec.target_product_id);
    if (action === "OPEN_DETAILS" && targetProd) {
      lastActiveProductId = targetProd.id;
      minimizeCallWindow();
      openDetailsModal(targetProd.id);
    } else if (action === "OPEN_ORDER" && targetProd) {
      lastActiveProductId = targetProd.id;
      minimizeCallWindow();
      openOrderModal(targetProd.id, dec.size || null);
    } else if (action === "ADD_TO_CART" && targetProd) {
      lastActiveProductId = targetProd.id;
      addToCart(targetProd.id, dec.size || "");
    } else if (action === "FILTER_CATEGORY" && dec.category) {
      const validCat = (storeData.categories || []).find(c => c.name.toLowerCase() === String(dec.category).toLowerCase());
      if (validCat) {
        minimizeCallWindow();
        filterByCategory(validCat.name);
      }
    } else if (action === "TRACK_ORDER") {
      minimizeCallWindow();
      if (dec.order_id && typeof viewOrderTracking === "function") viewOrderTracking(dec.order_id);
      else if (typeof openTrackSearchModal === "function") openTrackSearchModal();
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

  function escSafe(s) {
    return String(s || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectUI);
  } else {
    injectUI();
  }
})();
